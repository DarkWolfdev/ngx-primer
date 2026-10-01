import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  input,
  type Signal,
  ViewEncapsulation,
} from '@angular/core';
import { AlertFillIcon, CheckCircleFillIcon } from 'ngx-primer/octicons';
import type { PrValidationStatus } from './field';
import { loadStyles } from './style-loader';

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

/**
 * The base of every Validation Message (Form Control, CheckboxGroup, RadioGroup), as Primer
 * React's internal `InputValidation`: the `variant` input, the host's class and
 * `data-validation-status`, the Octicon for the variant, and the styles.
 *
 * A subclass adds its selector, `data-component`, and `messageId` (the id of the message text,
 * which its Form Control or group puts into `aria-describedby`), and renders (Angular does not
 * inherit templates):
 *
 * ```html
 * <span aria-hidden="true" class="pr-InputValidation-ValidationIcon">
 *   <pr-octicon [icon]="icon()" [size]="12" />
 * </span>
 * <span class="pr-InputValidation-ValidationText" [id]="messageId()"><ng-content /></span>
 * ```
 *
 * Internal: the base class of ngx-primer's Validation Messages only.
 */
@Directive({
  host: {
    class: 'pr-InputValidation',
    '[attr.data-validation-status]': 'variant()',
  },
})
export abstract class PrValidationMessageBase {
  /** Whether the message reports an error or a success. */
  readonly variant = input.required<PrValidationStatus>();

  /** The id of the message text. */
  protected abstract readonly messageId: Signal<string>;

  protected readonly icon = computed(() =>
    this.variant() === 'error' ? AlertFillIcon : CheckCircleFillIcon,
  );

  constructor() {
    loadStyles(PrInputValidationStyles);
  }
}
