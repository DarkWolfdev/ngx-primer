import {
  ChangeDetectionStrategy,
  Component,
  contentChildren,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  Renderer2,
  ViewEncapsulation,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import {
  PR_CHECKBOX_OR_RADIO_GROUP,
  PR_FORM_FIELD_GROUP,
  PrCheckboxOrRadioGroupBase,
} from 'ngx-primer/internal';
import { PrRadio } from 'ngx-primer/radio';

let nextName = 0;

/**
 * Groups Radios under one label, with an optional Caption and Validation Message, and holds the
 * selected value.
 *
 * The group is a `<fieldset>` with `role="radiogroup"`: its label part is the legend and names
 * the group, and the Caption and the Validation Message describe it (`aria-describedby`). An
 * error Validation Message marks the group invalid (`aria-invalid="true"`). Put every Radio in a
 * Form Control with its own label; the Form Controls are stacked 8px apart.
 *
 * The group has a form value of its own, the `value` of the selected Radio (or `null`): bind it
 * with Reactive Forms (`[formControl]`, `formControlName`), Template-driven Forms (`ngModel`), or
 * Signal Forms (`[formField]`), or two-way with `[(value)]`. Don't bind the Radios themselves.
 * The group passes to its Radios
 * - the value: the Radio with that `value` is checked, all others are not;
 * - a shared `name` (`name`, or Signal Forms' field name, else a generated one), so that the
 *   browser treats them as one group: a single tab stop, the arrow keys move the selection. A
 *   Radio keeps a `name` the app gives it;
 * - the disabled state: the fieldset and every Radio are disabled, and the Form Controls show
 *   their disabled look.
 *
 * Its styles are added to the document once, on the server as well as in the browser.
 *
 * @slot pr-radio-group-label - The label of the group, required unless `aria-labelledby` is set.
 * @slot pr-radio-group-caption - Help text below the label.
 * @slot pr-radio-group-validation - The Validation Message, below the group.
 * @slot default - The Radios, each in a `<pr-form-control>`.
 *
 * @example
 * <pr-radio-group [formControl]="visibility">
 *   <pr-radio-group-label>Visibility</pr-radio-group-label>
 *   <pr-form-control>
 *     <input type="radio" prRadio value="public" />
 *     <label prFormControlLabel>Public</label>
 *   </pr-form-control>
 *   <pr-form-control>
 *     <input type="radio" prRadio value="private" />
 *     <label prFormControlLabel>Private</label>
 *   </pr-form-control>
 * </pr-radio-group>
 */
@Component({
  selector: 'pr-radio-group',
  template: `
    <fieldset
      class="pr-CheckboxOrRadioGroup-GroupFieldset"
      role="radiogroup"
      [attr.data-validation]="validation() ? '' : null"
      [disabled]="disabled()"
      [attr.aria-labelledby]="ariaLabelledbyOnFieldset()"
      [attr.aria-describedby]="describedBy()"
      [attr.aria-invalid]="ariaInvalid()"
    >
      @if (label()) {
        <legend
          class="pr-CheckboxOrRadioGroup-GroupLegend"
          [attr.data-legend-visible]="legendVisible() ? '' : null"
        >
          <ng-content select="pr-radio-group-label" />
          @if (required()) {
            <span class="pr-VisuallyHidden">{{ requiredText() }}</span>
          }
        </legend>
      } @else if (required()) {
        <span class="pr-VisuallyHidden" [id]="requiredMessageId()">{{ requiredText() }}</span>
      }
      @if (caption()) {
        <div class="pr-CheckboxOrRadioGroup-CaptionContainer">
          <ng-content select="pr-radio-group-caption" />
        </div>
      }
      <div class="pr-CheckboxOrRadioGroup-Body"><ng-content /></div>
    </fieldset>
    @if (validation()) {
      <div style="height: auto; overflow: hidden">
        <div class="pr-ValidationAnimationContainer" data-show>
          <ng-content select="pr-radio-group-validation" />
        </div>
      </div>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: PR_CHECKBOX_OR_RADIO_GROUP, useExisting: forwardRef(() => PrRadioGroup) },
    { provide: PR_FORM_FIELD_GROUP, useExisting: forwardRef(() => PrRadioGroup) },
  ],
  host: {
    'data-component': 'RadioGroup',
    '(change)': 'onChange($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class PrRadioGroup
  extends PrCheckboxOrRadioGroupBase
  implements FormValueControl<string | null>
{
  /** The `value` of the selected Radio, or `null` while none is selected. */
  readonly value = model<string | null>(null);

  /**
   * The `name` the group gives its Radios. Generated while empty; with Signal Forms, the field's
   * name.
   */
  readonly name = input('');

  /** Emits when focus leaves the group, so that form bindings mark it as touched. */
  readonly touch = output<void>();

  protected readonly i18nKey = 'radioGroup';

  private readonly radios = contentChildren(PrRadio, { descendants: true, read: ElementRef });
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly generatedName = `pr-radio-group-${++nextName}`;
  /** The Radios whose `name` the group set (a Radio keeps a `name` the app gives it). */
  private readonly named = new WeakSet<HTMLInputElement>();

  constructor() {
    super();
    const renderer = inject(Renderer2);
    // Runs on the server too, so the prerendered Radios already carry their name and state.
    effect(() => {
      const value = this.value();
      const name = this.name() || this.generatedName;
      for (const { nativeElement: radio } of this.radios() as ElementRef<HTMLInputElement>[]) {
        if (this.named.has(radio) || !radio.hasAttribute('name')) {
          renderer.setAttribute(radio, 'name', name);
          this.named.add(radio);
        }
        const checked = value !== null && radio.value === value;
        renderer.setProperty(radio, 'checked', checked);
        // The attribute is what the server renders; in the browser it only sets the default.
        if (checked) renderer.setAttribute(radio, 'checked', '');
        else renderer.removeAttribute(radio, 'checked');
      }
    });
  }

  protected onChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.checked && this.radios().some((radio) => radio.nativeElement === target)) {
      this.value.set(target.value);
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.host.contains(event.relatedTarget as Node | null)) this.touch.emit();
  }
}
