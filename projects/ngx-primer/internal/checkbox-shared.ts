import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Style loader for the box shared by Checkbox and Radio: Primer React's
 * `Checkbox/shared.module.css`, ported to `checkbox-shared.css` (class `.pr-Checkbox-Input`).
 * Load it with `loadStyles(PrCheckboxSharedStyles)` before the Directive's own styles, so that
 * those come later in the document and win where both have the same specificity.
 *
 * Internal: used by ngx-primer's own Directives only.
 */
@Component({
  // Every loader needs its own selector: Angular derives the component ID, and with it the
  // registered styles, from it. Loaders without one would share their styles. Never rendered.
  selector: 'pr-checkbox-shared-styles',
  template: '',
  styleUrl: './checkbox-shared.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrCheckboxSharedStyles {}
