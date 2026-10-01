import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';
import { PR_FORM_CONTROL_PARTS } from './form-control-context';

/**
 * The Leading Visual of a Form Control, e.g. an Octicon or an Avatar between a checkbox or radio
 * and its label. Shown in the horizontal layout only (checkbox, radio, or
 * `layout="horizontal"`), as in Primer React. It is decorative: the label names the field.
 *
 * @slot default - The visual, e.g. `<pr-octicon [icon]="MarkGithubIcon" />`.
 */
@Component({
  selector: 'pr-form-control-leading-visual',
  template: '<ng-content />',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-FormControlLeadingVisual',
    'data-component': 'FormControl.LeadingVisual',
    '[attr.data-control-disabled]': "parts.disabled() ? '' : null",
    '[attr.data-has-caption]': "parts.hasCaption() ? '' : null",
  },
})
export class PrFormControlLeadingVisual {
  protected readonly parts = inject(PR_FORM_CONTROL_PARTS);
}
