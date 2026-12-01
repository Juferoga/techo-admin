import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BuildingDraft } from '../../core/api/models';
import { submission } from '../../core/state/submission';
import { ActionFeedbackComponent } from '../../shared/action-feedback.component';
import { BuildingFormComponent } from './building-form.component';
import { BuildingsApi } from './buildings.api';

@Component({
  selector: 'app-building-create-page',
  imports: [RouterLink, ActionFeedbackComponent, BuildingFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="breadcrumb"><a routerLink="/edificios">Volver a edificios</a></p>
    <h1>Nuevo edificio</h1>
    <app-action-feedback [action]="creation" />
    <app-building-form [action]="creation" submitLabel="Crear edificio" (saved)="create($event)" />
  `,
})
export class BuildingCreatePage {
  private readonly api = inject(BuildingsApi);
  private readonly router = inject(Router);
  readonly creation = submission();

  create(draft: BuildingDraft): void {
    this.creation.run(this.api.create(draft), (building) => {
      void this.router.navigate(['/edificios', building.id]);
      return 'Edificio creado.';
    });
  }
}
