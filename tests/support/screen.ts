import { HttpBackend } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AppComponent } from '../../src/app/app.component';
import { appConfig } from '../../src/app/app.config';
import { BROWSER_WINDOW } from '../../src/app/core/browser/browser-window';
import { AdminApiDouble } from '../doubles/admin-api.double';
import { BrowserDouble } from '../doubles/browser.double';

const normalize = (value: string | null | undefined): string => (value ?? '').replace(/\s+/g, ' ').trim();

export class Screen {
  private constructor(
    private readonly fixture: ComponentFixture<AppComponent>,
    readonly api: AdminApiDouble,
    readonly browser: BrowserDouble,
  ) {}

  static async open(url: string, api = new AdminApiDouble()): Promise<Screen> {
    const browser = new BrowserDouble();
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: HttpBackend, useValue: api },
        { provide: BROWSER_WINDOW, useValue: browser },
      ],
    });
    const screen = new Screen(TestBed.createComponent(AppComponent), api, browser);
    await screen.visit(url);
    return screen;
  }

  get element(): HTMLElement {
    return this.fixture.nativeElement;
  }

  get url(): string {
    return TestBed.inject(Router).url;
  }

  async visit(url: string): Promise<void> {
    await TestBed.inject(Router).navigateByUrl(url);
    await this.settle();
  }

  async settle(): Promise<void> {
    for (let turn = 0; turn < 3; turn += 1) {
      await new Promise((resolve) => setTimeout(resolve));
      if (!this.api.isHolding) {
        await this.fixture.whenStable();
      }
    }
    this.fixture.detectChanges();
  }

  text(selector?: string): string {
    return normalize(selector ? this.element.querySelector(selector)?.textContent : this.element.textContent);
  }

  heading(): string {
    return this.text('h1');
  }

  alerts(): string {
    return this.all('[role="alert"]').map((alert) => normalize(alert.textContent)).join(' | ');
  }

  notices(): string {
    return this.all('.notice').map((notice) => normalize(notice.textContent)).join('');
  }

  rows(caption: string): string[][] {
    const table = this.all('table').find(
      (candidate) => normalize(candidate.querySelector('caption')?.textContent) === caption,
    );
    if (!table) {
      throw new Error(`No hay una tabla "${caption}"`);
    }
    return Array.from(table.querySelectorAll('tbody tr'), (row) =>
      Array.from(row.children, (cell) => normalize(cell.textContent)),
    );
  }

  field<T extends HTMLElement = HTMLInputElement>(label: string, scope = 'app-root'): T {
    const container = scope === 'app-root' ? this.element : this.element.querySelector(scope);
    const found = Array.from(container?.querySelectorAll('label') ?? []).find(
      (candidate) => normalize(candidate.textContent) === label,
    );
    const control = found ? this.element.querySelector<T>(`[id="${found.htmlFor}"]`) : null;
    if (!control) {
      throw new Error(`No hay un campo "${label}"`);
    }
    return control;
  }

  options(label: string): string[] {
    return Array.from(this.field<HTMLSelectElement>(label).options, (option) => normalize(option.textContent));
  }

  errorOf(label: string, scope?: string): string {
    const describedBy = this.field(label, scope).getAttribute('aria-describedby');
    return this.text(`[id="${describedBy}"]`);
  }

  async fill(label: string, value: string, scope?: string): Promise<void> {
    const control = this.field(label, scope);
    control.value = value;
    control.dispatchEvent(new Event('input', { bubbles: true }));
    control.dispatchEvent(new Event('change', { bubbles: true }));
    control.dispatchEvent(new Event('blur'));
    await this.settle();
  }

  async choose(label: string, optionText: string): Promise<void> {
    const select = this.field<HTMLSelectElement>(label);
    const option = Array.from(select.options).find((candidate) =>
      normalize(candidate.textContent).startsWith(optionText),
    );
    if (!option) {
      throw new Error(`"${label}" no ofrece "${optionText}"`);
    }
    option.selected = true;
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await this.settle();
  }

  async attach(label: string, file: File): Promise<void> {
    const control = this.field(label);
    Object.defineProperty(control, 'files', { value: [file], configurable: true });
    control.dispatchEvent(new Event('change', { bubbles: true }));
    await this.settle();
  }

  has(name: string): boolean {
    return this.matching(name).length > 0;
  }

  control(name: string): HTMLElement {
    const [found] = this.matching(name);
    if (!found) {
      throw new Error(`No hay un botón o enlace "${name}"`);
    }
    return found;
  }

  async press(name: string): Promise<void> {
    this.control(name).click();
    await this.settle();
  }

  async confirm(name: string): Promise<void> {
    await this.press(name);
    await this.press('Sí, confirmar');
  }

  all<T extends HTMLElement = HTMLElement>(selector: string): T[] {
    return Array.from(this.element.querySelectorAll<T>(selector));
  }

  private matching(name: string): HTMLElement[] {
    return this.all('button, a').filter(
      (candidate) => (candidate.getAttribute('aria-label') ?? normalize(candidate.textContent)) === name,
    );
  }
}
