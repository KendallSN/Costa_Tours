import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { DeparturesService } from './departures.service';
import { CreateDepartureDto } from './dto/create-departure.dto';
import { CreateTourDto } from './dto/create-tour.dto';
import { TourQueryDto } from './dto/tour-query.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { ToursService } from './tours.service';

@ApiTags('Tours')
@Controller('tours')
export class ToursController {
  constructor(
    private readonly tours: ToursService,
    private readonly departures: DeparturesService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Lista el catálogo de tours publicados' })
  list(@Query() query: TourQueryDto) {
    return this.tours.list(query);
  }

  @Roles('admin')
  @Post()
  @ApiOperation({ summary: 'Crea un tour' })
  create(@Body() dto: CreateTourDto) {
    return this.tours.create(dto);
  }

  @Public()
  @Get(':tourId/departures')
  @ApiOperation({ summary: 'Lista las salidas de un tour con su disponibilidad' })
  listDepartures(
    @Param('tourId') tourId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.departures.listByTour(tourId, from, to);
  }

  @Roles('admin')
  @Post(':tourId/departures')
  @ApiOperation({ summary: 'Crea una salida para un tour' })
  createDeparture(@Param('tourId') tourId: string, @Body() dto: CreateDepartureDto) {
    return this.departures.create(tourId, dto);
  }

  @Roles('admin')
  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplica un tour como borrador inactivo' })
  duplicate(@Param('id') id: string) {
    return this.tours.duplicate(id);
  }

  @Roles('admin')
  @Patch(':id')
  @ApiOperation({ summary: 'Actualiza un tour' })
  update(@Param('id') id: string, @Body() dto: UpdateTourDto) {
    return this.tours.update(id, dto);
  }

  @Roles('admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Elimina un tour y todas sus salidas' })
  remove(@Param('id') id: string) {
    return this.tours.remove(id);
  }

  // Declared last so the more specific routes above match first.
  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Devuelve el detalle de un tour por su slug' })
  detail(@Param('slug') slug: string) {
    return this.tours.findBySlug(slug);
  }
}
