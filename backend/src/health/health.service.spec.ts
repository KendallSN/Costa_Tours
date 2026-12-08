import { DatabaseStatusService } from '../database/database-status.service';
import { buildIntegrationsReport } from './integrations';
import { HealthService } from './health.service';

function databaseStub(state: 'connected' | 'connecting' | 'disconnected' | 'not_configured') {
  return {
    check: () => ({ state, detail: 'stub' }),
  } as unknown as DatabaseStatusService;
}

describe('HealthService', () => {
  it('reports degraded when the database is not configured', () => {
    const service = new HealthService(databaseStub('not_configured'));
    const report = service.getReport();

    expect(report.status).toBe('degraded');
    expect(report.checks.database.state).toBe('not_configured');
    expect(report.demoMode).toBe(true);
  });

  it('reports ok only when the database is connected and every integration is ok', () => {
    const service = new HealthService(databaseStub('connected'));
    const report = service.getReport();

    // Weather and FX are intentionally pending until Phase 3, so the aggregate is degraded.
    expect(report.status).toBe('degraded');
    expect(report.checks.integrations.map((item) => item.key)).toEqual([
      'mail',
      'weather',
      'exchangeRate',
    ]);
  });

  it('exposes a monotonically positive uptime', () => {
    const service = new HealthService(databaseStub('connected'));
    expect(service.getReport().uptimeSeconds).toBeGreaterThanOrEqual(0);
  });
});

describe('buildIntegrationsReport', () => {
  const base = {
    weather: { WEATHER_BASE_URL: 'https://api.open-meteo.com/v1/forecast' },
    exchangeRate: {
      EXCHANGE_RATE_BASE_URL: 'https://open.er-api.com/v6/latest/USD',
      EXCHANGE_RATE_FALLBACK_CRC: 515,
    },
  };

  it('treats the console provider as a working (if simulated) mail setup', () => {
    const report = buildIntegrationsReport({
      ...base,
      mail: { MAIL_PROVIDER: 'console', MAIL_API_KEY: undefined },
    });

    expect(report.integrations[0]).toMatchObject({ key: 'mail', state: 'ok', mode: 'console' });
  });

  it('marks brevo without a key as not configured instead of pretending it works', () => {
    const report = buildIntegrationsReport({
      ...base,
      mail: { MAIL_PROVIDER: 'brevo', MAIL_API_KEY: undefined },
    });

    expect(report.integrations[0]).toMatchObject({ state: 'not_configured', mode: 'brevo' });
  });

  it('marks brevo with a key as ok', () => {
    const report = buildIntegrationsReport({
      ...base,
      mail: { MAIL_PROVIDER: 'brevo', MAIL_API_KEY: 'xkeysib-test' },
    });

    expect(report.integrations[0]).toMatchObject({ state: 'ok', mode: 'brevo' });
  });
});
