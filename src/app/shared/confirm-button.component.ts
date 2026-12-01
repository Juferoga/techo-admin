import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-confirm-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (asking()) {
      <span class="confirm" role="group" [attr.aria-label]="question()">
        <span>{{ question() }}</span>
        <button type="button" class="button" [disabled]="disabled()" (click)="accept()">
          Sí, confirmar
        </button>
        <button type="button" class="button button-secondary" (click)="ask(false)">Cancelar</button>
      </span>
    } @else {
      <button
        type="button"
        class="button button-trigger"
        [class.button-secondary]="secondary()"
        [disabled]="disabled()"
        [attr.aria-label]="accessibleLabel() || null"
        (click)="request()"
      >
        {{ label() }}
      </button>
    }
  `,
})
export class ConfirmButtonComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  readonly label = input.required<string>();
  readonly question = input.required<string>();
  readonly accessibleLabel = input('');
  readonly secondary = input(false);
  readonly disabled = input(false);
  readonly canAsk = input<() => boolean>(() => true);
  readonly confirmed = output<void>();
  readonly asking = signal(false);

  request(): void {
    if (this.canAsk()()) {
      this.ask(true);
    }
  }

  ask(asking: boolean): void {
    this.asking.set(asking);
    afterNextRender(() => this.host.nativeElement.querySelector('button')?.focus(), {
      injector: this.injector,
    });
  }

  accept(): void {
    this.confirmed.emit();
    this.ask(false);
  }
}
