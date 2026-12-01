import { ChangeDetectionStrategy, Component, effect, inject, input, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Building, UnitAttributes } from '../../core/api/models';
import { loadable } from '../../core/state/loadable';
import { submission } from '../../core/state/submission';
import { ActionFeedbackComponent } from '../../shared/action-feedback.component';
import { LoadingComponent } from '../../shared/loading.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { BuildingsApi } from '../buildings/buildings.api';
import { UnitFormComponent } from './unit-form.component';
import { UnitsApi } from './units.api';

@Component({
  selector: 'app-unit-create-page',
  imports: [RouterLink, ActionFeedbackComponent, LoadingComponent, ProblemAlertComponent, UnitFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="breadcrumb"><a [routerLink]="['/edificios', id()]">Volver al edificio</a></p>
    <h1>Nueva unidad</h1>
    @let state = building.state();
    @switch (state.status) {
      @case ('loading') {
        <app-loading label="Cargando el edificio" />
      }
      @case ('error') {
        <app-problem-alert [problem]="state.problem" retryLabel="Reintentar" (retry)="building.reload()" />
      }
      @case ('ready') {
        <p>Edificio: {{ state.value.name }}</p>
        <app-action-feedback [action]="creation" />
        <app-unit-form [action]="creation" submitLabel="Crear unidad" (saved)="create($event)" />
      }
    }
  `,
})
export class UnitCreatePage {
  private readonly buildingsApi = inject(BuildingsApi);
  private readonly unitsApi = inject(UnitsApi);
  private readonly router = inject(Router);

  readonly id = input.required<string>();
  readonly building = loadable<Building>();
  readonly creation = submission();

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => this.building.load(this.buildingsApi.get(id)));
    });
  }

  create(attributes: UnitAttributes): void {
    this.creation.run(this.unitsApi.create(this.id(), attributes), (unit) => {
      void this.router.navigate(['/unidades', unit.id]);
      return 'Unidad creada.';
    });
  }
}
