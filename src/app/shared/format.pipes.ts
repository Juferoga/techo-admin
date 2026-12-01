import { Pipe, PipeTransform } from '@angular/core';
import { formatDay, formatDecimal, formatInstant, formatMoney } from './format';

@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform {
  transform(amount: number): string {
    return formatMoney(amount);
  }
}

@Pipe({ name: 'decimal' })
export class DecimalPipe implements PipeTransform {
  transform(value: number): string {
    return formatDecimal(value);
  }
}

@Pipe({ name: 'day' })
export class DayPipe implements PipeTransform {
  transform(day: string): string {
    return formatDay(day);
  }
}

@Pipe({ name: 'instant' })
export class InstantPipe implements PipeTransform {
  transform(moment: string): string {
    return formatInstant(moment);
  }
}
