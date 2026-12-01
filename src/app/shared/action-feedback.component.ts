import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Submission } from '../core/state/submission';
import { ProblemAlertComponent } from './problem-alert.component';

@Component({
  selector: 'app-action-feedback',
  imports: [ProblemAlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="notice" role="status">{{ action().notice() }}</p>
    <app-problem-alert
      [problem]="action().problem()"
      [retryLabel]="action().problem()?.status === 409 && canReload() ? 'Recargar datos' : ''"
      (retry)="reload()"
    />
  `,
})
export class ActionFeedbackComponent {
  readonly action = input.required<Submission>();
  readonly canReload = input(false);
  readonly reloadRequested = output<void>();

  reload(): void {
    this.action().clear();
    this.reloadRequested.emit();
  }
}
