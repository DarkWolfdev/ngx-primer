import {
  afterNextRender,
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  inject,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DocsTheme } from './docs-theme';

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
    const docsTheme = inject(DocsTheme);
    // Browser only: applies `?theme=` or the saved Theme choice, waits for its stylesheets, and
    // then marks the page as ready. Seam 2 waits for `data-docs-ready` on <html>; it is never
    // part of the prerendered HTML.
    afterNextRender(() => {
      void docsTheme
        .restore()
        .then(() => appRef.whenStable())
        .then(() => document.documentElement.setAttribute('data-docs-ready', ''));
    });
  }
}
