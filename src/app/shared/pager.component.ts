import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pager',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="pager" aria-label="Paginación">
      <button
        type="button"
        class="button button-secondary"
        [disabled]="page() === 0"
        (click)="pageChange.emit(page() - 1)"
      >
        Anterior
      </button>
      <p>Página {{ page() + 1 }} de {{ pages() }}. Resultados: {{ total() }}</p>
      <button
        type="button"
        class="button button-secondary"
        [disabled]="page() + 1 >= pages()"
        (click)="pageChange.emit(page() + 1)"
      >
        Siguiente
      </button>
    </nav>
  `,
})
export class PagerComponent {
  readonly page = input.required<number>();
  readonly size = input.required<number>();
  readonly total = input.required<number>();
  readonly pageChange = output<number>();
  readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / Math.max(1, this.size()))));
}
