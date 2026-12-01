import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { BROWSER_WINDOW } from '../browser/browser-window';
import { DownloadLink } from '../api/models';

@Injectable({ providedIn: 'root' })
export class LinkOpener {
  private readonly browser = inject(BROWSER_WINDOW);

  openWhenReady(link: Observable<DownloadLink>): Observable<DownloadLink> {
    const tab = this.browser.open('', '_blank');
    if (tab) {
      tab.opener = null;
    }
    return link.pipe(
      tap({
        next: ({ url }) => (tab ? tab.location.replace(url) : this.browser.location.assign(url)),
        error: () => tab?.close(),
      }),
    );
  }
}
