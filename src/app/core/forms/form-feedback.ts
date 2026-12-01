import { signal } from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { Submission } from '../state/submission';

export class FormFeedback {
  private readonly attempted = signal(false);

  constructor(
    private readonly form: FormGroup,
    private readonly submission: Submission,
    private readonly patternMessages: Record<string, string> = {},
  ) {}

  error(path: string): string {
    const control = this.form.get(path);
    const showClientError = control && (control.touched || this.attempted());
    const clientError = showClientError ? this.describe(path, control) : '';
    const serverError = this.submission.problem()?.errors.find((entry) => entry.field === path);
    return clientError || serverError?.message || '';
  }

  invalid(path: string): 'true' | null {
    return this.error(path) ? 'true' : null;
  }

  accept(): boolean {
    this.attempted.set(true);
    if (this.form.valid) {
      return true;
    }
    this.form.markAllAsTouched();
    this.submission.clear();
    return false;
  }

  reset(): void {
    this.attempted.set(false);
    this.form.markAsUntouched();
  }

  private describe(path: string, control: AbstractControl): string {
    const errors = control.errors;
    if (!errors) {
      return '';
    }
    if (errors['required']) {
      return 'Este campo es obligatorio.';
    }
    if (errors['email']) {
      return 'Escribe un correo válido.';
    }
    if (errors['min']) {
      return `El valor mínimo es ${errors['min'].min}.`;
    }
    if (errors['max']) {
      return `El valor máximo es ${errors['max'].max}.`;
    }
    if (errors['pattern']) {
      return this.patternMessages[path.split('.').at(-1) ?? path] ?? 'El formato no es válido.';
    }
    if (errors['dateOrder']) {
      return 'La fecha final debe ser posterior a la inicial.';
    }
    return 'Revisa este valor.';
  }
}
