import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Página no encontrada</h1>
    <p class="empty">La dirección que abriste no existe en la consola. <a routerLink="/tablero">Ir al tablero</a></p>
  `,
})
export class NotFoundPage {}
