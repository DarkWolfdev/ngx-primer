import { booleanAttribute, Directive, inject, InjectionToken, input } from '@angular/core';
import {
  loadStyles,
  PrFieldHost,
  PrFieldState,
  PrTextInputWrapperStyles,
  type PrValidationStatus,
  providePrField,
} from 'ngx-primer/internal';

/** The size step of a TextInput. Matches `size` on Primer React's `TextInput`. */
export type PrTextInputSize = 'small' | 'medium' | 'large';

/**
 * Provided by the `<pr-text-input>` Frame (`PrTextInputFrame`). A TextInput inside a Frame leaves
 * the look to the Frame and becomes an unstyled input, as in Primer React. Not public API.
 */
export const PR_TEXT_INPUT_FRAME = new InjectionToken<true>('PR_TEXT_INPUT_FRAME');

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
 * The TextInput writes `id`, `aria-describedby`, `aria-invalid`, and `aria-required` itself. Add
 * your own description ids with `aria-describedby` (static, or bound as `[aria-describedby]`). A
 * static `aria-invalid` or `aria-required` is read once, when the TextInput is created: for a state
 * that changes, use `validationStatus` and `required` or the form binding. Never bind
 * `[attr.aria-describedby]`, `[attr.aria-invalid]`, or `[attr.aria-required]`: the TextInput
 * overwrites them.
 *
 * For a Leading Visual, Trailing Visual, or Trailing Action, put the input in a `<pr-text-input>`
 * Frame. The Frame then shows the TextInput's size, `block`, `contrast`, `monospace`,
 * validation, and disabled state; set them on the input as usual.
 *
 * @example
 * <pr-form-control>
 *   <label prFormControlLabel>Name</label>
 *   <input prTextInput size="large" [formControl]="name" />
 * </pr-form-control>
 */
@Directive({
  selector: 'input[prTextInput]',
  providers: [providePrField()],
  // Binds the id, `aria-describedby`, `aria-required`, `required`, and `disabled`.
  hostDirectives: [PrFieldHost],
  host: {
    // Without a Frame, the input is its own wrapper: it carries the classes and data attributes
    // of Primer React's TextInputWrapper (`ngx-primer/internal`, text-input-wrapper.css).
    // Inside a `<pr-text-input>` Frame, the Frame carries them and the input is Primer React's
    // UnstyledTextInput (text-input-frame.css) with none of them.
    '[class.pr-TextInputBaseWrapper]': '!framed',
    '[class.pr-TextInputWrapper]': '!framed',
    '[class.pr-UnstyledTextInput]': 'framed',
    '[attr.data-component]': "framed ? 'input' : 'TextInput'",
    '[attr.data-no-leading-visual]': "framed ? null : 'true'",
    '[attr.data-no-trailing-visual]': "framed ? null : 'true'",
    '[attr.data-no-trailing-action]': "framed ? null : 'true'",
    '[attr.data-size]': 'framed ? null : (size() ?? null)',
    '[attr.data-block]': 'framed ? null : (block() || null)',
    '[attr.data-contrast]': 'framed ? null : (contrast() || null)',
    '[attr.data-monospace]': 'framed ? null : (monospace() || null)',
    '[attr.data-validation]': 'framed ? null : (field.validationStatus() ?? null)',
    '[attr.aria-invalid]': 'field.ariaInvalid()',
  },
})
export class PrTextInput {
  /** The input's id. Inside a Form Control, it defaults to one the Form Control generates. */
  readonly id = input<string>();

  /**
   * Ids of further elements that describe the TextInput, e.g. a hint elsewhere on the page. They
   * come after the Form Control's Validation Message and Caption. Write it as a static attribute or
   * bind it with `[aria-describedby]`, never with `[attr.aria-describedby]`: the TextInput writes
   * that attribute itself.
   */
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: 'aria-describedby' });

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
  readonly validationStatus = input<PrValidationStatus>();

  /** The TextInput's side of the Form Control contract (`ngx-primer/internal`). */
  protected readonly field = inject(PrFieldState).connect('text', this);

  /** Whether a `<pr-text-input>` Frame around the input carries its look. */
  protected readonly framed = inject(PR_TEXT_INPUT_FRAME, { optional: true }) !== null;

  constructor() {
    loadStyles(PrTextInputWrapperStyles);
  }
}
