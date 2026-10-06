import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Style loader for the look shared by every text field (TextInput, Textarea, Select): Primer
 * React's `TextInputWrapper.module.css`, ported to `text-input-wrapper.css`. Load it with
 * `loadStyles(PrTextInputWrapperStyles)`.
 *
 * Internal: used by ngx-primer's own Directives only.
 */
@Component({
  // Every loader needs its own selector: Angular derives the component ID, and with it the
  // registered styles, from it. Loaders without one would share their styles. Never rendered.
  selector: 'pr-text-input-wrapper-styles',
  template: '',
  styleUrl: './text-input-wrapper.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrTextInputWrapperStyles {}
