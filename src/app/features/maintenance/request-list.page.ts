import { ChangeDetectionStrategy, Component, effect, inject, input, untracked } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MaintenanceRequest, Page, RequestStatus, User } from '../../core/api/models';
import { PAGE_SIZE } from '../../core/api/query';
import { loadable } from '../../core/state/loadable';
import { BadgeComponent } from '../../shared/badge.component';
import { InstantPipe } from '../../shared/format.pipes';
import { LabelPipe, optionsOf } from '../../shared/labels';
import { LoadingComponent } from '../../shared/loading.component';
import { PagerComponent } from '../../shared/pager.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { UserDirectory } from '../users/user-directory';
import { MaintenanceApi } from './maintenance.api';

@Component({
  selector: 'app-request-list-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    BadgeComponent,
    InstantPipe,
    LabelPipe,
    LoadingComponent,
    PagerComponent,
    ProblemAlertComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './request-list.page.html',
})
export class RequestListPage {
  private readonly api = inject(MaintenanceApi);
  readonly directory = inject(UserDirectory);

  readonly initialStatus = input<string>(undefined, { alias: 'estado' });
  readonly requests = loadable<Page<MaintenanceRequest>>();
  readonly technicians = loadable<User[]>();
  readonly statuses: RequestStatus[] = optionsOf('requestStatus');
  readonly filters = inject(NonNullableFormBuilder).group({ status: '', technicianUserId: '' });

  constructor() {
    this.directory.loadNames();
    this.technicians.load(this.directory.members('tecnicos'));
    effect(() => {
      const status = this.initialStatus() ?? '';
      untracked(() => {
        this.filters.controls.status.setValue(status);
        this.search(0);
      });
    });
  }

  search(page: number): void {
    this.requests.load(this.api.list({ ...this.filters.getRawValue(), page, size: PAGE_SIZE }));
  }
}
