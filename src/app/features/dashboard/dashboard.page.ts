import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Dashboard } from '../../core/api/models';
import { API_ROOT } from '../../core/api/query';
import { loadable } from '../../core/state/loadable';
import { MoneyPipe } from '../../shared/format.pipes';
import { LoadingComponent } from '../../shared/loading.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';

@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink, MoneyPipe, LoadingComponent, ProblemAlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.page.html',
})
export class DashboardPage {
  private readonly http = inject(HttpClient);
  readonly dashboard = loadable<Dashboard>();

  constructor() {
    this.dashboard.load(this.http.get<Dashboard>(`${API_ROOT}/dashboard`));
  }
}
