import {
  currentPeriod,
  formatDay,
  formatInstant,
  formatMoney,
  percentToRate,
  rateToPercent,
  today,
} from '../../../src/app/shared/format';

describe('formats', () => {
  it('writes whole pesos', () => {
    expect(formatMoney(1850000).replace(/\s/g, ' ')).toBe('$ 1.850.000');
  });

  it('never shifts calendar days and shows moments in Bogota time', () => {
    expect(formatDay('2026-03-01')).toMatch(/^1 .*mar.* 2026$/);
    expect(formatInstant('2026-03-01T03:00:00Z')).toMatch(/^28 .*feb.* 2026/);
  });

  it('takes today from Bogota, not from UTC', () => {
    const lateEvening = new Date('2027-01-01T02:00:00Z');

    expect(today(lateEvening)).toBe('2026-12-31');
    expect(currentPeriod(lateEvening)).toBe('2026-12');
  });

  it('converts a monthly percentage to the stored fraction and back', () => {
    expect(percentToRate(2.15)).toBe(0.0215);
    expect(rateToPercent(0.0215)).toBe(2.15);
  });
});
