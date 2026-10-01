import {
  afterNextRender,
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  inject,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { applyThemeFromUrl } from './docs-theme';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<router-outlet />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  constructor() {
    const document = inject(DOCUMENT);
    const appRef = inject(ApplicationRef);
    // Browser only: applies `?theme=` and then marks the page as ready. Seam 2 waits for
    // `data-docs-ready` on <html>; it is never part of the prerendered HTML.
    afterNextRender(() => {
      applyThemeFromUrl(document);
      void appRef.whenStable().then(() => {
        document.documentElement.setAttribute('data-docs-ready', '');
      });
    });
  }
}
