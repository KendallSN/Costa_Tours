import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';
import { BookingsService, type BookingView } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { LookupBookingDto } from './dto/lookup-booking.dto';

@ApiTags('Bookings')
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Public()
  @Post()
  @ApiOperation({
    summary: 'Crear una reserva (pago simulado)',
    description:
      'Acepta la tarjeta de prueba 4242 únicamente. El cupo se reserva de forma atómica: si no hay lugar, responde 409.',
  })
  create(
    @Body() dto: CreateBookingDto,
    @CurrentUser() user?: AuthenticatedUser,
  ): Promise<BookingView> {
    return this.bookingsService.create(dto, user);
  }

  @Public()
  @Get('lookup')
  @ApiOperation({ summary: 'Consultar una reserva sin cuenta (código + correo)' })
  lookup(@Query() query: LookupBookingDto): Promise<BookingView> {
    return this.bookingsService.lookup(query.code, query.email);
  }

  @Get('me')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Mis reservas, de la más reciente a la más antigua' })
  listMine(@CurrentUser() user: AuthenticatedUser): Promise<BookingView[]> {
    return this.bookingsService.listMine(user.id);
  }

  @Get(':id')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Detalle de una reserva propia (o cualquiera si eres admin)' })
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<BookingView> {
    return this.bookingsService.findOne(id, user);
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Cancelar una reserva',
    description: 'No se puede cancelar con menos de 48 horas de anticipación. Libera los cupos.',
  })
  cancel(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<BookingView> {
    return this.bookingsService.cancel(id, user);
  }
}
