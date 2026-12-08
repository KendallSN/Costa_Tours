import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AuditService } from '../audit/audit.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';
import type { BookingStatus, Currency } from '../common/enums';
import { env } from '../config/load-env';
import { MailService } from '../mail/mail.service';
import { startOfUtcDay } from '../tours/departure-date';
import { Departure, type DepartureDocument } from '../tours/schemas/departure.schema';
import { Tour, type TourDocument } from '../tours/schemas/tour.schema';
import { generateBookingCode } from './booking-code';
import type { CreateBookingDto } from './dto/create-booking.dto';
import { Booking, type BookingDocument } from './schemas/booking.schema';

/** Only this test card is accepted. There is no real payment gateway. */
export const TEST_CARD_LAST4 = '4242';
const MIN_CANCELLATION_HOURS = 48;
const MAX_CODE_ATTEMPTS = 5;

export interface BookingView {
  id: string;
  code: string;
  status: BookingStatus;
  guests: number;
  totalUsd: number;
  currency: Currency;
  contactEmail: string;
  payment: { simulated: boolean; last4: string; status: string };
  travelers: { fullName: string; documentId: string }[];
  createdAt: Date;
  expiresAt?: Date;
  tour: { id: string; title: string; slug: string; images: string[] } | null;
  departure: { id: string; date: Date; capacity: number; booked: number } | null;
}

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Booking.name) private readonly bookingModel: Model<Booking>,
    @InjectModel(Tour.name) private readonly tourModel: Model<Tour>,
    @InjectModel(Departure.name) private readonly departureModel: Model<Departure>,
    private readonly audit: AuditService,
    private readonly mailService: MailService,
  ) {}

  /**
   * Reserves seats and creates the booking.
   *
   * The critical section is the capacity check: instead of read-then-write (which
   * oversells under concurrency), the guard and the increment happen in a single
   * atomic `findOneAndUpdate` on the departure document. If any later step fails,
   * the seats are released in a compensation step. That is why this service does
   * not need a multi-document transaction to stay consistent.
   */
  async create(dto: CreateBookingDto, user?: AuthenticatedUser): Promise<BookingView> {
    if (dto.paymentLast4 !== TEST_CARD_LAST4) {
      throw new BadRequestException(
        'Este es un sistema de demostración: solo se acepta la tarjeta de prueba 4242 4242 4242 4242.',
      );
    }
    if (dto.travelers && dto.travelers.length > 0 && dto.travelers.length !== dto.guests) {
      throw new BadRequestException(
        'La cantidad de viajeros no coincide con los datos ingresados.',
      );
    }

    const tour = await this.tourModel.findById(dto.tourId);
    if (!tour || !tour.isActive) {
      throw new NotFoundException('Tour no encontrado');
    }

    const departure = await this.departureModel.findById(dto.departureId);
    if (!departure || String(departure.tourId) !== String(tour._id)) {
      throw new BadRequestException('La salida seleccionada no corresponde a este tour.');
    }
    if (departure.date.getTime() < startOfUtcDay(new Date()).getTime()) {
      throw new BadRequestException('Esa fecha ya pasó. Elige una salida futura.');
    }

    const reserved = await this.departureModel.findOneAndUpdate(
      {
        _id: departure._id,
        $expr: { $lte: [{ $add: ['$booked', dto.guests] }, '$capacity'] },
      },
      { $inc: { booked: dto.guests } },
      { new: true },
    );

    if (!reserved) {
      throw new ConflictException(
        'No quedan cupos suficientes para esa fecha. Prueba con otra salida o menos personas.',
      );
    }

    const totalUsd = Math.round(tour.priceUsd * dto.guests * 100) / 100;

    try {
      const booking = await this.createWithUniqueCode({
        tourId: tour._id,
        departureId: departure._id,
        userId: user ? new Types.ObjectId(user.id) : undefined,
        guests: dto.guests,
        totalUsd,
        currency: dto.currency ?? 'USD',
        contactEmail: dto.contactEmail.toLowerCase(),
        travelers: (dto.travelers ?? []).map((traveler) => ({
          fullName: traveler.fullName,
          documentId: traveler.documentId ?? '',
        })),
        status: 'pendiente',
        payment: { simulated: true, last4: dto.paymentLast4, status: 'aprobado' },
        emailSent: false,
        // Visitor bookings self-destruct after the demo window (TTL index).
        expiresAt: new Date(Date.now() + env.BOOKING_TTL_HOURS * 60 * 60 * 1000),
      });

      await this.audit.log({
        actorId: user?.id,
        action: 'booking.created',
        entity: 'Booking',
        entityId: booking._id,
        diff: { code: booking.code, guests: booking.guests, totalUsd },
      });

      const emailSent = await this.notifyBookingCreated(booking, tour, reserved);
      if (emailSent) {
        booking.emailSent = true;
      }

      return this.toView(booking, tour, reserved);
    } catch (error) {
      // Compensation: never leave seats reserved for a booking that was not created.
      await this.departureModel.updateOne(
        { _id: departure._id },
        [{ $set: { booked: { $max: [0, { $subtract: ['$booked', dto.guests] }] } } }],
      );
      throw error;
    }
  }

  async listMine(userId: string): Promise<BookingView[]> {
    const bookings = await this.bookingModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .populate('tourId')
      .populate('departureId');

    return bookings.map((booking) => this.toView(booking as unknown as BookingDocument));
  }

  async findOne(id: string, user: AuthenticatedUser): Promise<BookingView> {
    const booking = await this.findOrFail(id);
    this.assertOwnership(booking, user);
    return this.toView(booking);
  }

  async lookup(code: string, email: string): Promise<BookingView> {
    const booking = await this.bookingModel
      .findOne({ code: code.trim().toUpperCase(), contactEmail: email.trim().toLowerCase() })
      .populate('tourId')
      .populate('departureId');

    if (!booking) {
      throw new NotFoundException('No encontramos una reserva con ese código y correo.');
    }
    return this.toView(booking as unknown as BookingDocument);
  }

  /**
   * Cancels a booking and releases its seats.
   * Rules: idempotent (cancelling twice is a no-op), 48 h before departure for
   * customers, admins can override, and a completed booking is not cancellable.
   */
  async cancel(id: string, user: AuthenticatedUser): Promise<BookingView> {
    const booking = await this.findOrFail(id);
    this.assertOwnership(booking, user);

    if (booking.status === 'cancelada') {
      return this.toView(booking);
    }
    if (booking.status === 'completada') {
      throw new BadRequestException('Una reserva completada ya no se puede cancelar.');
    }

    const departure = await this.departureModel.findById(booking.departureId);
    if (!departure) {
      throw new NotFoundException('La salida asociada ya no existe.');
    }

    const hoursToDeparture = (departure.date.getTime() - Date.now()) / 3_600_000;
    if (user.role !== 'admin' && hoursToDeparture < MIN_CANCELLATION_HOURS) {
      throw new BadRequestException(
        'No se puede cancelar con menos de 48 horas de anticipación.',
      );
    }

    booking.status = 'cancelada';
    await booking.save();

    await this.departureModel.updateOne(
      { _id: departure._id },
      [{ $set: { booked: { $max: [0, { $subtract: ['$booked', booking.guests] }] } } }],
    );

    await this.audit.log({
      actorId: user.id,
      action: 'booking.cancelled',
      entity: 'Booking',
      entityId: booking._id,
      diff: { code: booking.code, releasedSeats: booking.guests },
    });

    return this.toView(booking);
  }

  private async notifyBookingCreated(
    booking: BookingDocument,
    tour: TourDocument,
    departure: DepartureDocument,
  ): Promise<boolean> {
    const date = departure.date.toLocaleDateString('es-CR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });

    try {
      await this.mailService.send({
        to: booking.contactEmail,
        subject: `Reserva confirmada ${booking.code} - ${tour.title}`,
        text: [
          '¡Tu reserva fue confirmada! (Pura Vida Tours - DEMO)',
          '',
          `Código de reserva: ${booking.code}`,
          `Tour: ${tour.title}`,
          `Fecha: ${date}`,
          `Personas: ${booking.guests}`,
          `Total: $${booking.totalUsd} ${booking.currency}`,
          `Punto de encuentro: ${tour.meetingPoint.address}`,
          `Correo de contacto: ${booking.contactEmail}`,
          '',
          'Pago simulado: no se realizó ningún cargo real.',
          `Puedes consultar tu reserva con tu código y correo en: ${env.FRONTEND_URL}/reserva/${booking.code}`,
        ].join('\n'),
      });
      await this.bookingModel.updateOne({ _id: booking._id }, { $set: { emailSent: true } });
      return true;
    } catch {
      return false;
    }
  }

  private async createWithUniqueCode(
    payload: Record<string, unknown> & { code?: string },
  ): Promise<BookingDocument> {
    for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
      try {
        return await this.bookingModel.create({ ...payload, code: generateBookingCode() });
      } catch (error) {
        const isDuplicate =
          typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000;
        if (!isDuplicate || attempt === MAX_CODE_ATTEMPTS - 1) {
          throw error;
        }
      }
    }
    throw new ConflictException('No se pudo generar un código de reserva. Intenta de nuevo.');
  }

  private async findOrFail(id: string): Promise<BookingDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Identificador de reserva inválido');
    }
    const booking = await this.bookingModel
      .findById(id)
      .populate('tourId')
      .populate('departureId');

    if (!booking) {
      throw new NotFoundException('Reserva no encontrada');
    }
    return booking as unknown as BookingDocument;
  }

  private assertOwnership(booking: BookingDocument, user: AuthenticatedUser): void {
    if (user.role === 'admin') {
      return;
    }
    if (!booking.userId || String(booking.userId) !== user.id) {
      throw new ForbiddenException('Esta reserva no te pertenece.');
    }
  }

  private toView(
    booking: BookingDocument,
    tour?: TourDocument | null,
    departure?: DepartureDocument | null,
  ): BookingView {
    const populatedTour = tour ?? (booking.tourId as unknown as TourDocument) ?? null;
    const populatedDeparture =
      departure ?? (booking.departureId as unknown as DepartureDocument) ?? null;

    return {
      id: booking.id as string,
      code: booking.code,
      status: booking.status,
      guests: booking.guests,
      totalUsd: booking.totalUsd,
      currency: booking.currency,
      contactEmail: booking.contactEmail,
      payment: {
        simulated: booking.payment.simulated,
        last4: booking.payment.last4,
        status: booking.payment.status,
      },
      travelers: (booking.travelers ?? []).map((traveler) => ({
        fullName: traveler.fullName,
        documentId: traveler.documentId,
      })),
      createdAt: (booking as unknown as { createdAt: Date }).createdAt,
      expiresAt: booking.expiresAt,
      tour: populatedTour
        ? {
            id: String(populatedTour._id),
            title: populatedTour.title,
            slug: populatedTour.slug,
            images: populatedTour.images ?? [],
          }
        : null,
      departure: populatedDeparture
        ? {
            id: String(populatedDeparture._id),
            date: populatedDeparture.date,
            capacity: populatedDeparture.capacity,
            booked: populatedDeparture.booked,
          }
        : null,
    };
  }
}
