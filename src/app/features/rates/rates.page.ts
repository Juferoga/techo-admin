import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IpcRate, LateFeeRate } from '../../core/api/models';
import { FocusFirstInvalid } from '../../core/forms/focus-first-invalid';
import { FormFeedback } from '../../core/forms/form-feedback';
import { twoDecimals, wholeNumber } from '../../core/forms/validators';
import { loadable } from '../../core/state/loadable';
import { submission } from '../../core/state/submission';
import { ActionFeedbackComponent } from '../../shared/action-feedback.component';
import { percentToRate, rateToPercent } from '../../shared/format';
import { DayPipe, DecimalPipe } from '../../shared/format.pipes';
import { LoadingComponent } from '../../shared/loading.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { RatesApi } from './rates.api';

@Component({
  selector: 'app-rates-page',
  imports: [
    ReactiveFormsModule,
    FocusFirstInvalid,
    ActionFeedbackComponent,
    DayPipe,
    DecimalPipe,
    LoadingComponent,
    ProblemAlertComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './rates.page.html',
})
export class RatesPage {
  private readonly api = inject(RatesApi);
  private readonly builder = inject(NonNullableFormBuilder);

  readonly ipcRates = loadable<IpcRate[]>();
  readonly lateFeeRates = loadable<LateFeeRate[]>();
  readonly ipcSaving = submission();
  readonly lateFeeSaving = submission();
  readonly toPercent = rateToPercent;

  readonly ipcForm = this.builder.group({
    year: new FormControl<number | null>(null, [Validators.required, Validators.min(2000), Validators.max(2100), wholeNumber]),
    percentage: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(100), twoDecimals]),
  });
  readonly ipcFeedback = new FormFeedback(this.ipcForm, this.ipcSaving, {
    year: 'Escribe un año de cuatro cifras.',
    percentage: 'Usa máximo dos decimales.',
  });

  readonly lateFeeForm = this.builder.group({
    validFrom: ['', Validators.required],
    monthlyRate: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(100), twoDecimals]),
  });
  readonly lateFeeFeedback = new FormFeedback(this.lateFeeForm, this.lateFeeSaving, {
    monthlyRate: 'Usa máximo dos decimales.',
  });

  constructor() {
    this.ipcRates.load(this.api.ipcRates());
    this.lateFeeRates.load(this.api.lateFeeRates());
  }

  saveIpc(): void {
    if (this.ipcFeedback.accept()) {
      const { year, percentage } = this.ipcForm.getRawValue();
      this.ipcSaving.run(this.api.saveIpcRate(year as number, percentage as number), (rate) => {
        this.ipcForm.reset();
        this.ipcFeedback.reset();
        this.ipcRates.refresh();
        return `Tasa de IPC de ${rate.year} guardada.`;
      });
    }
  }

  saveLateFee(): void {
    if (this.lateFeeFeedback.accept()) {
      const { validFrom, monthlyRate } = this.lateFeeForm.getRawValue();
      this.lateFeeSaving.run(this.api.saveLateFeeRate(validFrom, percentToRate(monthlyRate as number)), () => {
        this.lateFeeForm.reset();
        this.lateFeeFeedback.reset();
        this.lateFeeRates.refresh();
        return 'Tasa de mora guardada.';
      });
    }
  }
}
