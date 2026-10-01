import { ChangeDetectionStrategy, Component, forwardRef, ViewEncapsulation } from '@angular/core';
import {
  PR_CHECKBOX_OR_RADIO_GROUP_CAPTION,
  PR_CHECKBOX_OR_RADIO_GROUP_LABEL,
  PR_CHECKBOX_OR_RADIO_GROUP_VALIDATION,
  PrCheckboxOrRadioGroupCaptionBase,
  PrCheckboxOrRadioGroupLabelBase,
  PrCheckboxOrRadioGroupValidationBase,
} from 'ngx-primer/internal';
import { PrOcticon } from 'ngx-primer/octicons';

/**
 * The label of a RadioGroup. The group renders it as the fieldset's legend, so it names the
 * group. While the group is required, it shows `*` after the text, and screen readers also read
 * the group's `requiredSrText`.
 *
 * @slot default - The label text.
 *
 * @example
 * <pr-radio-group-label>Visibility</pr-radio-group-label>
 */
@Component({
  selector: 'pr-radio-group-label',
  template: `
    <span [class.pr-CheckboxOrRadioGroup-RequiredLabel]="group.required()">
      <span [class.pr-CheckboxOrRadioGroup-GroupLabelChildren]="group.required()">
        <ng-content />
      </span>
      @if (group.required()) {
        <span>*</span>
      }
    </span>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: PR_CHECKBOX_OR_RADIO_GROUP_LABEL, useExisting: forwardRef(() => PrRadioGroupLabel) },
  ],
  host: { 'data-component': 'RadioGroup.Label' },
})
export class PrRadioGroupLabel extends PrCheckboxOrRadioGroupLabelBase {}

/**
 * The Caption of a RadioGroup: help text below its label. It describes the group
 * (`aria-describedby`), so screen readers read it when focus enters the group.
 *
 * @slot default - The Caption text.
 *
 * @example
 * <pr-radio-group-caption>Who can see this repository</pr-radio-group-caption>
 */
@Component({
  selector: 'pr-radio-group-caption',
  template: '<ng-content />',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: PR_CHECKBOX_OR_RADIO_GROUP_CAPTION,
      useExisting: forwardRef(() => PrRadioGroupCaption),
    },
  ],
  host: { 'data-component': 'RadioGroup.Caption' },
})
export class PrRadioGroupCaption extends PrCheckboxOrRadioGroupCaptionBase {}

/**
 * The Validation Message of a RadioGroup, shown below the group with an Octicon in the variant's
 * color. It describes the group (`aria-describedby`), and `error` marks the group invalid
 * (`aria-invalid="true"`). Render it only while there is something to say, e.g. inside `@if`.
 *
 * @slot default - The message text.
 *
 * @example
 * @if (visibility.invalid && visibility.touched) {
 *   <pr-radio-group-validation variant="error">Choose a visibility</pr-radio-group-validation>
 * }
 */
@Component({
  selector: 'pr-radio-group-validation',
  imports: [PrOcticon],
  template: `
    <span aria-hidden="true" class="pr-InputValidation-ValidationIcon">
      <pr-octicon [icon]="icon()" [size]="12" />
    </span>
    <span class="pr-InputValidation-ValidationText" [id]="group.validationMessageId()"
      ><ng-content
    /></span>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: PR_CHECKBOX_OR_RADIO_GROUP_VALIDATION,
      useExisting: forwardRef(() => PrRadioGroupValidation),
    },
  ],
  host: { 'data-component': 'RadioGroup.Validation' },
})
export class PrRadioGroupValidation extends PrCheckboxOrRadioGroupValidationBase {}
