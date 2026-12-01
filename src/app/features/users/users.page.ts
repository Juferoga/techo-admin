import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Page, User, UserGroup } from '../../core/api/models';
import { PAGE_SIZE } from '../../core/api/query';
import { loadable } from '../../core/state/loadable';
import { LabelPipe, optionsOf } from '../../shared/labels';
import { LoadingComponent } from '../../shared/loading.component';
import { PagerComponent } from '../../shared/pager.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { UsersApi } from './users.api';

@Component({
  selector: 'app-users-page',
  imports: [LabelPipe, LoadingComponent, PagerComponent, ProblemAlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './users.page.html',
})
export class UsersPage {
  private readonly api = inject(UsersApi);
  readonly users = loadable<Page<User>>();
  readonly groups: UserGroup[] = optionsOf('userGroup');
  private readonly group = signal('');

  constructor() {
    this.search(0);
  }

  filter(group: string): void {
    this.group.set(group);
    this.search(0);
  }

  search(page: number): void {
    this.users.load(this.api.list({ group: this.group(), page, size: PAGE_SIZE }));
  }
}
