import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, DOCUMENT, inject, Injectable, PLATFORM_ID } from '@angular/core';
import { PrStyleLoader } from './style-loader';
import { PrVisuallyHiddenStyles } from './visually-hidden/visually-hidden';

/**
 * Time between emptying the region and writing the message. Screen readers announce a live
 * region when its content changes, and some skip a change that happens in the same task as the
 * region's creation or as the previous change (Angular CDK's `LiveAnnouncer` waits as well).
 */
export const PR_LIVE_REGION_DELAY_MS = 100;

/**
 * One visually hidden, polite live region per document (`role="status"`), shared by every
 * Component that announces something, e.g. a Button that starts loading.
 *
 * Primer's guidance: the live region exists before the first message (`prepare()`), and only
 * the message itself is written when something happens. The region is appended to `<body>` in
 * the browser only; on the server, every method does nothing. It is removed when the
 * application is destroyed.
 *
 * Internal: used by ngx-primer's own Components only.
 */
@Injectable({ providedIn: 'root' })
export class PrLiveRegion {
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly styleLoader = inject(PrStyleLoader);
  private element: HTMLElement | undefined;
  private timeout: ReturnType<typeof setTimeout> | undefined;
  /** The message that is written, or waits to be written. */
  private message = '';

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timeout);
      this.element?.remove();
      this.element = undefined;
    });
  }

  /** Adds the region to the document now, so it exists before the first message. */
  prepare(): void {
    this.region();
  }

  /** Announces `message` politely: it replaces whatever the region said before. */
  announce(message: string): void {
    const region = this.region();
    if (!region) return;
    clearTimeout(this.timeout);
    this.message = message;
    region.textContent = '';
    this.timeout = setTimeout(() => (region.textContent = message), PR_LIVE_REGION_DELAY_MS);
  }

  /**
   * Empties the region if it still says `message` (or is about to), so a finished state is not
   * left behind for screen reader users who browse to the end of the page. Another Component's
   * newer message stays.
   */
  clear(message: string): void {
    if (!this.element || this.message !== message) return;
    clearTimeout(this.timeout);
    this.message = '';
    this.element.textContent = '';
  }

  private region(): HTMLElement | undefined {
    if (!this.browser) return undefined;
    if (!this.element) {
      this.styleLoader.load(PrVisuallyHiddenStyles);
      const element = this.document.createElement('div');
      element.className = 'pr-VisuallyHidden';
      element.setAttribute('data-component', 'LiveRegion');
      element.setAttribute('role', 'status');
      element.setAttribute('aria-live', 'polite');
      element.setAttribute('aria-atomic', 'true');
      this.document.body.appendChild(element);
      this.element = element;
    }
    return this.element;
  }
}
