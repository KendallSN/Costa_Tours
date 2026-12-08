import { sluginify } from './tours.service';

describe('ToursService.sluginify', () => {
  it('builds a lowercase hyphenated slug from a title', () => {
    expect(sluginify('Rafting en Río Pacuare')).toBe('rafting-en-rio-pacuare');
  });

  it('strips accents and symbols', () => {
    expect(sluginify('Ñandú & Güipipía')).toBe('nandu-guipipia');
  });
});
