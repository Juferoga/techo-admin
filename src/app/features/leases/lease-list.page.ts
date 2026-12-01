import { ChangeDetectionStrategy, Component, effect, inject, input, untracked } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Lease, LeaseStatus, Page, User } from '../../core/api/models';
import { PAGE_SIZE } from '../../core/api/query';
import { loadable } from '../../core/state/loadable';
import { BadgeComponent } from '../../shared/badge.component';
import { DayPipe, MoneyPipe } from '../../shared/format.pipes';
import { LabelPipe, optionsOf } from '../../shared/labels';
import { LoadingComponent } from '../../shared/loading.component';
import { PagerComponent } from '../../shared/pager.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { UserDirectory } from '../users/user-directory';
import { LeasesApi } from './leases.api';

@Component({
  selector: 'app-lease-list-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    BadgeComponent,
    DayPipe,
    MoneyPipe,
    LabelPipe,
    LoadingComponent,
    PagerComponent,
    ProblemAlertComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lease-list.page.html',
})
export class LeaseListPage {
  private readonly api = inject(LeasesApi);
  readonly directory = inject(UserDirectory);

  readonly initialStatus = input<string>(undefined, { alias: 'estado' });
  readonly unitId = input<string>(undefined, { alias: 'unidad' });
  readonly leases = loadable<Page<Lease>>();
  readonly tenants = loadable<User[]>();
  readonly statuses: LeaseStatus[] = optionsOf('leaseStatus');
  readonly filters = inject(NonNullableFormBuilder).group({ status: '', tenantUserId: '' });

  constructor() {
    this.directory.loadNames();
    this.tenants.load(this.directory.members('inquilinos'));
    effect(() => {
      const status = this.initialStatus() ?? '';
      this.unitId();
      untracked(() => {
        this.filters.controls.status.setValue(status);
        this.search(0);
      });
    });
  }

  search(page: number): void {
    this.leases.load(
      this.api.list({ ...this.filters.getRawValue(), unitId: this.unitId(), page, size: PAGE_SIZE }),
    );
  }
}
