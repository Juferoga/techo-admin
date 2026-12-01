import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, pairwise } from 'rxjs';
import { SessionStore } from './core/session/session.store';
import { LoadingComponent } from './shared/loading.component';
import { ProblemAlertComponent } from './shared/problem-alert.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LoadingComponent, ProblemAlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html',
})
export class AppComponent {
  readonly session = inject(SessionStore).session;
  readonly menuOpen = signal(false);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  readonly sections = [
    { path: '/tablero', name: 'Tablero' },
    { path: '/usuarios', name: 'Usuarios' },
    { path: '/edificios', name: 'Edificios' },
    { path: '/unidades', name: 'Unidades' },
    { path: '/contratos', name: 'Contratos' },
    { path: '/tasas', name: 'Tasas' },
    { path: '/cuentas', name: 'Cuentas' },
    { path: '/mantenimiento', name: 'Mantenimiento' },
  ];

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        map((event) => event.urlAfterRedirects.split('?')[0]),
        pairwise(),
        filter(([previous, next]) => previous !== next),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.menuOpen.set(false);
        this.focusContent();
      });
  }

  skipToContent(event: Event): void {
    event.preventDefault();
    this.focusContent();
  }

  private focusContent(): void {
    this.content().nativeElement.focus();
  }
}
