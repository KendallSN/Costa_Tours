import { BadRequestException } from '@nestjs/common';

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Normalizes a calendar date to UTC midnight. Departures are one per tour per
 * day, so every stored `date` must be stable regardless of the server timezone
 * or the time component of the input.
 */
export function startOfUtcDay(input: string | Date): Date {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) {
      throw new BadRequestException('Formato de fecha inválido');
    }
    return new Date(
      Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate()),
    );
  }

  const match = DATE_ONLY.exec(input);
  if (!match) {
    throw new BadRequestException('Formato de fecha inválido');
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  // Reject impossible calendar dates (e.g. 2026-02-31) that Date.UTC rolls over.
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new BadRequestException('Formato de fecha inválido');
  }

  return date;
}
