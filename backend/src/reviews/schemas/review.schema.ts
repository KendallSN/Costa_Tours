import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { REVIEW_STATUSES, type ReviewStatus } from '../../common/enums';

@Schema({ timestamps: true, collection: 'reviews' })
export class Review {
  @Prop({ type: Types.ObjectId, ref: 'Tour', required: true })
  tourId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  // One review per booking: the unique index is the real rule.
  @Prop({ type: Types.ObjectId, ref: 'Booking', required: true })
  bookingId: Types.ObjectId;

  @Prop({ type: Number, required: true, min: 1, max: 5 })
  rating: number;

  @Prop({ type: String, required: true, trim: true, maxlength: 800 })
  comment: string;

  @Prop({ type: String, enum: REVIEW_STATUSES, default: 'pendiente' })
  status: ReviewStatus;
}

export const ReviewSchema = SchemaFactory.createForClass(Review);

ReviewSchema.index({ bookingId: 1 }, { unique: true });
// Published reviews for a tour, newest first.
ReviewSchema.index({ tourId: 1, status: 1, createdAt: -1 });

export type ReviewDocument = HydratedDocument<Review>;
