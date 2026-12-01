import { ChangeDetectionStrategy, Component, effect, inject, input, untracked } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Campus, Page, Unit, UnitStatus, UnitType } from '../../core/api/models';
import { PAGE_SIZE } from '../../core/api/query';
import { loadable } from '../../core/state/loadable';
import { LabelPipe, optionsOf } from '../../shared/labels';
import { LoadingComponent } from '../../shared/loading.component';
import { PagerComponent } from '../../shared/pager.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { UnitTableComponent } from './unit-table.component';
import { UnitsApi } from './units.api';

@Component({
  selector: 'app-unit-list-page',
  imports: [ReactiveFormsModule, LabelPipe, LoadingComponent, PagerComponent, ProblemAlertComponent, UnitTableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './unit-list.page.html',
})
export class UnitListPage {
  private readonly api = inject(UnitsApi);

  readonly initialStatus = input<string>(undefined, { alias: 'estado' });
  readonly units = loadable<Page<Unit>>();
  readonly statuses: UnitStatus[] = optionsOf('unitStatus');
  readonly types: UnitType[] = optionsOf('unitType');
  readonly campuses: Campus[] = optionsOf('campus');
  readonly filters = inject(NonNullableFormBuilder).group({ status: '', type: '', campus: '' });

  constructor() {
    effect(() => {
      const status = this.initialStatus() ?? '';
      untracked(() => {
        this.filters.controls.status.setValue(status);
        this.search(0);
      });
    });
  }

  search(page: number): void {
    this.units.load(this.api.list({ ...this.filters.getRawValue(), page, size: PAGE_SIZE }));
  }
}
