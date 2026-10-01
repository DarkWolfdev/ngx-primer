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
 * The label of a CheckboxGroup. The group renders it as the fieldset's legend, so it names the
 * group. While the group is required, it shows `*` after the text, and screen readers also read
 * the group's `requiredSrText`.
 *
 * @slot default - The label text.
 *
 * @example
 * <pr-checkbox-group-label>Notifications</pr-checkbox-group-label>
 */
@Component({
  selector: 'pr-checkbox-group-label',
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
    {
      provide: PR_CHECKBOX_OR_RADIO_GROUP_LABEL,
      useExisting: forwardRef(() => PrCheckboxGroupLabel),
    },
  ],
  host: { 'data-component': 'CheckboxGroup.Label' },
})
export class PrCheckboxGroupLabel extends PrCheckboxOrRadioGroupLabelBase {}

/**
 * The Caption of a CheckboxGroup: help text below its label. It describes the group
 * (`aria-describedby`), so screen readers read it when focus enters the group.
 *
 * @slot default - The Caption text.
 *
 * @example
 * <pr-checkbox-group-caption>Pick the notifications you want</pr-checkbox-group-caption>
 */
@Component({
  selector: 'pr-checkbox-group-caption',
  template: '<ng-content />',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: PR_CHECKBOX_OR_RADIO_GROUP_CAPTION,
      useExisting: forwardRef(() => PrCheckboxGroupCaption),
    },
  ],
  host: { 'data-component': 'CheckboxGroup.Caption' },
})
export class PrCheckboxGroupCaption extends PrCheckboxOrRadioGroupCaptionBase {}

/**
 * The Validation Message of a CheckboxGroup, shown below the group with an Octicon in the
 * variant's color. It describes the group (`aria-describedby`), and `error` marks every Checkbox
 * in the group invalid (`aria-invalid="true"`; ARIA does not allow it on the group itself). Render
 * it only while there is something to say, e.g. inside `@if`.
 *
 * @slot default - The message text.
 *
 * @example
 * @if (noneSelected()) {
 *   <pr-checkbox-group-validation variant="error">Choose at least one</pr-checkbox-group-validation>
 * }
 */
@Component({
  selector: 'pr-checkbox-group-validation',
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
      useExisting: forwardRef(() => PrCheckboxGroupValidation),
    },
  ],
  host: { 'data-component': 'CheckboxGroup.Validation' },
})
export class PrCheckboxGroupValidation extends PrCheckboxOrRadioGroupValidationBase {}
