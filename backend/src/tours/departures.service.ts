import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, type Model, Types } from 'mongoose';
import { startOfUtcDay } from './departure-date';
import { CreateDepartureDto } from './dto/create-departure.dto';
import { Departure, type DepartureDocument } from './schemas/departure.schema';
import { Tour } from './schemas/tour.schema';

export interface DepartureView {
  id: string;
  date: string;
  capacity: number;
  booked: number;
  available: number;
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 11000
  );
}

@Injectable()
export class DeparturesService {
  constructor(
    @InjectModel(Departure.name)
    private readonly departureModel: Model<Departure>,
    @InjectModel(Tour.name)
    private readonly tourModel: Model<Tour>,
  ) {}

  async listByTour(tourId: string, from?: string, to?: string): Promise<DepartureView[]> {
    if (!isValidObjectId(tourId)) {
      throw new BadRequestException('Identificador de tour inválido');
    }

    const filter: Record<string, unknown> = { tourId: new Types.ObjectId(tourId) };
    const dateRange: { $gte?: Date; $lte?: Date } = {};
    if (from) {
      dateRange.$gte = startOfUtcDay(from);
    }
    if (to) {
      dateRange.$lte = startOfUtcDay(to);
    }
    if (dateRange.$gte || dateRange.$lte) {
      filter.date = dateRange;
    }

    const departures = await this.departureModel.find(filter).sort({ date: 1 }).exec();
    return departures.map((departure) => this.toView(departure));
  }

  async create(tourId: string, dto: CreateDepartureDto): Promise<DepartureView> {
    if (!isValidObjectId(tourId)) {
      throw new BadRequestException('Identificador de tour inválido');
    }

    const date = startOfUtcDay(dto.date);
    if (date.getTime() < startOfUtcDay(new Date()).getTime()) {
      throw new BadRequestException('La fecha de la salida no puede ser anterior a hoy');
    }

    const tour = await this.tourModel.findById(tourId).exec();
    if (!tour) {
      throw new NotFoundException('Tour no encontrado');
    }

    const departure = new this.departureModel({
      tourId: new Types.ObjectId(tourId),
      date,
      capacity: dto.capacity ?? tour.maxCapacity,
      booked: 0,
    });

    try {
      await departure.save();
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('Ya existe una salida para ese tour en esa fecha');
      }
      throw error;
    }

    return this.toView(departure);
  }

  async updateCapacity(id: string, capacity: number): Promise<DepartureView> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Identificador de salida inválido');
    }

    const departure = await this.departureModel.findById(id).exec();
    if (!departure) {
      throw new NotFoundException('Salida no encontrada');
    }
    if (capacity < departure.booked) {
      throw new BadRequestException(
        'La capacidad no puede ser menor que los cupos ya reservados',
      );
    }

    departure.capacity = capacity;
    await departure.save();
    return this.toView(departure);
  }

  async remove(id: string): Promise<void> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Identificador de salida inválido');
    }

    const departure = await this.departureModel.findById(id).exec();
    if (!departure) {
      throw new NotFoundException('Salida no encontrada');
    }
    if (departure.booked !== 0) {
      throw new ConflictException(
        'No se puede eliminar una salida con reservas. Desactívela en su lugar.',
      );
    }

    await departure.deleteOne();
  }

  private toView(departure: DepartureDocument): DepartureView {
    return {
      id: departure._id.toString(),
      date: departure.date.toISOString(),
      capacity: departure.capacity,
      booked: departure.booked,
      available: departure.capacity - departure.booked,
    };
  }
}
