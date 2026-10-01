import {
  booleanAttribute,
  computed,
  Directive,
  HostAttributeToken,
  inject,
  input,
} from '@angular/core';
import { loadStyles, PrTextInputWrapperStyles } from 'ngx-primer/internal';

/** The size step of a TextInput. Matches `size` on Primer React's `TextInput`. */
export type PrTextInputSize = 'small' | 'medium' | 'large';

/** The validation state of a TextInput. Matches `validationStatus` on Primer React's `TextInput`. */
export type PrTextInputValidationStatus = 'error' | 'success';

/**
 * Turns a native `<input>` into a Primer TextInput.
 *
 * The input stays a native input: `type`, `placeholder`, `required`, `disabled`, `autocomplete`,
 * events, and its label work as usual. Reactive Forms (`formControlName`, `[formControl]`),
 * Template-driven Forms (`ngModel`), and Signal Forms (`[formField]`) bind it directly through
 * Angular's own value accessors; no adapter is needed.
 *
 * Size, `block`, and the validation state are exposed as `data-size`, `data-block`, and
 * `data-validation`, as on Primer React's TextInput. Its styles are added to the document once,
 * on the server as well as in the browser.
 *
 * @example
 * <label for="name">Name</label>
 * <input prTextInput id="name" size="large" [formControl]="name" />
 */
@Directive({
  selector: 'input[prTextInput]',
  host: {
    // Without a frame, the input is its own wrapper: it carries the classes and data attributes
    // of Primer React's TextInputWrapper (`ngx-primer/internal`, text-input-wrapper.css).
    class: 'pr-TextInputBaseWrapper pr-TextInputWrapper',
    'data-component': 'TextInput',
    'data-no-leading-visual': 'true',
    'data-no-trailing-visual': 'true',
    'data-no-trailing-action': 'true',
    '[attr.data-size]': 'size() ?? null',
    '[attr.data-block]': 'block() || null',
    '[attr.data-contrast]': 'contrast() || null',
    '[attr.data-monospace]': 'monospace() || null',
    '[attr.data-validation]': 'validationStatus() ?? null',
    '[attr.aria-invalid]': 'ariaInvalid()',
  },
})
export class PrTextInput {
  /**
   * The size step of the TextInput. Without one, the TextInput has the medium size. Takes the
   * place of the native `size` attribute, as in Primer React.
   */
  readonly size = input<PrTextInputSize>();

  /** Stretches the TextInput to the full width of its container. */
  readonly block = input(false, { transform: booleanAttribute });

  /** Gives the TextInput a background with higher contrast. */
  readonly contrast = input(false, { transform: booleanAttribute });

  /** Shows the value in a monospace font. */
  readonly monospace = input(false, { transform: booleanAttribute });

  /**
   * Styles the TextInput for a validation state. `error` also sets `aria-invalid="true"`. Explain
   * the state in text too, e.g. in a Validation Message: color alone does not convey it.
   */
  readonly validationStatus = input<PrTextInputValidationStatus>();

  private readonly staticAriaInvalid = inject(new HostAttributeToken('aria-invalid'), {
    optional: true,
  });

  /** `true` on error; otherwise the app's own `aria-invalid` attribute, if any. */
  protected readonly ariaInvalid = computed(() =>
    this.validationStatus() === 'error' ? 'true' : this.staticAriaInvalid,
  );

  constructor() {
    loadStyles(PrTextInputWrapperStyles);
  }
}
