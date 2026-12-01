import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

export const notBlank = Validators.pattern(/.*\S.*/);
export const wholeNumber = Validators.pattern(/^\d+$/);
export const twoDecimals = Validators.pattern(/^\d+(\.\d{1,2})?$/);

export function after(startName: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const start = control.parent?.get(startName)?.value;
    return start && control.value && control.value <= start ? { dateOrder: true } : null;
  };
}
