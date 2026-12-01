import { ChangeDetectionStrategy, Component, effect, inject, input, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Building, BuildingDraft, Page, Unit } from '../../core/api/models';
import { PAGE_SIZE } from '../../core/api/query';
import { loadable } from '../../core/state/loadable';
import { submission } from '../../core/state/submission';
import { ActionFeedbackComponent } from '../../shared/action-feedback.component';
import { LoadingComponent } from '../../shared/loading.component';
import { PagerComponent } from '../../shared/pager.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { UnitTableComponent } from '../units/unit-table.component';
import { UnitsApi } from '../units/units.api';
import { BuildingFormComponent } from './building-form.component';
import { BuildingsApi } from './buildings.api';

@Component({
  selector: 'app-building-detail-page',
  imports: [
    RouterLink,
    ActionFeedbackComponent,
    BuildingFormComponent,
    LoadingComponent,
    PagerComponent,
    ProblemAlertComponent,
    UnitTableComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './building-detail.page.html',
})
export class BuildingDetailPage {
  private readonly buildingsApi = inject(BuildingsApi);
  private readonly unitsApi = inject(UnitsApi);

  readonly id = input.required<string>();
  readonly building = loadable<Building>();
  readonly units = loadable<Page<Unit>>();
  readonly update = submission();

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => {
        this.building.load(this.buildingsApi.get(id));
        this.searchUnits(0);
      });
    });
  }

  searchUnits(page: number): void {
    this.units.load(this.unitsApi.list({ buildingId: this.id(), page, size: PAGE_SIZE }));
  }

  save(draft: BuildingDraft): void {
    this.update.run(this.buildingsApi.update(this.id(), draft), (building) => {
      this.building.replace(building);
      return 'Cambios guardados.';
    });
  }
}
