import { BrowserTab, BrowserWindow } from '../../src/app/core/browser/browser-window';

export class BrowserDouble implements BrowserWindow {
  readonly location = { reload: jest.fn(), assign: jest.fn() };
  readonly tab: BrowserTab & { location: { replace: jest.Mock }; close: jest.Mock } = {
    opener: this,
    location: { replace: jest.fn() },
    close: jest.fn(),
  };
  popupsBlocked = false;
  readonly open = jest.fn((): BrowserTab | null => (this.popupsBlocked ? null : this.tab));
}
