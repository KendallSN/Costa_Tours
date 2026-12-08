import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import {
  DIFFICULTIES,
  TOUR_CATEGORIES,
  type Difficulty,
  type TourCategory,
} from '../../common/enums';

@Schema({ _id: false })
export class ItineraryItem {
  @Prop({ type: String, required: true, trim: true, maxlength: 20 })
  time: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 120 })
  title: string;

  @Prop({ type: String, trim: true, maxlength: 400, default: '' })
  description: string;
}

export const ItineraryItemSchema = SchemaFactory.createForClass(ItineraryItem);

@Schema({ _id: false })
export class MeetingPoint {
  @Prop({ type: Number, required: true, min: -90, max: 90 })
  lat: number;

  @Prop({ type: Number, required: true, min: -180, max: 180 })
  lng: number;

  @Prop({ type: String, required: true, trim: true, maxlength: 200 })
  address: string;
}

export const MeetingPointSchema = SchemaFactory.createForClass(MeetingPoint);

@Schema({ _id: false })
export class Rating {
  @Prop({ type: Number, default: 0, min: 0, max: 5 })
  avg: number;

  @Prop({ type: Number, default: 0, min: 0 })
  count: number;
}

export const RatingSchema = SchemaFactory.createForClass(Rating);

@Schema({ timestamps: true, collection: 'tours' })
export class Tour {
  // Unique and human-readable: it is the public URL (/tours/monteverde-noche).
  @Prop({ type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 })
  slug: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 120 })
  title: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 220 })
  summary: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 4000 })
  description: string;

  @Prop({ type: String, enum: TOUR_CATEGORIES, required: true })
  category: TourCategory;

  @Prop({ type: String, enum: DIFFICULTIES, required: true })
  difficulty: Difficulty;

  @Prop({ type: Number, required: true, min: 1, max: 48 })
  durationHours: number;

  @Prop({ type: Number, required: true, min: 1 })
  priceUsd: number;

  // Used when a new departure is created without an explicit capacity.
  @Prop({ type: Number, required: true, min: 1, max: 200 })
  maxCapacity: number;

  @Prop({ type: [String], default: [] })
  images: string[];

  /**
   * Cloudinary public ids, parallel to `images` for photos uploaded through the
   * API. External URLs (added by hand) simply have no entry here.
   */
  @Prop({ type: [String], default: [] })
  imagePublicIds: string[];

  @Prop({ type: [ItineraryItemSchema], default: [] })
  itinerary: ItineraryItem[];

  @Prop({ type: [String], default: [] })
  includes: string[];

  @Prop({ type: [String], default: [] })
  excludes: string[];

  @Prop({ type: MeetingPointSchema, required: true })
  meetingPoint: MeetingPoint;

  @Prop({ type: RatingSchema, default: () => ({ avg: 0, count: 0 }) })
  rating: Rating;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;
}

export const TourSchema = SchemaFactory.createForClass(Tour);

// One text index per collection (a MongoDB restriction). It powers the catalog
// search in Phase 4 with weights so the title wins over the description.
TourSchema.index(
  { title: 'text', summary: 'text', description: 'text' },
  { weights: { title: 10, summary: 4, description: 1 }, name: 'tour_text_search' },
);
// Catalog filters combine category + active state on every request.
TourSchema.index({ category: 1, isActive: 1, priceUsd: 1 });

export type TourDocument = HydratedDocument<Tour>;
