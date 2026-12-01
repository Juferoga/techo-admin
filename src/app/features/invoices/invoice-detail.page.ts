import { ChangeDetectionStrategy, Component, effect, inject, input, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { InvoiceDetail } from '../../core/api/models';
import { loadable } from '../../core/state/loadable';
import { BadgeComponent } from '../../shared/badge.component';
import { DayPipe, InstantPipe, MoneyPipe } from '../../shared/format.pipes';
import { LabelPipe } from '../../shared/labels';
import { LoadingComponent } from '../../shared/loading.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { UserDirectory } from '../users/user-directory';
import { InvoicesApi } from './invoices.api';

@Component({
  selector: 'app-invoice-detail-page',
  imports: [
    RouterLink,
    BadgeComponent,
    DayPipe,
    InstantPipe,
    MoneyPipe,
    LabelPipe,
    LoadingComponent,
    ProblemAlertComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './invoice-detail.page.html',
})
export class InvoiceDetailPage {
  private readonly api = inject(InvoicesApi);
  readonly directory = inject(UserDirectory);

  readonly id = input.required<string>();
  readonly invoice = loadable<InvoiceDetail>();

  constructor() {
    this.directory.loadNames();
    effect(() => {
      const id = this.id();
      untracked(() => this.invoice.load(this.api.get(id)));
    });
  }
}
