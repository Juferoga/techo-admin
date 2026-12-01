import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, untracked, viewChild } from '@angular/core';
import { FormControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IpcRate, LeaseDetail } from '../../core/api/models';
import { FocusFirstInvalid } from '../../core/forms/focus-first-invalid';
import { FormFeedback } from '../../core/forms/form-feedback';
import { notBlank } from '../../core/forms/validators';
import { loadable } from '../../core/state/loadable';
import { submission } from '../../core/state/submission';
import { ActionFeedbackComponent } from '../../shared/action-feedback.component';
import { BadgeComponent } from '../../shared/badge.component';
import { ConfirmButtonComponent } from '../../shared/confirm-button.component';
import { formatMoney } from '../../shared/format';
import { DayPipe, DecimalPipe, MoneyPipe } from '../../shared/format.pipes';
import { LoadingComponent } from '../../shared/loading.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { RatesApi } from '../rates/rates.api';
import { UserDirectory } from '../users/user-directory';
import { LeaseDocumentsComponent } from './lease-documents.component';
import { LeasesApi } from './leases.api';

@Component({
  selector: 'app-lease-detail-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    FocusFirstInvalid,
    ActionFeedbackComponent,
    BadgeComponent,
    ConfirmButtonComponent,
    DayPipe,
    DecimalPipe,
    MoneyPipe,
    LoadingComponent,
    ProblemAlertComponent,
    LeaseDocumentsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lease-detail.page.html',
})
export class LeaseDetailPage {
  private readonly api = inject(LeasesApi);
  private readonly ratesApi = inject(RatesApi);
  private readonly builder = inject(NonNullableFormBuilder);
  readonly directory = inject(UserDirectory);

  readonly id = input.required<string>();
  readonly lease = loadable<LeaseDetail>();
  readonly ipcRates = loadable<IpcRate[]>();
  readonly lifecycle = submission();
  readonly increase = submission();

  readonly increaseForm = this.builder.group({
    ipcYear: new FormControl<number | null>(null, Validators.required),
    effectiveDate: ['', Validators.required],
  });
  readonly increaseFeedback = new FormFeedback(this.increaseForm, this.increase);
  readonly terminationForm = this.builder.group({ reason: ['', [Validators.required, notBlank]] });
  readonly terminationFeedback = new FormFeedback(this.terminationForm, this.lifecycle);
  private readonly reasonField = viewChild<ElementRef<HTMLTextAreaElement>>('reasonField');

  readonly reasonIsValid = (): boolean => {
    const valid = this.terminationFeedback.accept();
    if (!valid) {
      this.reasonField()?.nativeElement.focus();
    }
    return valid;
  };

  constructor() {
    this.directory.loadNames();
    this.ipcRates.load(this.ratesApi.ipcRates());
    effect(() => {
      const id = this.id();
      untracked(() => this.lease.load(this.api.get(id)));
    });
  }

  activate(): void {
    this.lifecycle.run(this.api.activate(this.id()), (lease) => {
      this.lease.replace(lease);
      return 'Contrato activado. La unidad quedó arrendada.';
    });
  }

  terminate(): void {
    if (this.reasonIsValid()) {
      const { reason } = this.terminationForm.getRawValue();
      this.lifecycle.run(this.api.terminate(this.id(), reason.trim()), (lease) => {
        this.lease.replace(lease);
        return 'Contrato terminado. La unidad quedó libre.';
      });
    }
  }

  applyIncrease(): void {
    if (this.increaseFeedback.accept()) {
      const { ipcYear, effectiveDate } = this.increaseForm.getRawValue();
      this.increase.run(this.api.increaseRent(this.id(), ipcYear as number, effectiveDate), (change) => {
        this.increaseForm.reset();
        this.increaseFeedback.reset();
        this.lease.refresh();
        return `Incremento aplicado: el canon pasa de ${formatMoney(change.previousAmount)} a ${formatMoney(change.newAmount)}.`;
      });
    }
  }
}
