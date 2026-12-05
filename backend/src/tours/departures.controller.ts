import { Body, Controller, Delete, Param, Patch } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { DeparturesService } from './departures.service';
import { UpdateDepartureDto } from './dto/update-departure.dto';

@ApiTags('Departures')
@Controller('departures')
export class DeparturesController {
  constructor(private readonly departures: DeparturesService) {}

  @Roles('admin')
  @Patch(':id')
  @ApiOperation({ summary: 'Actualiza la capacidad de una salida' })
  updateCapacity(@Param('id') id: string, @Body() dto: UpdateDepartureDto) {
    return this.departures.updateCapacity(id, dto.capacity);
  }

  @Roles('admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Elimina una salida sin reservas' })
  remove(@Param('id') id: string) {
    return this.departures.remove(id);
  }
}
