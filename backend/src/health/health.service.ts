import { Injectable } from '@nestjs/common';
import { env } from '../config/load-env';
import { DatabaseStatusService, type DatabaseCheck } from '../database/database-status.service';
import {
  buildIntegrationsReport,
  type IntegrationStatus,
  type IntegrationsReport,
} from './integrations';

export type OverallStatus = 'ok' | 'degraded';

export interface HealthReport {
  status: OverallStatus;
  demoMode: boolean;
  version: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
  checks: {
    database: DatabaseCheck;
    integrations: IntegrationStatus[];
  };
}

/**
 * Aggregates the checks the Admin panel and the hosting health check consume.
 * A degraded report still answers HTTP 200: the process is alive, and the
 * payload is what tells the operator what to fix.
 */
@Injectable()
export class HealthService {
  private readonly startedAt = Date.now();

  constructor(private readonly database: DatabaseStatusService) {}

  getReport(): HealthReport {
    const database = this.database.check();
    const integrations = this.getIntegrations().integrations;

    const allOk =
      database.state === 'connected' && integrations.every((item) => item.state === 'ok');

    return {
      status: allOk ? 'ok' : 'degraded',
      demoMode: env.DEMO_MODE,
      version: env.APP_VERSION,
      environment: env.NODE_ENV,
      uptimeSeconds: Number(((Date.now() - this.startedAt) / 1000).toFixed(1)),
      timestamp: new Date().toISOString(),
      checks: { database, integrations },
    };
  }

  getIntegrations(): IntegrationsReport {
    return buildIntegrationsReport({
      mail: env,
      weather: env,
      exchangeRate: env,
    });
  }
}
