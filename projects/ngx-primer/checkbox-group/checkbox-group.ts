import { ChangeDetectionStrategy, Component, forwardRef, ViewEncapsulation } from '@angular/core';
import {
  PR_CHECKBOX_OR_RADIO_GROUP,
  PR_FORM_FIELD_GROUP,
  PrCheckboxOrRadioGroupBase,
} from 'ngx-primer/internal';

/**
 * Groups Checkboxes under one label, with an optional Caption and Validation Message.
 *
 * The group is a `<fieldset>`: its label part is the legend and names the group, and the Caption
 * and the Validation Message describe it (`aria-describedby`). An error Validation Message marks
 * every Checkbox in the group invalid (`aria-invalid="true"`): ARIA does not support
 * `aria-invalid` on a group. Put every Checkbox in a Form Control with its own label; the Form
 * Controls are stacked 8px apart.
 *
 * The group has no form value of its own: each Checkbox binds its own value, with Reactive Forms,
 * Template-driven Forms, or Signal Forms. A disabled group disables the fieldset and every
 * Checkbox in it, and the Form Controls show their disabled look.
 *
 * Its styles are added to the document once, on the server as well as in the browser.
 *
 * @slot pr-checkbox-group-label - The label of the group, required unless `aria-labelledby` is set.
 * @slot pr-checkbox-group-caption - Help text below the label.
 * @slot pr-checkbox-group-validation - The Validation Message, below the group.
 * @slot default - The Checkboxes, each in a `<pr-form-control>`.
 *
 * @example
 * <pr-checkbox-group [formGroup]="notifications">
 *   <pr-checkbox-group-label>Notifications</pr-checkbox-group-label>
 *   <pr-form-control>
 *     <input type="checkbox" prCheckbox formControlName="email" />
 *     <label prFormControlLabel>Email</label>
 *   </pr-form-control>
 *   <pr-form-control>
 *     <input type="checkbox" prCheckbox formControlName="web" />
 *     <label prFormControlLabel>Web</label>
 *   </pr-form-control>
 * </pr-checkbox-group>
 */
@Component({
  selector: 'pr-checkbox-group',
  template: `
    <fieldset
      class="pr-CheckboxOrRadioGroup-GroupFieldset"
      [attr.data-validation]="validation() ? '' : null"
      [disabled]="disabled()"
      [attr.aria-labelledby]="ariaLabelledbyOnFieldset()"
      [attr.aria-describedby]="describedBy()"
    >
      @if (label()) {
        <legend
          class="pr-CheckboxOrRadioGroup-GroupLegend"
          [attr.data-legend-visible]="legendVisible() ? '' : null"
        >
          <ng-content select="pr-checkbox-group-label" />
          @if (required()) {
            <span class="pr-VisuallyHidden">{{ requiredText() }}</span>
          }
        </legend>
      } @else if (required()) {
        <span class="pr-VisuallyHidden" [id]="requiredMessageId()">{{ requiredText() }}</span>
      }
      @if (caption()) {
        <div class="pr-CheckboxOrRadioGroup-CaptionContainer">
          <ng-content select="pr-checkbox-group-caption" />
        </div>
      }
      <div class="pr-CheckboxOrRadioGroup-Body"><ng-content /></div>
    </fieldset>
    @if (validation()) {
      <div style="height: auto; overflow: hidden">
        <div class="pr-ValidationAnimationContainer" data-show>
          <ng-content select="pr-checkbox-group-validation" />
        </div>
      </div>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: PR_CHECKBOX_OR_RADIO_GROUP, useExisting: forwardRef(() => PrCheckboxGroup) },
    { provide: PR_FORM_FIELD_GROUP, useExisting: forwardRef(() => PrCheckboxGroup) },
  ],
  host: { 'data-component': 'CheckboxGroup' },
})
export class PrCheckboxGroup extends PrCheckboxOrRadioGroupBase {
  protected readonly i18nKey = 'checkboxGroup';
}
