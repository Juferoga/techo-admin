export const TIME_ZONE = 'America/Bogota';

const money = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const decimal = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });

const DAY_PARTS: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };

const calendarDay = new Intl.DateTimeFormat('es-CO', { ...DAY_PARTS, timeZone: 'UTC' });

const instant = new Intl.DateTimeFormat('es-CO', {
  ...DAY_PARTS,
  hour: 'numeric',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});

const isoDay = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: TIME_ZONE,
});

export function formatMoney(amount: number): string {
  return money.format(amount);
}

export function formatDecimal(value: number): string {
  return decimal.format(value);
}

export function formatDay(day: string): string {
  return calendarDay.format(new Date(`${day}T00:00:00Z`));
}

export function formatInstant(moment: string): string {
  return instant.format(new Date(moment));
}

export function today(now: Date = new Date()): string {
  return isoDay.format(now);
}

export function currentPeriod(now: Date = new Date()): string {
  return today(now).slice(0, 7);
}

export function percentToRate(percent: number): number {
  return Math.round(percent * 100) / 10000;
}

export function rateToPercent(rate: number): number {
  return Math.round(rate * 10000) / 100;
}
