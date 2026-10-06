import { isPlatformBrowser } from '@angular/common';
import {
  afterEveryRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgControl } from '@angular/forms';
import {
  loadStyles,
  PrFieldHost,
  PrFieldState,
  PrTextInputWrapperStyles,
  type PrValidationStatus,
  providePrField,
} from 'ngx-primer/internal';
import { PrSelectStyles } from './select-styles';

/** The size step of a Select. Matches `size` on Primer React's `Select`. */
export type PrSelectSize = 'small' | 'medium' | 'large';

/**
 * Turns a native `<select>` into a Primer Select. Its options stay the native `<option>` and
 * `<optgroup>` elements you write inside it.
 *
 * The select stays a native select: `name`, `required`, `disabled`, events, and its label work
 * as usual. Reactive Forms (`formControlName`, `[formControl]`), Template-driven Forms
 * (`ngModel`), and Signal Forms (`[formField]`) bind it directly through Angular's own value
 * accessors; no adapter is needed. `multiple` is not supported, as in Primer React.
 *
 * `placeholder` adds a first option with the value `''` that is selected until a value is
 * chosen. As in Primer React, a required Select disables and hides that option, so it cannot be
 * chosen again; an optional Select keeps it selectable as "no choice".
 *
 * Size, `block`, and the validation state are exposed as `data-size`, `data-block`, and
 * `data-validation`, as on Primer React's Select. Its styles are added to the document once, on
 * the server as well as in the browser.
 *
 * Inside a `<pr-form-control>`, the Select gets its id, `aria-describedby`, and the validation
 * state of the Validation Message from the Form Control, and tells the Form Control whether it is
 * required or disabled.
 *
 * The Select writes `id`, `aria-describedby`, `aria-invalid`, and `aria-required` itself. Add your
 * own description ids with `aria-describedby` (static, or bound as `[aria-describedby]`). A static
 * `aria-invalid` or `aria-required` is read once, when the Select is created: for a state that
 * changes, use `validationStatus` and `required` or the form binding. Never bind
 * `[attr.aria-describedby]`, `[attr.aria-invalid]`, or `[attr.aria-required]`: the Select
 * overwrites them.
 *
 * @slot default - The `<option>` and `<optgroup>` elements.
 *
 * @example
 * <pr-form-control>
 *   <label prFormControlLabel>Visibility</label>
 *   <select prSelect placeholder="Choose a visibility" [formControl]="visibility">
 *     <option value="public">Public</option>
 *     <option value="private">Private</option>
 *   </select>
 * </pr-form-control>
 */
