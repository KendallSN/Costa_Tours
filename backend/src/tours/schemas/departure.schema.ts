import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'departures' })
export class Departure {
  @Prop({ type: Types.ObjectId, ref: 'Tour', required: true })
  tourId: Types.ObjectId;

  // Stored at UTC midnight: one departure per tour per calendar day.
  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({ type: Number, required: true, min: 1, max: 200 })
  capacity: number;

  // Denormalized counter. It is the field the booking guard updates atomically,
  // and the aggregated sum of `booked` of all departures of a tour is the
  // tour's occupancy.
  @Prop({ type: Number, required: true, default: 0, min: 0 })
  booked: number;
}

export const DepartureSchema = SchemaFactory.createForClass(Departure);

// Compound unique: prevents two departures for the same tour on the same date
// (the most common seed/duplicate bug) and serves availability range queries.
DepartureSchema.index({ tourId: 1, date: 1 }, { unique: true });
// Admin calendar: all upcoming departures ordered by date.
DepartureSchema.index({ date: 1 });

export type DepartureDocument = HydratedDocument<Departure>;
