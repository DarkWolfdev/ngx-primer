import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Style loader for the Validation Message shared by the Form Control and the CheckboxGroup and
 * RadioGroup: Primer React's `InputValidation.module.css` and
 * `ValidationAnimationContainer.module.css`, ported to `input-validation.css`. Load it with
 * `loadStyles(PrInputValidationStyles)`.
 *
 * Internal: used by ngx-primer's own Components only.
 */
@Component({
  // Every loader needs its own selector: Angular derives the component ID, and with it the
  // registered styles, from it. Loaders without one would share their styles. Never rendered.
  selector: 'pr-input-validation-styles',
  template: '',
  styleUrl: './input-validation.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrInputValidationStyles {}
