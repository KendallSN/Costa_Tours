import { Injectable, Logger } from '@nestjs/common';
import { env } from '../config/load-env';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  async send(message: MailMessage): Promise<void> {
    const subject = `[DEMO] ${message.subject}`;

    if (env.MAIL_PROVIDER === 'brevo') {
      await this.sendWithBrevo({ ...message, subject });
      return;
    }

    // console / ethereal fallback: no real delivery, but visible in API logs.
    this.logger.log(
      [
        `MAIL (${env.MAIL_PROVIDER}) -> ${message.to}`,
        `subject: ${subject}`,
        message.text,
      ].join('\n'),
    );
  }

  private async sendWithBrevo(message: MailMessage): Promise<void> {
    if (!env.MAIL_API_KEY) {
      this.logger.warn(
        `MAIL_PROVIDER=brevo but MAIL_API_KEY is missing. Email to ${message.to} was not sent.`,
      );
      throw new Error('MAIL_API_KEY missing');
    }

    const from = parseFromAddress(env.MAIL_FROM);
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': env.MAIL_API_KEY,
      },
      body: JSON.stringify({
        sender: from,
        to: [{ email: message.to }],
        subject: message.subject,
        textContent: message.text,
      }),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      this.logger.error(
        `Brevo send failed (${response.status}) for ${message.to}: ${body.slice(0, 200)}`,
      );
      throw new Error(`Brevo send failed (${response.status})`);
    }

    this.logger.log(`Email sent via Brevo to ${message.to}`);
  }
}

function parseFromAddress(value: string): { name: string; email: string } {
  const match = value.match(/^(.*)<([^>]+)>$/);
  if (match) {
    const name = match[1]?.trim() || 'Pura Vida Tours';
    const email = match[2]?.trim() || value.trim();
    return { name, email };
  }
  return { name: 'Pura Vida Tours', email: value.trim() };
}
