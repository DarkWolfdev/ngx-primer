import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  ElementRef,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { PrIconButton } from 'ngx-primer/icon-button';
import {
  loadStyles,
  PR_FIELD,
  PrButtonStyles,
  PrTextInputWrapperStyles,
} from 'ngx-primer/internal';
import { PrOcticon, type PrOcticonData } from 'ngx-primer/octicons';
import { PR_TEXT_INPUT_FRAME, PrTextInput } from './text-input';
import { PrTextInputFrameStyles } from './text-input-frame-styles';

/**
 * A Frame around an `<input prTextInput>` that adds a Leading Visual, a Trailing Visual, or a
 * Trailing Action, e.g. a search field with a magnifier and a button that clears it. It is Primer
 * React's `TextInput` wrapper: the Frame draws the border, background, and focus ring, and the
 * input inside becomes transparent.
 *
 * Set everything about the field on the input as without a Frame: its label (or Form Control),
 * form binding, `size`, `block`, `contrast`, `monospace`, `validationStatus`, `required`, and
 * `disabled`. The Frame shows the input's size, validation, and disabled state, and its focus ring
 * while the input has focus. Clicking anywhere in the Frame, also on a visual or the Trailing
 * Action, moves focus to the input, as in Primer React. Inside a `<pr-form-control>`, the Form
 * Control finds the input in the Frame and wires it up as usual.
 *
 * Visuals are decorative and hidden from screen readers: don't put information only there. The
 * Trailing Action is an IconButton with its own `aria-label`, reached with Tab after the input.
 * Make it `variant="invisible"` and `size="small"` (Primer React's defaults for `TextInput.Action`)
 * and `type="button"`, so that it does not submit a form around it.
 *
 * @slot default - The `<input prTextInput>`.
 * @slot [prIconButton] - The Trailing Action: a `<button prIconButton>` after the Trailing Visual.
 *
 * @example
 * <pr-form-control>
 *   <label prFormControlLabel>Search</label>
 *   <pr-text-input [leadingVisual]="SearchIcon">
 *     <input prTextInput type="search" [formControl]="query" />
 *     <button prIconButton type="button" variant="invisible" size="small" [icon]="XIcon"
 *       aria-label="Clear search" (click)="query.setValue('')"></button>
 *   </pr-text-input>
 * </pr-form-control>
 */
@Component({
  selector: 'pr-text-input',
  imports: [PrOcticon],
  providers: [{ provide: PR_TEXT_INPUT_FRAME, useValue: true }],
  template: `
    @if (leadingVisual(); as icon) {
      <span class="pr-TextInput-icon" aria-hidden="true" data-component="TextInput.LeadingVisual">
        <pr-octicon [icon]="icon" />
      </span>
    }
    <ng-content />
    @if (trailingVisual(); as icon) {
      <span class="pr-TextInput-icon" aria-hidden="true" data-component="TextInput.TrailingVisual">
        <pr-octicon [icon]="icon" />
      </span>
    }
    @if (trailingAction()) {
      <span
        class="pr-TextInput-action pr-TextInputInnerAction-TextInputAction"
        data-component="TextInput.Action"
      >
        <ng-content select="[prIconButton]" />
      </span>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Primer React's TextInputWrapper (`ngx-primer/internal`, text-input-wrapper.css).
    class: 'pr-TextInputBaseWrapper pr-TextInputWrapper',
    'data-component': 'TextInput',
    '[attr.data-leading-visual]': "leadingVisual() ? 'true' : null",
    '[attr.data-no-leading-visual]': "leadingVisual() ? null : 'true'",
    '[attr.data-trailing-visual]': "trailingVisual() ? 'true' : null",
    '[attr.data-no-trailing-visual]': "trailingVisual() ? null : 'true'",
    '[attr.data-trailing-action]': "trailingAction() ? 'true' : null",
    '[attr.data-no-trailing-action]': "trailingAction() ? null : 'true'",
    '[attr.data-focused]': "inputFocused() ? 'true' : null",
    '[attr.data-size]': 'textInput()?.size() ?? null',
    '[attr.data-block]': 'textInput()?.block() || null',
    '[attr.data-contrast]': 'textInput()?.contrast() || null',
    '[attr.data-monospace]': 'textInput()?.monospace() || null',
    '[attr.data-validation]': 'field()?.validationStatus() ?? null',
    '[attr.data-disabled]': 'field()?.disabled() || null',
    '(click)': 'focusInput($event)',
    '(focusin)': 'trackFocus($event, true)',
    '(focusout)': 'trackFocus($event, false)',
  },
})
export class PrTextInputFrame {
  /** An Octicon before the input, e.g. `SearchIcon` from `ngx-primer/octicons`. Decorative. */
  readonly leadingVisual = input<PrOcticonData>();

  /** An Octicon after the input, before the Trailing Action. Decorative. */
  readonly trailingVisual = input<PrOcticonData>();

  /** The projected `<input prTextInput>`. */
  protected readonly textInput = contentChild(PrTextInput);
  /** The projected input's side of the Form Control contract: its validation and disabled state. */
  protected readonly field = contentChild(PR_FIELD);
  private readonly inputElement = contentChild<PrTextInput, ElementRef<HTMLInputElement>>(
    PrTextInput,
    { read: ElementRef },
  );

  /** The projected Trailing Action. */
  protected readonly trailingAction = contentChild(PrIconButton, { descendants: false });

  /**
   * Whether the input has focus. With a Trailing Action, the Frame shows its focus ring only then,
   * not while the Trailing Action has focus (Primer React's `data-focused`).
   */
  protected readonly inputFocused = signal(false);

  constructor() {
    loadStyles(PrTextInputWrapperStyles);
    // Button's styles first: the Trailing Action's rules in text-input-frame.css override them at
    // equal specificity, as in Primer React.
    loadStyles(PrButtonStyles);
    loadStyles(PrTextInputFrameStyles);
  }

  /**
   * Also for clicks on the Trailing Action, as in Primer React's `TextInputWrapper`: after e.g.
   * clearing the field with the mouse, the reader types on in the input.
   */
  protected focusInput(event: MouseEvent): void {
    const input = this.inputElement()?.nativeElement;
    if (input && event.target !== input) input.focus();
  }

  protected trackFocus(event: FocusEvent, focused: boolean): void {
    if (event.target === this.inputElement()?.nativeElement) this.inputFocused.set(focused);
  }
}
