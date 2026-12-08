import { BadRequestException } from '@nestjs/common';
import { startOfUtcDay } from './departure-date';

describe('startOfUtcDay', () => {
  it('parses a YYYY-MM-DD string as UTC midnight', () => {
    expect(startOfUtcDay('2026-12-25').toISOString()).toBe('2026-12-25T00:00:00.000Z');
  });

  it('collapses a Date to UTC midnight of its UTC day', () => {
    const input = new Date('2026-12-25T18:45:12.000Z');
    expect(startOfUtcDay(input).toISOString()).toBe('2026-12-25T00:00:00.000Z');
  });

  it('throws BadRequestException for an unparseable date', () => {
    expect(() => startOfUtcDay('no-es-fecha')).toThrow(BadRequestException);
  });
});
