import { ChangeDetectionStrategy, Component, effect, inject, input, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Unit, UnitAttributes, UnitDetail, UnitStatus } from '../../core/api/models';
import { loadable } from '../../core/state/loadable';
import { submission } from '../../core/state/submission';
import { ActionFeedbackComponent } from '../../shared/action-feedback.component';
import { BadgeComponent } from '../../shared/badge.component';
import { DecimalPipe, MoneyPipe } from '../../shared/format.pipes';
import { LabelPipe } from '../../shared/labels';
import { LoadingComponent } from '../../shared/loading.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { UserDirectory } from '../users/user-directory';
import { UnitFormComponent } from './unit-form.component';
import { UnitPhotosComponent } from './unit-photos.component';
import { UnitsApi } from './units.api';

@Component({
  selector: 'app-unit-detail-page',
  imports: [
    RouterLink,
    ActionFeedbackComponent,
    BadgeComponent,
    DecimalPipe,
    MoneyPipe,
    LabelPipe,
    LoadingComponent,
    ProblemAlertComponent,
    UnitFormComponent,
    UnitPhotosComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './unit-detail.page.html',
})
export class UnitDetailPage {
  private readonly api = inject(UnitsApi);
  readonly directory = inject(UserDirectory);

  readonly id = input.required<string>();
  readonly unit = loadable<UnitDetail>();
  readonly update = submission();
  readonly statusChange = submission();

  constructor() {
    this.directory.loadNames();
    effect(() => {
      const id = this.id();
      untracked(() => this.unit.load(this.api.get(id)));
    });
  }

  save(current: UnitDetail, attributes: UnitAttributes): void {
    this.update.run(this.api.update(current.id, attributes, current.version), (updated) => {
      this.merge(updated);
      return 'Cambios guardados.';
    });
  }

  changeStatus(current: UnitDetail, status: UnitStatus): void {
    this.statusChange.run(this.api.setStatus(current.id, status, current.version), (updated) => {
      this.merge(updated);
      return 'Estado actualizado.';
    });
  }

  private merge(updated: Unit): void {
    const current = this.unit.value();
    if (current) {
      this.unit.replace({ ...current, ...updated });
    }
  }
}
