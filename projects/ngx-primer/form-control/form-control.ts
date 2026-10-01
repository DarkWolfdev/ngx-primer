import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  effect,
  forwardRef,
  input,
  isDevMode,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import {
  idList,
  PR_FIELD,
  PR_FIELD_CONTEXT,
  type PrFieldContext,
  type PrValidationStatus,
} from 'ngx-primer/internal';
import { PrFormControlCaption } from './form-control-caption';
import { PR_FORM_CONTROL_PARTS, type PrFormControlParts } from './form-control-context';
import { PrFormControlLabel } from './form-control-label';
import { PrFormControlLeadingVisual } from './form-control-leading-visual';
import { PrFormControlValidation } from './form-control-validation';

/**
 * How a Form Control arranges its parts: `vertical` puts the label above the field, `horizontal`
 * the field before the label. Matches `layout` on Primer React's `FormControl`.
 */
export type PrFormControlLayout = 'vertical' | 'horizontal';

let nextId = 0;

/**
 * Binds a field, its label, Caption, and Validation Message into one accessible unit.
 *
 * The Form Control finds the projected field (`<input prTextInput>` and the other ngx-primer
 * form Directives) and wires it up:
 * - the label's `for` points at the field's id. A field without an `id` gets a generated one; an
 *   `id` the app sets is kept.
 * - the field's `aria-describedby` lists the Validation Message and the Caption, followed by any
 *   ids the app sets itself.
 * - a Validation Message with `variant="error"` marks the field invalid (`aria-invalid="true"`).
 *
 * The field writes these attributes itself. Add your own description ids on the field with
 * `aria-describedby` (static, or bound as `[aria-describedby]`); never bind
 * `[attr.aria-describedby]`, `[attr.aria-invalid]`, or `[attr.aria-required]` on it.
 *
 * Unlike Primer React's `FormControl`, it has no `required` and `disabled` inputs: it reads both
 * from the field, so the form model stays the single source of truth. The label shows the
 * required marker while the field has the `required` attribute, a required validator (Reactive
 * Forms), or Signal Forms' `required()`; the parts show the disabled look while the field is
 * disabled by its attribute or its form binding.
 *
 * Checkbox and radio fields get the horizontal layout (field, Leading Visual, label, and Caption
 * in a row). A single checkbox or radio shows no Validation Message, as in Primer React: validate
 * the group instead. In dev mode, a projected Validation Message there logs a warning.
 *
 * @slot label[prFormControlLabel] - The label, required. See `PrFormControlLabel`.
 * @slot default - The field, e.g. `<input prTextInput>`.
 * @slot pr-form-control-caption - Help text below the field.
 * @slot pr-form-control-validation - The Validation Message.
 * @slot pr-form-control-leading-visual - A visual before the label, horizontal layout only.
 *
 * @example
 * <pr-form-control>
 *   <label prFormControlLabel>Name</label>
 *   <input prTextInput [formControl]="name" />
 *   <pr-form-control-caption>Your name as it appears on your profile.</pr-form-control-caption>
 *   @if (name.invalid && name.touched) {
 *     <pr-form-control-validation variant="error">Name cannot be empty</pr-form-control-validation>
 *   }
 * </pr-form-control>
 */
