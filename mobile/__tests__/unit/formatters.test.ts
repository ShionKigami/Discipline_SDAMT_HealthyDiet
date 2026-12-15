import { formatDate, formatDateHuman, formatMacros } from '../../src/utils/formatters';

describe('formatters', () => {
  it('formatDate → YYYY-MM-DD', () => {
    expect(formatDate(new Date(2026, 10, 24))).toBe('2026-11-24');
    expect(formatDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('formatDateHuman → «24 ноября 2026»', () => {
    expect(formatDateHuman('2026-11-24')).toBe('24 ноября 2026');
  });

  it('formatMacros', () => {
    expect(formatMacros(10, 20, 30)).toBe('Б 10 · Ж 20 · У 30');
  });
});
