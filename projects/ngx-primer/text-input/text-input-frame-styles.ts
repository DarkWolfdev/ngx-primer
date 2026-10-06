import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Style loader for the parts of a `<pr-text-input>` Frame: the unstyled input inside it and the
 * Trailing Action (Primer React's `UnstyledTextInput.module.css` and
 * `TextInputInnerAction.module.css`, ported to `text-input-frame.css`).
 *
 * Internal to this entry point: `PrTextInputFrame` loads it after Button's styles.
 */
@Component({
  // Every loader needs its own selector (NG0912), see `PrStyleLoader`. Never rendered.
  selector: 'pr-text-input-frame-styles',
  template: '',
  styleUrl: './text-input-frame.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrTextInputFrameStyles {}
