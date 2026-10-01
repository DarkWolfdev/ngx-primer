import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  inject,
  InjectionToken,
  input,
  isDevMode,
  type Signal,
  ViewEncapsulation,
} from '@angular/core';
import { injectPrimerI18n } from 'ngx-primer/i18n';
import { AlertFillIcon, CheckCircleFillIcon } from 'ngx-primer/octicons';
import type { PrFormFieldGroup, PrFormValidationStatus } from './form-field';
import { PrInputValidationStyles } from './input-validation';
import { loadStyles } from './style-loader';
import { PrVisuallyHiddenStyles } from './visually-hidden/visually-hidden';

// What CheckboxGroup and RadioGroup share, as Primer React's internal `CheckboxOrRadioGroup`:
// the group itself (fieldset, legend, Caption, Validation Message, the stack of Form Controls)
// and its three parts. The public Components in `ngx-primer/checkbox-group` and
// `ngx-primer/radio-group` extend these classes and add their selector, `data-component`, and
// template (Angular does not inherit templates).

/**
 * Style loader for Primer React's `CheckboxOrRadioGroup.module.css`, ported to
 * `checkbox-or-radio-group.css`.
 *
 * Internal: used by ngx-primer's CheckboxGroup and RadioGroup only.
 */
@Component({
  // Every loader needs its own selector (see PrStyleLoader). Never rendered.
  selector: 'pr-checkbox-or-radio-group-styles',
  template: '',
  styleUrl: './checkbox-or-radio-group.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrCheckboxOrRadioGroupStyles {}

/** What the parts of a CheckboxGroup or RadioGroup read from it. Provided by the group. */
export interface PrCheckboxOrRadioGroupParts {
  readonly required: Signal<boolean>;
  readonly disabled: Signal<boolean>;
  readonly captionId: Signal<string>;
  readonly validationMessageId: Signal<string>;
}

/** The CheckboxGroup or RadioGroup around a part. */
export const PR_CHECKBOX_OR_RADIO_GROUP = new InjectionToken<PrCheckboxOrRadioGroupParts>(
  'PR_CHECKBOX_OR_RADIO_GROUP',
);

/** Provided by a group's label part, so that the group finds it. */
export const PR_CHECKBOX_OR_RADIO_GROUP_LABEL = new InjectionToken<PrCheckboxOrRadioGroupLabelBase>(
  'PR_CHECKBOX_OR_RADIO_GROUP_LABEL',
);

/** Provided by a group's Caption part, so that the group finds it. */
export const PR_CHECKBOX_OR_RADIO_GROUP_CAPTION =
  new InjectionToken<PrCheckboxOrRadioGroupCaptionBase>('PR_CHECKBOX_OR_RADIO_GROUP_CAPTION');

/** Provided by a group's Validation Message part, so that the group finds it. */
export const PR_CHECKBOX_OR_RADIO_GROUP_VALIDATION =
  new InjectionToken<PrCheckboxOrRadioGroupValidationBase>('PR_CHECKBOX_OR_RADIO_GROUP_VALIDATION');

let nextId = 0;

/**
 * The base of CheckboxGroup and RadioGroup: the inputs `id`, `disabled`, `required`,
 * `aria-labelledby`, and `requiredSrText`, the ids of the parts, and what the template binds.
 *
 * A subclass
 * - provides itself as PR_CHECKBOX_OR_RADIO_GROUP (for its parts) and PR_FORM_FIELD_GROUP (for
 *   the fields inside: a disabled group disables them, an error marks checkboxes invalid);
 * - names its Built-in strings with `i18nKey`;
 * - renders the template below with its own part selectors and, for a RadioGroup,
 *   `role="radiogroup"` and `[attr.aria-invalid]="ariaInvalid()"` on the fieldset:
 *
 * ```html
 * <fieldset class="pr-CheckboxOrRadioGroup-GroupFieldset" [attr.data-validation]="validation() ? '' : null"
 *   [disabled]="disabled()" [attr.aria-labelledby]="ariaLabelledbyOnFieldset()"
 *   [attr.aria-describedby]="describedBy()">
 *   @if (label()) {
 *     <legend class="pr-CheckboxOrRadioGroup-GroupLegend" [attr.data-legend-visible]="legendVisible() ? '' : null">
 *       <ng-content select="pr-x-group-label" />
 *       @if (required()) { <span class="pr-VisuallyHidden">{{ requiredText() }}</span> }
 *     </legend>
 *   } @else if (required()) {
 *     <span class="pr-VisuallyHidden" [id]="requiredMessageId()">{{ requiredText() }}</span>
 *   }
 *   @if (caption()) {
 *     <div class="pr-CheckboxOrRadioGroup-CaptionContainer"><ng-content select="pr-x-group-caption" /></div>
 *   }
 *   <div class="pr-CheckboxOrRadioGroup-Body"><ng-content /></div>
 * </fieldset>
 * @if (validation()) { <div style="height: auto; overflow: hidden"><div class="pr-ValidationAnimationContainer" data-show>
 *   <ng-content select="pr-x-group-validation" /></div></div> }
 * ```
 *
 * Unlike Primer React, the group is always a `<fieldset>` (also when it is labelled with
 * `aria-labelledby`), and its Caption and Validation Message describe the fieldset through
 * `aria-describedby` instead of sitting in the legend, as primer.style asks: the Validation
 * Message is rendered once, where it is visible, so it cannot be copied into the legend.
 *
 * Internal: the base class of ngx-primer's CheckboxGroup and RadioGroup only.
 */
@Directive({
  host: {
    class: 'pr-CheckboxOrRadioGroup',
    // The `aria-labelledby` input belongs on the fieldset, never on the generic host element.
    '[attr.aria-labelledby]': 'null',
  },
})
export abstract class PrCheckboxOrRadioGroupBase
  implements PrFormFieldGroup, PrCheckboxOrRadioGroupParts
{
  /**
   * The base of the ids of the Caption and the Validation Message (`<id>-caption`,
   * `<id>-validationMessage`). Generated unless set.
   */
  readonly id = input<string>();

  /**
   * Disables the group: the fieldset and every field in it, and gives its label and the Form
   * Controls in it the disabled look.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Marks the group as required: its label shows `*`, and screen readers read `requiredSrText`
   * after it.
   */
  readonly required = input(false, { transform: booleanAttribute });

  /**
   * The id of an element that labels the group, for a group without a label part. The label part
   * wins if both are given.
   */
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });

  /**
   * What screen readers read after the label of a required group. Leave it unset to use the app's
   * text (`checkboxGroup.requiredSrText` or `radioGroup.requiredSrText` of `providePrimerI18n`,
   * `, required` by default).
   */
  readonly requiredSrText = input<string>();

  /** Where the group's Built-in strings live in `PrI18nStrings`. */
  protected abstract readonly i18nKey: 'checkboxGroup' | 'radioGroup';

  protected readonly label = contentChild(PR_CHECKBOX_OR_RADIO_GROUP_LABEL);
  protected readonly caption = contentChild(PR_CHECKBOX_OR_RADIO_GROUP_CAPTION);
  protected readonly validation = contentChild(PR_CHECKBOX_OR_RADIO_GROUP_VALIDATION);

  private readonly i18n = injectPrimerI18n();
  private readonly generatedId = `pr-checkbox-or-radio-group-${++nextId}`;
  private readonly groupId = computed(() => this.id() ?? this.generatedId);

  // The group's side of the field and parts contracts. Internal: apps don't use these members.

  readonly captionId = computed(() => `${this.groupId()}-caption`);
  readonly validationMessageId = computed(() => `${this.groupId()}-validationMessage`);
  /** The variant of the Validation Message, while one is shown. */
  readonly validationStatus = computed<PrFormValidationStatus | undefined>(() =>
    this.validation()?.variant(),
  );

  protected readonly requiredMessageId = computed(() => `${this.groupId()}-requiredMessage`);
  protected readonly requiredText = computed(
    () => this.requiredSrText() ?? this.i18n()[this.i18nKey].requiredSrText,
  );
  protected readonly legendVisible = computed(() => {
    const label = this.label();
    return !!label && !label.visuallyHidden();
  });
  protected readonly ariaLabelledbyOnFieldset = computed(() =>
    this.label() ? null : (this.ariaLabelledby() ?? null),
  );
  /** Validation Message, Caption, and (without a legend) the required text, in that order. */
  protected readonly describedBy = computed(
    () =>
      [
        this.validation() ? this.validationMessageId() : null,
        this.caption() ? this.captionId() : null,
        this.required() && !this.label() ? this.requiredMessageId() : null,
      ]
        .filter(Boolean)
        .join(' ') || null,
  );
  /** `aria-invalid` for a role that supports it (`radiogroup`): `true` on an error. */
  protected readonly ariaInvalid = computed(() =>
    this.validationStatus() === 'error' ? 'true' : null,
  );

  constructor() {
    loadStyles(PrCheckboxOrRadioGroupStyles);
    loadStyles(PrVisuallyHiddenStyles);
    if (isDevMode()) {
      afterNextRender(() => {
        if (!this.label() && !this.ariaLabelledby()) {
          console.warn(
            `${this.constructor.name}: the group has no label. Add a label part or pass \`aria-labelledby\`.`,
          );
        }
      });
    }
  }
}