@Component({
  selector: 'pr-form-control',
  imports: [NgTemplateOutlet],
  // Every slot is projected once, inside an ng-template, and stamped into whichever layout is
  // active: an <ng-content> must not appear twice.
  template: `
    <ng-template #labelSlot><ng-content select="label[prFormControlLabel]" /></ng-template>
    <ng-template #fieldSlot><ng-content /></ng-template>
    <ng-template #captionSlot><ng-content select="pr-form-control-caption" /></ng-template>
    <ng-template #validationSlot><ng-content select="pr-form-control-validation" /></ng-template>
    <ng-template #leadingVisualSlot>
      <ng-content select="pr-form-control-leading-visual" />
    </ng-template>

    @if (horizontal()) {
      <div class="pr-FormControl-ControlChoiceInputs">
        <ng-container [ngTemplateOutlet]="fieldSlot" />
      </div>
      @if (leadingVisual()) {
        <div
          class="pr-FormControl-LeadingVisual"
          [attr.data-disabled]="disabled() ? '' : null"
          [attr.data-has-caption]="hasCaption() ? '' : null"
        >
          <ng-container [ngTemplateOutlet]="leadingVisualSlot" />
        </div>
      }
      <div class="pr-FormControl-LabelContainer">
        <ng-container [ngTemplateOutlet]="labelSlot" />
        <ng-container [ngTemplateOutlet]="captionSlot" />
      </div>
    } @else {
      <ng-container [ngTemplateOutlet]="labelSlot" />
      <ng-container [ngTemplateOutlet]="fieldSlot" />
      @if (validation()) {
        <div style="height: auto; overflow: hidden">
          <div class="pr-ValidationAnimationContainer" data-show>
            <ng-container [ngTemplateOutlet]="validationSlot" />
          </div>
        </div>
      }
      <ng-container [ngTemplateOutlet]="captionSlot" />
    }
  `,
  styleUrl: './form-control.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: PR_FIELD_CONTEXT, useExisting: forwardRef(() => PrFormControl) },
    { provide: PR_FORM_CONTROL_PARTS, useExisting: forwardRef(() => PrFormControl) },
  ],
  host: {
    'data-component': 'FormControl',
    '[class.pr-FormControl-ControlVerticalLayout]': '!horizontal()',
    '[class.pr-FormControl-ControlHorizontalLayout]': 'horizontal()',
    '[attr.data-has-label]': "!horizontal() && !label()?.visuallyHidden() ? '' : null",
    '[attr.data-has-leading-visual]': "horizontal() && leadingVisual() ? '' : null",
  },
})
export class PrFormControl implements PrFieldContext, PrFormControlParts {
  /**
   * The layout. Checkbox and radio fields always get `horizontal`; other fields `vertical` unless
   * set here.
   */
  readonly layout = input<PrFormControlLayout>('vertical');

  private readonly field = contentChild(PR_FIELD);
  protected readonly label = contentChild(PrFormControlLabel);
  private readonly caption = contentChild(PrFormControlCaption);
  protected readonly validation = contentChild(PrFormControlValidation);
  protected readonly leadingVisual = contentChild(PrFormControlLeadingVisual);

  protected readonly horizontal = computed(
    () => this.layout() === 'horizontal' || (this.field()?.kind ?? 'text') !== 'text',
  );

  // The Form Control <-> field contract (PrFieldContext, `ngx-primer/internal`) and what the
  // parts read (PrFormControlParts). Internal: apps don't use these members.

  private readonly generatedId = `pr-form-control-${++nextId}`;

  /** The id the field gets unless it has its own. */
  readonly id = computed(() => this.generatedId);
  readonly captionId = `${this.generatedId}-caption`;
  readonly validationMessageId = `${this.generatedId}-validationMessage`;
  readonly fieldId = computed(() => this.field()?.id() ?? this.generatedId);
  /** A radio can't be required on its own, only its group. */
  readonly required = computed(() => {
    const field = this.field();
    return !!field && field.kind !== 'radio' && field.required();
  });
  readonly disabled = computed(() => this.field()?.disabled() ?? false);
  readonly hasCaption = computed(() => !!this.caption());
  /** The variant of the Validation Message, while it is shown. */
  readonly validationStatus = computed<PrValidationStatus | undefined>(() =>
    this.horizontal() ? undefined : this.validation()?.variant(),
  );
  /** Validation Message first, then Caption, as in Primer React. */
  readonly describedBy = computed(() =>
    idList(
      this.validationStatus() ? this.validationMessageId : null,
      this.hasCaption() ? this.captionId : null,
    ),
  );

  constructor() {
    if (isDevMode()) {
      // As Primer React's FormControl warns.
      effect(() => {
        if (this.horizontal() && this.validation()) {
          untracked(() =>
            console.warn(
              'PrFormControl: a Validation Message is not rendered for a single checkbox or radio (or in the horizontal layout). Show it for all options, e.g. in a CheckboxGroup or RadioGroup.',
            ),
          );
        }
      });
    }
  }
}
