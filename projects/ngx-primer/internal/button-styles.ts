import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Style loader for Primer React's `ButtonBase.module.css`, ported to `button.css`. Button and
 * IconButton share it, as in Primer React. Load it with `loadStyles(PrButtonStyles)`;
 * `PrButtonBase` does that already.
 *
 * Internal: used by ngx-primer's own Components only.
 */
@Component({
  // Every loader needs its own selector (see PrStyleLoader). Never rendered.
  selector: 'pr-button-styles',
  template: '',
  styleUrl: './button.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrButtonStyles {}
