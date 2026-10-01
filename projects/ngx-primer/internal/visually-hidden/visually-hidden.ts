import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Style loader for `.pr-VisuallyHidden`, Primer React's `VisuallyHidden.module.css` ported to
 * `visually-hidden.css`: text that only screen readers read. Every Component that renders such
 * text loads it with `loadStyles(PrVisuallyHiddenStyles)` and puts the class on the element.
 *
 * Internal: used by ngx-primer's own Components only.
 */
@Component({
  // Every loader needs its own selector (see PrStyleLoader). Never rendered.
  selector: 'pr-visually-hidden-styles',
  template: '',
  styleUrl: './visually-hidden.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrVisuallyHiddenStyles {}
