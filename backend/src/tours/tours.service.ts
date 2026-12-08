import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  isValidObjectId,
  type Model,
  type SortOrder,
  type UpdateQuery,
} from 'mongoose';
import { CloudinaryService } from '../uploads/cloudinary.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { TourQueryDto } from './dto/tour-query.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { Departure } from './schemas/departure.schema';
import { Tour, type TourDocument } from './schemas/tour.schema';

export interface PaginatedTours {
  items: TourDocument[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 11000
  );
}

export function sluginify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Tour galleries are intentionally small: cards show one photo, detail a few. */
export const MAX_TOUR_IMAGES = 8;

@Injectable()
export class ToursService {
  constructor(
    @InjectModel(Tour.name)
    private readonly tourModel: Model<Tour>,
    @InjectModel(Departure.name)
    private readonly departureModel: Model<Departure>,
    private readonly cloudinary: CloudinaryService,
  ) {}

  async list(query: TourQueryDto): Promise<PaginatedTours> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;

    const filter: Record<string, unknown> = { isActive: true };
    if (query.category) {
      filter.category = query.category;
    }
    if (query.difficulty) {
      filter.difficulty = query.difficulty;
    }
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      const price: { $gte?: number; $lte?: number } = {};
      if (query.minPrice !== undefined) {
        price.$gte = query.minPrice;
      }
      if (query.maxPrice !== undefined) {
        price.$lte = query.maxPrice;
      }
      filter.priceUsd = price;
    }
    if (query.maxDuration !== undefined) {
      filter.durationHours = { $lte: query.maxDuration };
    }
    if (query.q) {
      filter.title = { $regex: escapeRegex(query.q), $options: 'i' };
    }

    const [items, total] = await Promise.all([
      this.tourModel
        .find(filter)
        .sort(this.resolveSort(query.sort))
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.tourModel.countDocuments(filter).exec(),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findBySlug(slug: string): Promise<TourDocument> {
    const tour = await this.tourModel.findOne({ slug }).exec();
    if (!tour) {
      throw new NotFoundException('Tour no encontrado');
    }
    return tour;
  }

  async findById(id: string): Promise<TourDocument> {
    const tour = isValidObjectId(id) ? await this.tourModel.findById(id).exec() : null;
    if (!tour) {
      throw new NotFoundException('Tour no encontrado');
    }
    return tour;
  }

  async create(dto: CreateTourDto): Promise<TourDocument> {
    const { slug: providedSlug, ...rest } = dto;
    const slug = providedSlug ?? sluginify(dto.title);

    const payload: Partial<Tour> = {
      ...rest,
      slug,
      itinerary: rest.itinerary?.map((item) => ({
        time: item.time,
        title: item.title,
        description: item.description ?? '',
      })),
    };

    const tour = new this.tourModel(payload);
    try {
      await tour.save();
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('Ya existe un tour con ese slug');
      }
      throw error;
    }
    return tour;
  }

  async update(id: string, dto: UpdateTourDto): Promise<TourDocument> {
    if (!isValidObjectId(id)) {
      throw new NotFoundException('Tour no encontrado');
    }

    const { itinerary, ...rest } = dto;
    const update: UpdateQuery<Tour> = { ...rest };
    if (itinerary) {
      update.itinerary = itinerary.map((item) => ({
        time: item.time,
        title: item.title,
        description: item.description ?? '',
      }));
    }

    try {
      const updated = await this.tourModel
        .findByIdAndUpdate(id, update, { new: true, runValidators: true })
        .exec();
      if (!updated) {
        throw new NotFoundException('Tour no encontrado');
      }
      return updated;
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('Ya existe un tour con ese slug');
      }
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    if (!isValidObjectId(id)) {
      throw new NotFoundException('Tour no encontrado');
    }

    const tour = await this.tourModel.findByIdAndDelete(id).exec();
    if (!tour) {
      throw new NotFoundException('Tour no encontrado');
    }

    await this.departureModel.deleteMany({ tourId: tour._id }).exec();
  }

  async duplicate(id: string): Promise<TourDocument> {
    const original = await this.findById(id);

    const copy = new this.tourModel({
      slug: `${original.slug}-copia`,
      title: original.title,
      summary: original.summary,
      description: original.description,
      category: original.category,
      difficulty: original.difficulty,
      durationHours: original.durationHours,
      priceUsd: original.priceUsd,
      maxCapacity: original.maxCapacity,
      images: original.images,
      // A duplicate reuses the URLs but must not own the Cloudinary assets:
      // deleting a photo from the copy would otherwise break the original.
      imagePublicIds: [],
      itinerary: original.itinerary,
      includes: original.includes,
      excludes: original.excludes,
      meetingPoint: original.meetingPoint,
      rating: original.rating,
      isActive: false,
    });

    try {
      await copy.save();
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('Ya existe un tour con ese slug');
      }
      throw error;
    }
    return copy;
  }

  /**
   * Uploads one photo to Cloudinary and appends it to the tour gallery.
   * The URL and its public id are stored together so a later removal can
   * delete the remote asset instead of leaving orphans.
   */
  async addImage(id: string, file: Express.Multer.File): Promise<TourDocument> {
    const tour = await this.findById(id);

    if (tour.images.length >= MAX_TOUR_IMAGES) {
      throw new BadRequestException(`Un tour admite hasta ${MAX_TOUR_IMAGES} imágenes.`);
    }

    const uploaded = await this.cloudinary.uploadTourImage(file);

    const updated = await this.tourModel
      .findByIdAndUpdate(
        tour._id,
        { $push: { images: uploaded.url, imagePublicIds: uploaded.publicId } },
        { new: true, runValidators: true },
      )
      .exec();

    if (!updated) {
      // The tour vanished between the read and the write: do not leave the
      // freshly uploaded asset orphaned in Cloudinary.
      await this.cloudinary.destroyImage(uploaded.publicId);
      throw new NotFoundException('Tour no encontrado');
    }

    return updated;
  }

  /**
   * Removes a gallery photo and, when it was uploaded through this API,
   * deletes it from Cloudinary too. Only assets that belong to the tour can be
   * destroyed: the client cannot point Cloudinary at an arbitrary public id.
   */
  async removeImage(
    id: string,
    target: { publicId?: string; url?: string },
  ): Promise<TourDocument> {
    const tour = await this.findById(id);

    let url = target.url ?? null;
    let publicId = target.publicId ?? null;

    if (!url && !publicId) {
      throw new BadRequestException('Indica publicId o url de la imagen a quitar.');
    }

    if (publicId && !url) {
      const index = tour.imagePublicIds.indexOf(publicId);
      url = index >= 0 ? (tour.images[index] ?? null) : null;
    }
    if (url && !publicId) {
      const index = tour.images.indexOf(url);
      publicId = index >= 0 ? (tour.imagePublicIds[index] ?? null) : null;
    }
    if (!url && !publicId) {
      throw new NotFoundException('Esa imagen no pertenece al tour.');
    }

    const updated = await this.tourModel
      .findByIdAndUpdate(
        tour._id,
        {
          $pull: {
            ...(url ? { images: url } : {}),
            ...(publicId ? { imagePublicIds: publicId } : {}),
          },
        },
        { new: true },
      )
      .exec();

    if (!updated) {
      throw new NotFoundException('Tour no encontrado');
    }

    if (publicId) {
      await this.cloudinary.destroyImage(publicId);
    }

    return updated;
  }

  private resolveSort(sort: TourQueryDto['sort']): Record<string, SortOrder> {
    switch (sort) {
      case 'price-asc':
        return { priceUsd: 1 };
      case 'price-desc':
        return { priceUsd: -1 };
      case 'rating':
        return { 'rating.avg': -1 };
      case 'duration':
        return { durationHours: 1 };
      default:
        return { createdAt: -1 };
    }
  }
}
