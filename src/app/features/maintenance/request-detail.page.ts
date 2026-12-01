import { ChangeDetectionStrategy, Component, effect, inject, input, untracked } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { tap } from 'rxjs';
import { MaintenanceRequestDetail, RequestStatus, User } from '../../core/api/models';
import { FocusFirstInvalid } from '../../core/forms/focus-first-invalid';
import { FormFeedback } from '../../core/forms/form-feedback';
import { loadable } from '../../core/state/loadable';
import { submission } from '../../core/state/submission';
import { ActionFeedbackComponent } from '../../shared/action-feedback.component';
import { BadgeComponent } from '../../shared/badge.component';
import { InstantPipe } from '../../shared/format.pipes';
import { LabelPipe } from '../../shared/labels';
import { LoadingComponent } from '../../shared/loading.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { UserDirectory } from '../users/user-directory';
import { MaintenanceApi } from './maintenance.api';

const ASSIGNABLE: RequestStatus[] = ['OPEN', 'ASSIGNED'];

@Component({
  selector: 'app-request-detail-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    FocusFirstInvalid,
    ActionFeedbackComponent,
    BadgeComponent,
    InstantPipe,
    LabelPipe,
    LoadingComponent,
    ProblemAlertComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './request-detail.page.html',
})
export class RequestDetailPage {
  private readonly api = inject(MaintenanceApi);
  readonly directory = inject(UserDirectory);

  readonly id = input.required<string>();
  readonly request = loadable<MaintenanceRequestDetail>();
  readonly technicians = loadable<User[]>();
  readonly assignment = submission();
  readonly form = inject(NonNullableFormBuilder).group({ technicianUserId: ['', Validators.required] });
  readonly feedback = new FormFeedback(this.form, this.assignment);

  constructor() {
    this.directory.loadNames();
    this.technicians.load(this.directory.members('tecnicos'));
    effect(() => {
      const id = this.id();
      untracked(() =>
        this.request.load(
          this.api.get(id).pipe(tap((request) => this.select(request.technicianUserId))),
        ),
      );
    });
  }

  assignable(status: RequestStatus): boolean {
    return ASSIGNABLE.includes(status);
  }

  assign(): void {
    if (this.feedback.accept()) {
      const { technicianUserId } = this.form.getRawValue();
      this.assignment.run(this.api.assign(this.id(), technicianUserId), (request) => {
        this.request.replace(request);
        return `Técnico asignado: ${this.directory.nameOf(technicianUserId)}.`;
      });
    }
  }

  private select(technicianUserId: string | null | undefined): void {
    this.form.controls.technicianUserId.setValue(technicianUserId ?? '');
  }
}
