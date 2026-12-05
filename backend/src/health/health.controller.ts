import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { HealthService, type HealthReport } from './health.service';
import type { IntegrationsReport } from './integrations';

@ApiTags('Health')
@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Get()
  @ApiOperation({
    summary: 'Estado general del servicio',
    description:
      'Responde 200 incluso en modo degradado. El campo `status` indica si la base de datos y las integraciones están listas.',
  })
  @ApiOkResponse({ description: 'Reporte de salud del API' })
  getHealth(): HealthReport {
    return this.health.getReport();
  }

  @Get('integrations')
  @ApiOperation({
    summary: 'Estado de cada integración externa',
    description:
      'Devuelve `ok`, `not_configured` o `error` por integración. En la Fase 3 este endpoint queda protegido para administradores.',
  })
  @ApiOkResponse({ description: 'Estado de correo, clima y tipo de cambio' })
  getIntegrations(): IntegrationsReport {
    return this.health.getIntegrations();
  }
}
