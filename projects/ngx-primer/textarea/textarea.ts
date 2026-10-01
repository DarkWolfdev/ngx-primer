import {
  type AfterContentChecked,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  input,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import {
  loadStyles,
  PR_FORM_FIELD,
  PrFormFieldState,
  PrTextInputWrapperStyles,
} from 'ngx-primer/internal';

/** How a Textarea can be resized. Matches `resize` on Primer React's `Textarea`. */
export type PrTextareaResize = 'none' | 'both' | 'horizontal' | 'vertical';

/** The validation state of a Textarea. Matches `validationStatus` on Primer React's `Textarea`. */
export type PrTextareaValidationStatus = 'error' | 'success';

/**
 * Style loader for the Textarea's own styles (`textarea.css`). Not exported: only PrTextarea
 * loads it, after the shared text field styles.
 */
@Component({
  // Every loader needs its own selector (NG0912). Never rendered.
  selector: 'pr-textarea-styles',
  template: '',
  styleUrl: './textarea.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrTextareaStyles {}

/**
 * Turns a native `<textarea>` into a Primer Textarea.
 *
 * The textarea stays a native textarea: `placeholder`, `required`, `disabled`, `maxlength`,
 * events, and its label work as usual. Reactive Forms (`formControlName`, `[formControl]`),
 * Template-driven Forms (`ngModel`), and Signal Forms (`[formField]`) bind it directly through
 * Angular's own value accessors; no adapter is needed.
 *
 * As in Primer React, it has 7 rows and 30 columns unless you set `rows` and `cols`, and can be
 * resized in both directions. `block`, `contrast`, and the validation state are exposed as
 * `data-block`, `data-contrast`, and `data-validation`. Its styles are added to the document
 * once, on the server as well as in the browser.
 *
 * Inside a `<pr-form-control>`, the Textarea gets its id, `aria-describedby`, and the validation
 * state of the Validation Message from the Form Control, and tells the Form Control whether it is
 * required or disabled.
 *
 * @example
 * <pr-form-control>
 *   <label prFormControlLabel>Description</label>
 *   <textarea prTextarea resize="vertical" [formControl]="description"></textarea>
 * </pr-form-control>
 */
@Directive({
  selector: 'textarea[prTextarea]',
  providers: [{ provide: PR_FORM_FIELD, useFactory: () => inject(PrTextarea).prFormField }],
  host: {
    // The textarea is its own wrapper: it carries the class and data attributes of Primer React's
    // TextInputBaseWrapper (`ngx-primer/internal`, text-input-wrapper.css).
    class: 'pr-TextInputBaseWrapper',
    'data-component': 'Textarea',
    'data-no-trailing-action': 'true',
    '[attr.data-resize]': 'resize()',
    '[attr.data-auto-size]': 'autoSize() || null',
    '[attr.data-block]': 'block() || null',
    '[attr.data-contrast]': 'contrast() || null',
    '[attr.data-validation]': 'prFormField.validationStatus() ?? null',
    '[attr.rows]': 'rows()',
    '[attr.cols]': 'cols()',
    '[style.min-height.px]': 'minHeight()',
    '[style.max-height.px]': 'maxHeight()',
    '[attr.id]': 'prFormField.id()',
    '[attr.aria-describedby]': 'prFormField.describedBy()',
    // As in Primer React, always `true` or `false`.
    '[attr.aria-invalid]': "prFormField.ariaInvalid() ?? 'false'",
    '[attr.aria-required]': 'prFormField.ariaRequired()',
    // The `required` and `disabled` inputs shadow the DOM properties, so bind them back.
    '[required]': 'required()',
    '[disabled]': 'prFormField.disabled()',
  },
})
export class PrTextarea implements AfterContentChecked {
  /** The textarea's id. Inside a Form Control, it defaults to one the Form Control generates. */
  readonly id = input<string>();

  /**
   * The native `required` attribute. A Form Control around the Textarea shows the required
   * marker for it, and also for a required validator of a Reactive Forms control or Signal Forms'
   * `required()`, which do not set the attribute (the Textarea then sets `aria-required`).
   */
  readonly required = input(false, { transform: booleanAttribute });

  /**
   * The native `disabled` attribute. Disabling the bound form control or Signal Forms field works
   * too, and a Form Control around the Textarea shows its disabled look for either.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** The number of visible text lines (the native `rows` attribute). */
  readonly rows = input(7, { transform: numberAttribute });

  /** The visible width in average characters (the native `cols` attribute). */
  readonly cols = input(30, { transform: numberAttribute });

  /** In which directions the Textarea can be resized. A disabled Textarea cannot be resized. */
  readonly resize = input<PrTextareaResize>('both');

  /** Grows the Textarea with its content (CSS `field-sizing: content`, where the browser has it). */
  readonly autoSize = input(false, { transform: booleanAttribute });

  /** Stretches the Textarea to the full width of its container. */
  readonly block = input(false, { transform: booleanAttribute });

  /** Gives the Textarea a background with higher contrast. */
  readonly contrast = input(false, { transform: booleanAttribute });

  /** The minimum height in pixels. */
  readonly minHeight = input<number>();

  /** The maximum height in pixels. */
  readonly maxHeight = input<number>();

  /**
   * Styles the Textarea for a validation state. `error` also sets `aria-invalid="true"`. Explain
   * the state in text too, e.g. in a Validation Message: color alone does not convey it. Inside a
   * Form Control, the Validation Message sets it; a value set here wins.
   */
  readonly validationStatus = input<PrTextareaValidationStatus>();

  /** Internal: the Textarea's side of the Form Control contract (`ngx-primer/internal`). */
  readonly prFormField = new PrFormFieldState('text', this);

  constructor() {
    loadStyles(PrTextInputWrapperStyles);
    loadStyles(PrTextareaStyles);
  }

  ngAfterContentChecked(): void {
    this.prFormField.check();
  }
}
