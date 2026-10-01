import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import { PrValidationMessageBase } from 'ngx-primer/internal';
import { PrOcticon } from 'ngx-primer/octicons';
import { PR_FORM_CONTROL_PARTS } from './form-control-context';

/**
 * The Validation Message of a Form Control: whether the value is valid, and what is wrong with
 * it. It shows an Octicon and the message in the variant's color.
 *
 * The Form Control adds the message to the field's `aria-describedby` and passes the variant to
 * the field: `error` marks the field invalid (`aria-invalid="true"`) and gives it the error
 * border. Render it only while there is something to say, e.g. inside `@if`.
 *
 * @slot default - The message text.
 *
 * @example
 * @if (name.invalid && name.touched) {
 *   <pr-form-control-validation variant="error">Name cannot be empty</pr-form-control-validation>
 * }
 */
@Component({
  selector: 'pr-form-control-validation',
  imports: [PrOcticon],
  template: `
    <span aria-hidden="true" class="pr-InputValidation-ValidationIcon">
      <pr-octicon [icon]="icon()" [size]="12" />
    </span>
    <span class="pr-InputValidation-ValidationText" [id]="messageId()"><ng-content /></span>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-component': 'FormControl.Validation' },
})
export class PrFormControlValidation extends PrValidationMessageBase {
  private readonly parts = inject(PR_FORM_CONTROL_PARTS);

  protected readonly messageId = computed(() => this.parts.validationMessageId);
}
