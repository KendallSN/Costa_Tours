import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

/**
 * Append-only record of who changed what. Written by the services that mutate
 * state (bookings, tours, departures, reviews) so the admin panel can answer
 * "why is this reservation cancelled?" without trusting client input.
 */
@Schema({ timestamps: { createdAt: true, updatedAt: false }, collection: 'audit_logs' })
export class AuditLog {
  @Prop({ type: Types.ObjectId, ref: 'User' })
  actorId?: Types.ObjectId;

  @Prop({ type: String, required: true, trim: true, maxlength: 60 })
  action: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 40 })
  entity: string;

  @Prop({ type: Types.ObjectId, required: true })
  entityId: Types.ObjectId;

  // Free-form before/after snapshot; it never feeds business logic.
  @Prop({ type: SchemaTypes.Mixed, default: {} })
  diff: Record<string, unknown>;

  @Prop({ type: Date, default: () => new Date() })
  createdAt: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);

// The admin reads the log newest-first, paginated.
AuditLogSchema.index({ createdAt: -1 });

export type AuditLogDocument = HydratedDocument<AuditLog>;
