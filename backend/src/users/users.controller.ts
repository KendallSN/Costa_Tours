import { Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { PublicUser } from '../auth/auth.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';
import type { TourDocument } from '../tours/schemas/tour.schema';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth('access-token')
@Controller('users/me')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('favorites')
  @ApiOperation({ summary: 'Tours guardados como favoritos' })
  getFavorites(@CurrentUser() user: AuthenticatedUser): Promise<TourDocument[]> {
    return this.usersService.getFavorites(user.id);
  }

  @Post('favorites/:tourId')
  @ApiOperation({ summary: 'Agregar un tour a favoritos (idempotente)' })
  addFavorite(
    @CurrentUser() user: AuthenticatedUser,
    @Param('tourId') tourId: string,
  ): Promise<PublicUser> {
    return this.usersService.addFavorite(user.id, tourId);
  }

  @Delete('favorites/:tourId')
  @ApiOperation({ summary: 'Quitar un tour de favoritos' })
  removeFavorite(
    @CurrentUser() user: AuthenticatedUser,
    @Param('tourId') tourId: string,
  ): Promise<PublicUser> {
    return this.usersService.removeFavorite(user.id, tourId);
  }
}
