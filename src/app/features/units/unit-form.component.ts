import { ChangeDetectionStrategy, Component, OnInit, inject, input, output } from '@angular/core';
import { FormControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UnitAttributes, UnitType } from '../../core/api/models';
import { FocusFirstInvalid } from '../../core/forms/focus-first-invalid';
import { FormFeedback } from '../../core/forms/form-feedback';
import { notBlank, twoDecimals, wholeNumber } from '../../core/forms/validators';
import { Submission } from '../../core/state/submission';
import { LabelPipe, optionsOf } from '../../shared/labels';

@Component({
  selector: 'app-unit-form',
  imports: [ReactiveFormsModule, FocusFirstInvalid, LabelPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './unit-form.component.html',
})
export class UnitFormComponent implements OnInit {
  readonly unit = input<UnitAttributes>();
  readonly action = input.required<Submission>();
  readonly submitLabel = input.required<string>();
  readonly saved = output<UnitAttributes>();

  readonly types: UnitType[] = optionsOf('unitType');
  readonly form = inject(NonNullableFormBuilder).group({
    code: ['', [Validators.required, notBlank]],
    type: ['' as UnitType | '', Validators.required],
    areaM2: new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.max(9999.99), twoDecimals]),
    bedrooms: new FormControl<number | null>(null, [Validators.required, Validators.min(0), wholeNumber]),
    baseRent: new FormControl<number | null>(null, [Validators.required, Validators.min(1), wholeNumber]),
  });
  feedback!: FormFeedback;

  ngOnInit(): void {
    this.feedback = new FormFeedback(this.form, this.action(), {
      areaM2: 'Usa máximo dos decimales.',
      bedrooms: 'Escribe un número entero.',
      baseRent: 'Escribe el valor en pesos, sin decimales.',
    });
    const unit = this.unit();
    if (unit) {
      const { code, type, areaM2, bedrooms, baseRent } = unit;
      this.form.setValue({ code, type, areaM2, bedrooms, baseRent });
    }
  }

  save(): void {
    if (this.feedback.accept()) {
      this.saved.emit(this.form.getRawValue() as UnitAttributes);
    }
  }
}