/**
 * The base of a group's label part: `visuallyHidden`, the host's class, and the disabled look.
 * The subclass renders
 * `<span [class.pr-CheckboxOrRadioGroup-RequiredLabel]="group.required()"><span [class.pr-CheckboxOrRadioGroup-GroupLabelChildren]="group.required()"><ng-content /></span>@if (group.required()) {<span>*</span>}</span>`.
 */
@Directive({
  host: {
    class: 'pr-CheckboxOrRadioGroup-RadioGroupLabel',
    '[class.pr-VisuallyHidden]': 'visuallyHidden()',
    '[attr.data-label-disabled]': "group.disabled() ? '' : null",
  },
})
export abstract class PrCheckboxOrRadioGroupLabelBase {
  /**
   * Hides the label visually. Screen readers still read it as the group's name. Use it only where
   * the group's purpose is clear without a visible label.
   */
  readonly visuallyHidden = input(false, { transform: booleanAttribute });

  protected readonly group = inject(PR_CHECKBOX_OR_RADIO_GROUP);
}

/** The base of a group's Caption part: the host's class and id. */
@Directive({
  host: {
    class: 'pr-CheckboxOrRadioGroup-CheckboxOrRadioGroupCaption',
    '[attr.id]': 'group.captionId()',
  },
})
export abstract class PrCheckboxOrRadioGroupCaptionBase {
  protected readonly group = inject(PR_CHECKBOX_OR_RADIO_GROUP);
}

/**
 * The base of a group's Validation Message part: `variant`, the host's class, the Octicon, and the
 * Validation Message styles. The subclass renders
 * `<span aria-hidden="true" class="pr-InputValidation-ValidationIcon"><pr-octicon [icon]="icon()" [size]="12" /></span><span class="pr-InputValidation-ValidationText" [id]="group.validationMessageId()"><ng-content /></span>`.
 */
@Directive({
  host: {
    class: 'pr-InputValidation',
    '[attr.data-validation-status]': 'variant()',
  },
})
export abstract class PrCheckboxOrRadioGroupValidationBase {
  /** Whether the message reports an error or a success. */
  readonly variant = input.required<'error' | 'success'>();

  protected readonly group = inject(PR_CHECKBOX_OR_RADIO_GROUP);

  protected readonly icon = computed(() =>
    this.variant() === 'error' ? AlertFillIcon : CheckCircleFillIcon,
  );

  constructor() {
    loadStyles(PrInputValidationStyles);
  }
}