@Component({
  selector: 'select[prSelect]',
  // A Component, not a Directive like the other form fields: the placeholder option needs a
  // template (ADR 0002). The options the app writes are projected after it.
  template: `
    @if (placeholder()) {
      <!-- No whitespace around the text: it would become part of the option's text content. -->
      <!-- prettier-ignore -->
      <option
        #placeholderOption
        value=""
        data-component="Select.Option"
        [attr.selected]="selectedOnServer() ? '' : null"
        [attr.disabled]="placeholderLocked() ? '' : null"
        [attr.hidden]="placeholderLocked() ? '' : null"
      >{{ placeholder() }}</option>
    }
    <ng-content />
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [providePrField()],
  // Binds the id, `aria-describedby`, `aria-required`, `required`, and `disabled`.
  hostDirectives: [PrFieldHost],
  host: {
    // The select is its own wrapper: it carries the classes and data attributes of Primer
    // React's TextInputWrapper (`ngx-primer/internal`, text-input-wrapper.css) and draws the
    // arrow itself (select.css).
    class: 'pr-TextInputBaseWrapper pr-TextInputWrapper pr-Select-TextInputWrapper',
    'data-component': 'Select',
    'data-no-leading-visual': 'true',
    'data-no-trailing-visual': 'true',
    'data-no-trailing-action': 'true',
    // `placeholder` is an input; a native select has no such attribute.
    '[attr.placeholder]': 'null',
    '[attr.data-size]': 'size() ?? null',
    '[attr.data-block]': 'block() || null',
    '[attr.data-validation]': 'field.validationStatus() ?? null',
    '[attr.data-hasplaceholder]': "placeholder() ? 'true' : 'false'",
    // As in Primer React, always `true` or `false`.
    '[attr.aria-invalid]': "field.ariaInvalid() ?? 'false'",
  },
})
export class PrSelect {
  /** The select's id. Inside a Form Control, it defaults to one the Form Control generates. */
  readonly id = input<string>();

  /**
   * Ids of further elements that describe the Select, e.g. a hint elsewhere on the page. They come
   * after the Form Control's Validation Message and Caption. Write it as a static attribute or bind
   * it with `[aria-describedby]`, never with `[attr.aria-describedby]`: the Select writes that
   * attribute itself.
   */
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' });

  /**
   * The native `required` attribute. A Form Control around the Select shows the required marker
   * for it, and also for a required validator of a Reactive Forms control or Signal Forms'
   * `required()`, which do not set the attribute (the Select then sets `aria-required`). While
   * the Select is required in any of these ways, the placeholder option cannot be chosen.
   */
  readonly required = input(false, { transform: booleanAttribute });

  /**
   * The native `disabled` attribute. Disabling the bound form control or Signal Forms field works
   * too, and a Form Control around the Select shows its disabled look for either.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Text of a first option with the value `''`, selected until a value is chosen. While the
   * Select is required, the option is disabled and hidden, as in Primer React.
   */
  readonly placeholder = input<string>();

  /**
   * The size step of the Select. Without one, the Select has the medium size. Takes the place of
   * the native `size` attribute, as in Primer React.
   */
  readonly size = input<PrSelectSize>();

  /** Stretches the Select to the full width of its container. */
  readonly block = input(false, { transform: booleanAttribute });

  /**
   * Styles the Select for a validation state. `error` also sets `aria-invalid="true"`. Explain
   * the state in text too, e.g. in a Validation Message: color alone does not convey it. Inside a
   * Form Control, the Validation Message sets it; a value set here wins.
   */
  readonly validationStatus = input<PrValidationStatus>();

  /** The Select's side of the Form Control contract (`ngx-primer/internal`). */
  protected readonly field = inject(PrFieldState).connect('text', this);

  /** Primer React: the placeholder option is `disabled` and `hidden` when the select is required. */
  protected readonly placeholderLocked = computed(() => this.field.required());

  private readonly select: HTMLSelectElement = inject(ElementRef).nativeElement;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly placeholderOption =
    viewChild<ElementRef<HTMLOptionElement>>('placeholderOption');
  /** The placeholder option the last check saw. */
  private checkedPlaceholder: HTMLOptionElement | undefined;
  /** The form value the last check saw. */
  private checkedValue: unknown;

  constructor() {
    loadStyles(PrTextInputWrapperStyles);
    loadStyles(PrSelectStyles);
    // Browser only (render hooks never run on the server), after every render: the form value
    // of Reactive and Template-driven Forms is not a signal, so an `afterRenderEffect` would
    // miss its changes.
    afterEveryRender({ write: () => this.selectPlaceholderWithoutChoice() });
  }

  /** Selects the placeholder option while there is no choice (see below). */
  private selectPlaceholderWithoutChoice(): void {
    const placeholder = this.placeholderOption()?.nativeElement;
    const added = placeholder !== this.checkedPlaceholder;
    this.checkedPlaceholder = placeholder;
    const value: unknown = this.ngControl?.value;
    const valueChanged = !Object.is(value, this.checkedValue);
    this.checkedValue = value;
    if (!placeholder || placeholder.selected) return;

    // The placeholder stands for "no choice", so it is selected while there is none:
    // - the select shows no option, e.g. because the form value matches none;
    // - the form value becomes empty (`''`, `null`, `undefined`), or the placeholder appears
    //   while it is: the forms write their value before the placeholder option exists, and a
    //   required (disabled) placeholder would not be selected by the browser;
    // - without a form binding, the placeholder appears and the app marks no option `selected`.
    // Only on such a change, so it never undoes a choice the form has not seen yet. It changes
    // what the select shows, not the form value.
    const noChoice = this.ngControl
      ? (added || valueChanged) && isEmpty(value)
      : added && !Array.from(this.select.options).some((option) => option.defaultSelected);
    if (this.select.selectedIndex === -1 || noChoice) {
      placeholder.selected = true;
    }
  }

  /**
   * In the server HTML, the placeholder carries `selected` while there is no choice: the
   * browser shows it before hydration, also when it is disabled. An option the app marks with
   * `selected` comes later and wins. In the browser, `selectPlaceholderWithoutChoice` takes over.
   */
  protected selectedOnServer(): boolean {
    return !this.browser && (!this.ngControl || isEmpty(this.ngControl.value));
  }
}

function isEmpty(value: unknown): boolean {
  return value === '' || value === null || value === undefined;
}
