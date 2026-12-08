import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  BOOKING_STATUSES,
  CURRENCIES,
  PAYMENT_STATUSES,
  type BookingStatus,
  type Currency,
  type PaymentStatus,
} from '../../common/enums';

@Schema({ _id: false })
export class Traveler {
  @Prop({ type: String, required: true, trim: true, maxlength: 80 })
  fullName: string;

  @Prop({ type: String, trim: true, maxlength: 40, default: '' })
  documentId: string;
}

export const TravelerSchema = SchemaFactory.createForClass(Traveler);

@Schema({ _id: false })
export class Payment {
  // Always true: this project never charges money.
  @Prop({ type: Boolean, default: true })
  simulated: boolean;

  @Prop({ type: String, required: true, match: /^\d{4}$/ })
  last4: string;

  @Prop({ type: String, enum: PAYMENT_STATUSES, default: 'aprobado' })
  status: PaymentStatus;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);

@Schema({ timestamps: true, collection: 'bookings' })
export class Booking {
  // Public reference the tourist quotes to support (/PVT-8F3K2A).
  @Prop({ type: String, required: true, unique: true, uppercase: true, trim: true })
  code: string;

  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  userId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Tour', required: true })
  tourId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Departure', required: true })
  departureId: Types.ObjectId;

  @Prop({ type: [TravelerSchema], default: [] })
  travelers: Traveler[];

  @Prop({ type: Number, required: true, min: 1, max: 20 })
  guests: number;

  @Prop({ type: Number, required: true, min: 0 })
  totalUsd: number;

  @Prop({ type: String, enum: CURRENCIES, default: 'USD' })
  currency: Currency;

  @Prop({ type: String, enum: BOOKING_STATUSES, default: 'pendiente' })
  status: BookingStatus;

  @Prop({ type: PaymentSchema, required: true })
  payment: Payment;

  @Prop({ type: String, required: true, lowercase: true, trim: true })
  contactEmail: string;

  // Set once the confirmation email was accepted by the provider.
  @Prop({ type: Boolean, default: false })
  emailSent: boolean;

  /**
   * TTL field. Visitor bookings are removed 24 h after creation so the public
   * demo does not accumulate junk. Documents without this field (seeded
   * fixtures) are never removed by the TTL monitor.
   */
  @Prop({ type: Date })
  expiresAt?: Date;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);

// Same email + code is the lookup used by "find my booking" without an account.
BookingSchema.index({ contactEmail: 1, code: 1 });
// "My bookings", newest first.
BookingSchema.index({ userId: 1, createdAt: -1 });
// The TTL monitor runs about once a minute, so a booking may outlive its
// expiresAt briefly — acceptable for demo data.
BookingSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, name: 'booking_ttl' });

export type BookingDocument = HydratedDocument<Booking>;
