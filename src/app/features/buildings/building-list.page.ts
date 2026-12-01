import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Building, Campus, Page } from '../../core/api/models';
import { PAGE_SIZE } from '../../core/api/query';
import { loadable } from '../../core/state/loadable';
import { LabelPipe, optionsOf } from '../../shared/labels';
import { LoadingComponent } from '../../shared/loading.component';
import { PagerComponent } from '../../shared/pager.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { UserDirectory } from '../users/user-directory';
import { BuildingsApi } from './buildings.api';

@Component({
  selector: 'app-building-list-page',
  imports: [RouterLink, LabelPipe, LoadingComponent, PagerComponent, ProblemAlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './building-list.page.html',
})
export class BuildingListPage {
  private readonly api = inject(BuildingsApi);
  readonly directory = inject(UserDirectory);
  readonly buildings = loadable<Page<Building>>();
  readonly campuses: Campus[] = optionsOf('campus');
  private readonly campus = signal('');

  constructor() {
    this.directory.loadNames();
    this.search(0);
  }

  filter(campus: string): void {
    this.campus.set(campus);
    this.search(0);
  }

  search(page: number): void {
    this.buildings.load(this.api.list({ campus: this.campus(), page, size: PAGE_SIZE }));
  }
}
