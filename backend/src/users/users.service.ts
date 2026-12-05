import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type { PublicUser } from '../auth/auth.service';
import { Tour, type TourDocument } from '../tours/schemas/tour.schema';
import { User, type UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Tour.name) private readonly tourModel: Model<Tour>,
  ) {}

  async getFavorites(userId: string): Promise<TourDocument[]> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return this.tourModel.find({ _id: { $in: user.favorites } }).exec();
  }

  async addFavorite(userId: string, tourId: string): Promise<PublicUser> {
    if (!Types.ObjectId.isValid(tourId)) {
      throw new BadRequestException('Identificador de tour inválido');
    }
    const tourExists = await this.tourModel.exists({ _id: tourId, isActive: true });
    if (!tourExists) {
      throw new NotFoundException('Tour no encontrado');
    }

    const user = await this.userModel
      .findByIdAndUpdate(
        userId,
        // $addToSet keeps the operation idempotent: favouriting twice is a no-op.
        { $addToSet: { favorites: new Types.ObjectId(tourId) } },
        { new: true },
      )
      .exec();

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return this.toPublicUser(user);
  }

  async removeFavorite(userId: string, tourId: string): Promise<PublicUser> {
    if (!Types.ObjectId.isValid(tourId)) {
      throw new BadRequestException('Identificador de tour inválido');
    }
    const user = await this.userModel
      .findByIdAndUpdate(userId, { $pull: { favorites: new Types.ObjectId(tourId) } }, { new: true })
      .exec();

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return this.toPublicUser(user);
  }

  private toPublicUser(user: UserDocument): PublicUser {
    return {
      id: user.id as string,
      name: user.name,
      email: user.email,
      role: user.role,
      favorites: (user.favorites ?? []).map((favorite) => String(favorite)),
    };
  }
}
