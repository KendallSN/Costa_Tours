/**
 * Integration check for the booking flow against a real (in-memory) MongoDB.
 *
 * It lives in a script instead of Jest because the MongoDB driver's handshake
 * metadata does not survive Jest's module sandbox on this setup, while plain
 * Node/tsx connects fine. Run it with `npm run verify:bookings`.
 */
import assert from 'node:assert/strict';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, { type Model } from 'mongoose';
import type { AuditService } from '../src/audit/audit.service';
import type { AuthenticatedUser } from '../src/auth/types/authenticated-user';
import { Tour, TourSchema } from '../src/tours/schemas/tour.schema';
import { Departure, DepartureSchema } from '../src/tours/schemas/departure.schema';
import { Booking, BookingSchema } from '../src/bookings/schemas/booking.schema';
import { BookingsService } from '../src/bookings/bookings.service';
import type { CreateBookingDto } from '../src/bookings/dto/create-booking.dto';
import type { MailService } from '../src/mail/mail.service';

const auditStub = { log: async (): Promise<void> => undefined } as unknown as AuditService;
const mailStub = { send: async (): Promise<void> => undefined } as unknown as MailService;

const daysFromNow = (days: number): Date => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

async function main(): Promise<void> {
  const mongod = await MongoMemoryServer.create({ binary: { version: '7.0.14' } });
  await mongoose.connect(mongod.getUri());

  const tourModel = mongoose.model(Tour.name, TourSchema) as Model<Tour>;
  const departureModel = mongoose.model(Departure.name, DepartureSchema) as Model<Departure>;
  const bookingModel = mongoose.model(Booking.name, BookingSchema) as Model<Booking>;
  await Promise.all([tourModel.syncIndexes(), departureModel.syncIndexes(), bookingModel.syncIndexes()]);

  const service = new BookingsService(bookingModel, tourModel, departureModel, auditStub, mailStub);

  async function seedTourAndDeparture(options: {
    capacity: number;
    priceUsd?: number;
    departureInDays?: number;
  }) {
    const tour = await tourModel.create({
      slug: `tour-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: 'Rafting en el Pacuare',
      summary: 'Aguas bravas en el Caribe costarricense.',
      description: 'Tres horas de rápidos clase III y IV con guías certificados.',
      category: 'aventura',
      difficulty: 'moderado',
      durationHours: 4,
      priceUsd: options.priceUsd ?? 75,
      maxCapacity: options.capacity,
      images: ['/images/placeholders/tour-01.jpg'],
      itinerary: [],
      includes: [],
      excludes: [],
      meetingPoint: { lat: 9.9, lng: -83.6, address: 'Pacuare, Limón' },
      rating: { avg: 0, count: 0 },
      isActive: true,
    });

    const departure = await departureModel.create({
      tourId: tour._id,
      date: daysFromNow(options.departureInDays ?? 10),
      capacity: options.capacity,
      booked: 0,
    });

    return { tour, departure };
  }

  const payload = (ids: { tourId: string; departureId: string }): CreateBookingDto => ({
    tourId: ids.tourId,
    departureId: ids.departureId,
    guests: 1,
    contactEmail: 'turista@example.com',
    paymentLast4: '4242',
  });

  let checks = 0;

  // 1. Atomic reservation: 12 concurrent requests, 6 seats -> exactly 6 accepted.
  {
    const { tour, departure } = await seedTourAndDeparture({ capacity: 6 });
    const dto = payload({ tourId: String(tour._id), departureId: String(departure._id) });
    const results = await Promise.allSettled(Array.from({ length: 12 }, () => service.create(dto)));
    const accepted = results.filter((r) => r.status === 'fulfilled').length;
    const rejected = results.filter(
      (r) => r.status === 'rejected' && r.reason instanceof ConflictException,
    ).length;
    assert.equal(accepted, 6, 'exactly 6 bookings must be accepted');
    assert.equal(rejected, 6, 'exactly 6 requests must be rejected with 409');
    const after = await departureModel.findById(departure._id);
    assert.equal(after?.booked, 6, 'departure.booked must be 6');
    assert.equal(await bookingModel.countDocuments(), 6);
    checks += 1;
    console.log('OK  atomic reservation (no overselling)');
  }

  // 2. Total price and code format.
  {
    const { tour, departure } = await seedTourAndDeparture({ capacity: 10, priceUsd: 89.5 });
    const booking = await service.create({
      ...payload({ tourId: String(tour._id), departureId: String(departure._id) }),
      guests: 3,
    });
    assert.equal(booking.totalUsd, 268.5);
    assert.match(booking.code, /^PVT-[A-HJ-NP-Z2-9]{6}$/);
    checks += 1;
    console.log('OK  total price and booking code format');
  }

  // 3. 48-hour cancellation window keeps the seats.
  {
    const { tour, departure } = await seedTourAndDeparture({ capacity: 4, departureInDays: 1 });
    const booking = await service.create(
      payload({ tourId: String(tour._id), departureId: String(departure._id) }),
    );
    const customer: AuthenticatedUser = {
      id: '507f1f77bcf86cd799439011',
      email: 'turista@example.com',
      role: 'customer',
    };
    await assert.rejects(() => service.cancel(booking.id, customer), BadRequestException);
    const after = await departureModel.findById(departure._id);
    assert.equal(after?.booked, 1, 'the seat must stay reserved');
    checks += 1;
    console.log('OK  48-hour cancellation window');
  }

  // 4. Double cancellation releases seats only once.
  {
    const { tour, departure } = await seedTourAndDeparture({ capacity: 4, departureInDays: 10 });
    const booking = await service.create(
      payload({ tourId: String(tour._id), departureId: String(departure._id) }),
    );
    const admin: AuthenticatedUser = { id: '507f1f77bcf86cd799439012', email: 'a@b.c', role: 'admin' };
    await service.cancel(booking.id, admin);
    await service.cancel(booking.id, admin);
    const after = await departureModel.findById(departure._id);
    assert.equal(after?.booked, 0, 'seats must be released exactly once');
    checks += 1;
    console.log('OK  double cancellation releases seats once');
  }

  // 5. Only the demo card is accepted.
  {
    const { tour, departure } = await seedTourAndDeparture({ capacity: 4 });
    await assert.rejects(
      () =>
        service.create({
          ...payload({ tourId: String(tour._id), departureId: String(departure._id) }),
          paymentLast4: '1111',
        }),
      BadRequestException,
    );
    const after = await departureModel.findById(departure._id);
    assert.equal(after?.booked, 0);
    checks += 1;
    console.log('OK  only the demo card 4242 is accepted');
  }

  await mongoose.disconnect();
  await mongod.stop();
  console.log(`\n${checks} integration checks passed.`);
}

main().catch((error) => {
  console.error('Integration check failed:', error);
  process.exitCode = 1;
});
