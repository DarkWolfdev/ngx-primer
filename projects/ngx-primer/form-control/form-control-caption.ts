import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';
import { PR_FORM_CONTROL_PARTS } from './form-control-context';

/**
 * The Caption of a Form Control: help text below the field. The Form Control adds it to the
 * field's `aria-describedby`, so screen readers read it when the field gets focus.
 *
 * @slot default - The Caption text.
 *
 * @example
 * <pr-form-control-caption>Your name as it appears on your profile.</pr-form-control-caption>
 */
@Component({
  selector: 'pr-form-control-caption',
  template: '<ng-content />',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-FormControlCaption',
    'data-component': 'FormControl.Caption',
    '[attr.id]': 'parts.captionId',
    '[attr.data-control-disabled]': "parts.disabled() ? '' : null",
  },
})
export class PrFormControlCaption {
  protected readonly parts = inject(PR_FORM_CONTROL_PARTS);
}
