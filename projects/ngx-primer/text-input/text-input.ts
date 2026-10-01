import {
  type AfterContentChecked,
  booleanAttribute,
  Directive,
  inject,
  input,
} from '@angular/core';
import {
  loadStyles,
  PR_FORM_FIELD,
  PrFormFieldState,
  PrTextInputWrapperStyles,
} from 'ngx-primer/internal';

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
 * Inside a `<pr-form-control>`, the TextInput gets its id, `aria-describedby`, and the validation
 * state of the Validation Message from the Form Control, and tells the Form Control whether it is
 * required or disabled.
 *
 * @example
 * <pr-form-control>
 *   <label prFormControlLabel>Name</label>
 *   <input prTextInput size="large" [formControl]="name" />
 * </pr-form-control>
 */
@Directive({
  selector: 'input[prTextInput]',
  providers: [{ provide: PR_FORM_FIELD, useFactory: () => inject(PrTextInput).prFormField }],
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
    '[attr.data-validation]': 'prFormField.validationStatus() ?? null',
    '[attr.id]': 'prFormField.id()',
    '[attr.aria-describedby]': 'prFormField.describedBy()',
    '[attr.aria-invalid]': 'prFormField.ariaInvalid()',
    '[attr.aria-required]': 'prFormField.ariaRequired()',
    // The `required` and `disabled` inputs shadow the DOM properties, so bind them back.
    '[required]': 'required()',
    '[disabled]': 'prFormField.disabled()',
  },
})
export class PrTextInput implements AfterContentChecked {
  /** The input's id. Inside a Form Control, it defaults to one the Form Control generates. */
  readonly id = input<string>();

  /**
   * The native `required` attribute. A Form Control around the TextInput shows the required
   * marker for it, and also for a required validator of a Reactive Forms control or Signal Forms'
   * `required()`, which do not set the attribute (the TextInput then sets `aria-required`).
   */
  readonly required = input(false, { transform: booleanAttribute });

  /**
   * The native `disabled` attribute. Disabling the bound form control or Signal Forms field works
   * too, and a Form Control around the TextInput shows its disabled look for either.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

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
   * the state in text too, e.g. in a Validation Message: color alone does not convey it. Inside a
   * Form Control, the Validation Message sets it; a value set here wins.
   */
  readonly validationStatus = input<PrTextInputValidationStatus>();

  /** Internal: the TextInput's side of the Form Control contract (`ngx-primer/internal`). */
  readonly prFormField = new PrFormFieldState('text', this);

  constructor() {
    loadStyles(PrTextInputWrapperStyles);
  }

  ngAfterContentChecked(): void {
    this.prFormField.check();
  }
}
