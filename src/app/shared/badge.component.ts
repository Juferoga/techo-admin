import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LabelSet, labelOf } from './labels';

const TONES: Record<string, string> = {
  AVAILABLE: 'green',
  PAID: 'green',
  CLOSED: 'green',
  ACTIVE: 'green',
  LEASED: 'blue',
  ASSIGNED: 'blue',
  IN_PROGRESS: 'purple',
  PARTIAL: 'purple',
  UNDER_REPAIR: 'yellow',
  DRAFT: 'yellow',
  PENDING: 'yellow',
  OPEN: 'yellow',
  OVERDUE: 'red',
  HIGH: 'red',
};

@Component({
  selector: 'app-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge" [attr.data-tone]="tone()">{{ text() }}</span>`,
})
export class BadgeComponent {
  readonly value = input.required<string>();
  readonly set = input.required<LabelSet>();
  readonly tone = computed(() => TONES[this.value()] ?? 'neutral');
  readonly text = computed(() => labelOf(this.set(), this.value()));
}
