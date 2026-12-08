import { randomInt } from 'node:crypto';

/**
 * Ambiguous glyphs (I, O, 0, 1) are excluded on purpose: the tourist reads this
 * code over the phone or types it from a printed voucher.
 */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateBookingCode(pick: (maxExclusive: number) => number = randomInt): string {
  let suffix = '';
  for (let index = 0; index < 6; index += 1) {
    suffix += ALPHABET[pick(ALPHABET.length)];
  }
  return `PVT-${suffix}`;
}
