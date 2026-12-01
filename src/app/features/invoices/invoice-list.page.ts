import { ChangeDetectionStrategy, Component, effect, inject, input, untracked } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Invoice, InvoiceStatus, Page, User } from '../../core/api/models';
import { PAGE_SIZE } from '../../core/api/query';
import { FocusFirstInvalid } from '../../core/forms/focus-first-invalid';
import { FormFeedback } from '../../core/forms/form-feedback';
import { loadable } from '../../core/state/loadable';
import { submission } from '../../core/state/submission';
import { ActionFeedbackComponent } from '../../shared/action-feedback.component';
import { BadgeComponent } from '../../shared/badge.component';
import { currentPeriod } from '../../shared/format';
import { DayPipe, MoneyPipe } from '../../shared/format.pipes';
import { LabelPipe, optionsOf } from '../../shared/labels';
import { LoadingComponent } from '../../shared/loading.component';
import { PagerComponent } from '../../shared/pager.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { UserDirectory } from '../users/user-directory';
import { InvoicesApi } from './invoices.api';

const PERIOD = /^\d{4}-(0[1-9]|1[0-2])$/;

@Component({
  selector: 'app-invoice-list-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    FocusFirstInvalid,
    ActionFeedbackComponent,
    BadgeComponent,
    DayPipe,
    MoneyPipe,
    LabelPipe,
    LoadingComponent,
    PagerComponent,
    ProblemAlertComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './invoice-list.page.html',
})
export class InvoiceListPage {
  private readonly api = inject(InvoicesApi);
  private readonly builder = inject(NonNullableFormBuilder);
  readonly directory = inject(UserDirectory);

  readonly initialStatus = input<string>(undefined, { alias: 'estado' });
  readonly leaseId = input<string>(undefined, { alias: 'contrato' });
  readonly invoices = loadable<Page<Invoice>>();
  readonly tenants = loadable<User[]>();
  readonly statuses: InvoiceStatus[] = optionsOf('invoiceStatus');
  readonly filters = this.builder.group({ status: '', period: '', tenantUserId: '' });

  readonly generation = submission();
  readonly generationForm = this.builder.group({
    period: [currentPeriod(), [Validators.required, Validators.pattern(PERIOD)]],
  });
  readonly generationFeedback = new FormFeedback(this.generationForm, this.generation, {
    period: 'Escribe el periodo como AAAA-MM.',
  });

  readonly evaluation = submission();
  readonly evaluationForm = this.builder.group({ asOf: '' });
  readonly evaluationFeedback = new FormFeedback(this.evaluationForm, this.evaluation);

  constructor() {
    this.directory.loadNames();
    this.tenants.load(this.directory.members('inquilinos'));
    effect(() => {
      const status = this.initialStatus() ?? '';
      this.leaseId();
      untracked(() => {
        this.filters.controls.status.setValue(status);
        this.search(0);
      });
    });
  }

  search(page: number): void {
    const { status, period, tenantUserId } = this.filters.getRawValue();
    this.invoices.load(
      this.api.list({
        status,
        period: PERIOD.test(period) ? period : '',
        tenantUserId,
        leaseId: this.leaseId(),
        page,
        size: PAGE_SIZE,
      }),
    );
  }

  generate(): void {
    if (this.generationFeedback.accept()) {
      const { period } = this.generationForm.getRawValue();
      this.generation.run(this.api.generate(period), ({ created, skipped }) => {
        this.invoices.refresh();
        return `Periodo ${period}: cuentas creadas ${created}, omitidas ${skipped}.`;
      });
    }
  }

  evaluate(): void {
    const { asOf } = this.evaluationForm.getRawValue();
    this.evaluation.run(this.api.evaluateOverdue(asOf), ({ evaluated, overdue }) => {
      this.invoices.refresh();
      return `Cuentas evaluadas: ${evaluated}. En mora: ${overdue}.`;
    });
  }
}
