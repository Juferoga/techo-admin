import { InjectionToken } from '@angular/core';

export interface BrowserTab {
  opener: unknown;
  location: { replace(url: string): void };
  close(): void;
}

export interface BrowserWindow {
  location: { reload(): void; assign(url: string): void };
  open(url: string, target: string): BrowserTab | null;
}

export const BROWSER_WINDOW = new InjectionToken<BrowserWindow>('browser-window', {
  providedIn: 'root',
  factory: () => window as unknown as BrowserWindow,
});
