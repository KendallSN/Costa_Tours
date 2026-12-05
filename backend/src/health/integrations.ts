import type { Env } from '../config/env.schema';

export type IntegrationState = 'ok' | 'not_configured' | 'error';

export interface IntegrationStatus {
  key: string;
  label: string;
  state: IntegrationState;
  mode: string;
  detail: string;
}

export interface IntegrationsReport {
  checkedAt: string;
  integrations: IntegrationStatus[];
}

type MailConfig = Pick<Env, 'MAIL_PROVIDER' | 'MAIL_API_KEY'>;
type WeatherConfig = Pick<Env, 'WEATHER_BASE_URL'>;
type ExchangeConfig = Pick<Env, 'EXCHANGE_RATE_BASE_URL' | 'EXCHANGE_RATE_FALLBACK_CRC'>;

export interface IntegrationConfig {
  mail: MailConfig;
  weather: WeatherConfig;
  exchangeRate: ExchangeConfig;
}

/**
 * Pure mapping from configuration to a status list, so it can be unit tested
 * and rendered by the admin panel without touching the network.
 */
export function buildIntegrationsReport(config: IntegrationConfig): IntegrationsReport {
  return {
    checkedAt: new Date().toISOString(),
    integrations: [mailStatus(config.mail), weatherStatus(config.weather), exchangeStatus(config.exchangeRate)],
  };
}

function mailStatus(config: MailConfig): IntegrationStatus {
  const base = { key: 'mail', label: 'Correo transaccional' };

  if (config.MAIL_PROVIDER === 'brevo') {
    return config.MAIL_API_KEY
      ? { ...base, state: 'ok', mode: 'brevo', detail: 'Brevo API key present; emails are delivered for real.' }
      : {
          ...base,
          state: 'not_configured',
          mode: 'brevo',
          detail: 'MAIL_PROVIDER=brevo but MAIL_API_KEY is missing. Falling back is not automatic: set the key or switch MAIL_PROVIDER=console.',
        };
  }

  if (config.MAIL_PROVIDER === 'ethereal') {
    return {
      ...base,
      state: 'ok',
      mode: 'ethereal',
      detail: 'Development provider: messages are captured by Ethereal/Mailpit instead of delivered.',
    };
  }

  return {
    ...base,
    state: 'ok',
    mode: 'console',
    detail: 'Console provider: emails are printed to the API log. Nothing leaves the server.',
  };
}

function weatherStatus(_config: WeatherConfig): IntegrationStatus {
  return {
    key: 'weather',
    label: 'Clima (Open-Meteo)',
    state: 'not_configured',
    mode: 'pending',
    detail: 'The provider client is introduced in Phase 3. No API key is required.',
  };
}

function exchangeStatus(_config: ExchangeConfig): IntegrationStatus {
  return {
    key: 'exchangeRate',
    label: 'Tipo de cambio USD/CRC',
    state: 'not_configured',
    mode: 'pending',
    detail: 'The provider client is introduced in Phase 3. A static fallback rate is already configured.',
  };
}
