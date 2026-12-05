import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { USER_ROLES, type UserRole } from '../../common/enums';

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ type: String, required: true, trim: true, maxlength: 80 })
  name: string;

  // Unique: it is the login identifier and prevents duplicate accounts.
  @Prop({ type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 160 })
  email: string;

  // `select: false` keeps the hash out of every accidental API response.
  @Prop({ type: String, required: true, select: false })
  passwordHash: string;

  @Prop({ type: String, enum: USER_ROLES, default: 'customer' })
  role: UserRole;

  // Favorites are stored as ids so listing them is one query, not a join.
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Tour' }], default: [] })
  favorites: Types.ObjectId[];

  // Seed accounts are tagged so the demo reset can recreate them safely.
  @Prop({ type: Boolean, default: false })
  isDemo: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
export type UserDocument = HydratedDocument<User>;
