import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { PrFormControl, PrFormControlCaption, PrFormControlLabel } from 'ngx-primer/form-control';
import { PrRadio } from 'ngx-primer/radio';
import {
  PrRadioGroup,
  PrRadioGroupCaption,
  PrRadioGroupLabel,
  PrRadioGroupValidation,
} from 'ngx-primer/radio-group';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs; examples with form state add the relevant class members below it.
// The texts follow the Reference Stories, so the Reference Comparison lines up.

const GROUP = [PrRadioGroup, PrRadioGroupLabel, PrFormControl, PrFormControlLabel, PrRadio];

/** The three Form Controls of Primer React's stories. */
const choices = `  <pr-form-control>
    <input type="radio" prRadio value="one" />
    <label prFormControlLabel>Choice one</label>
  </pr-form-control>
  <pr-form-control>
    <input type="radio" prRadio value="two" />
    <label prFormControlLabel>Choice two</label>
  </pr-form-control>
  <pr-form-control>
    <input type="radio" prRadio value="three" />
    <label prFormControlLabel>Choice three</label>
  </pr-form-control>`;

const defaultTemplate = `<pr-radio-group value="two">
  <pr-radio-group-label>Choices</pr-radio-group-label>
${choices}
</pr-radio-group>`;
@Component({
  selector: 'app-radio-group-default-example',
  imports: [GROUP],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioGroupDefaultExample {}

const captionTemplate = `<pr-radio-group value="two">
  <pr-radio-group-label>Choices</pr-radio-group-label>
  <pr-radio-group-caption>Caption</pr-radio-group-caption>
${choices}
</pr-radio-group>`;
@Component({
  selector: 'app-radio-group-caption-example',
  imports: [GROUP, PrRadioGroupCaption],
  template: captionTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioGroupCaptionExample {}

const errorTemplate = `<pr-radio-group value="one">
  <pr-radio-group-label>Choices</pr-radio-group-label>
${choices}
  <pr-radio-group-validation variant="error">Something went wrong</pr-radio-group-validation>
</pr-radio-group>`;
@Component({
  selector: 'app-radio-group-error-example',
  imports: [GROUP, PrRadioGroupValidation],
  template: errorTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioGroupErrorExample {}

const successTemplate = `<pr-radio-group value="two">
  <pr-radio-group-label>Choices</pr-radio-group-label>
${choices}
  <pr-radio-group-validation variant="success">Great job!</pr-radio-group-validation>
</pr-radio-group>`;
@Component({
  selector: 'app-radio-group-success-example',
  imports: [GROUP, PrRadioGroupValidation],
  template: successTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioGroupSuccessExample {}

const visuallyHiddenLabelTemplate = `<pr-radio-group value="one">
  <pr-radio-group-label visuallyHidden>Choices</pr-radio-group-label>
${choices}
</pr-radio-group>`;
@Component({
  selector: 'app-radio-group-visually-hidden-label-example',
  imports: [GROUP],
  template: visuallyHiddenLabelTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioGroupVisuallyHiddenLabelExample {}

// The heading's look follows the Reference Story.
const externalLabelTemplate = `<div
  id="choice-heading"
  style="border-bottom: var(--borderWidth-default) solid var(--borderColor-default);
    padding-bottom: var(--base-size-8); margin-bottom: var(--base-size-16);
    font-size: var(--text-title-size-medium)"
>
  External label
</div>
<pr-radio-group aria-labelledby="choice-heading">
${choices}
</pr-radio-group>`;
@Component({
  selector: 'app-radio-group-external-label-example',
  imports: [PrRadioGroup, PrFormControl, PrFormControlLabel, PrRadio],
  template: externalLabelTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioGroupExternalLabelExample {}

const requiredTemplate = `<pr-radio-group required>
  <pr-radio-group-label>Choices</pr-radio-group-label>
${choices}
</pr-radio-group>`;
@Component({
  selector: 'app-radio-group-required-example',
  imports: [GROUP],
  template: requiredTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioGroupRequiredExample {}

const disabledTemplate = `<pr-radio-group value="two" disabled>
  <pr-radio-group-label>Choices</pr-radio-group-label>
${choices}
</pr-radio-group>`;
@Component({
  selector: 'app-radio-group-disabled-example',
  imports: [GROUP],
  template: disabledTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioGroupDisabledExample {}

const reactiveFormsTemplate = `<pr-radio-group [formControl]="visibility">
  <pr-radio-group-label>Visibility</pr-radio-group-label>
  <pr-form-control>
    <input type="radio" prRadio value="public" />
    <label prFormControlLabel>Public</label>
    <pr-form-control-caption>Anyone on the internet can see this repository</pr-form-control-caption>
  </pr-form-control>
  <pr-form-control>
    <input type="radio" prRadio value="private" />
    <label prFormControlLabel>Private</label>
    <pr-form-control-caption>You choose who can see this repository</pr-form-control-caption>
  </pr-form-control>
  @if (visibility.invalid && visibility.touched) {
    <pr-radio-group-validation variant="error">Choose a visibility</pr-radio-group-validation>
  }
</pr-radio-group>`;
const reactiveFormsClass = `readonly visibility = new FormControl<string | null>(null, Validators.required);`;
@Component({
  selector: 'app-radio-group-reactive-forms-example',
  imports: [GROUP, PrFormControlCaption, PrRadioGroupValidation, ReactiveFormsModule],
  template: reactiveFormsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioGroupReactiveFormsExample {
  readonly visibility = new FormControl<string | null>(null, Validators.required);
}

const ngModelTemplate = `<pr-radio-group [(ngModel)]="method">
  <pr-radio-group-label>Merge method</pr-radio-group-label>
  <pr-form-control>
    <input type="radio" prRadio value="merge" />
    <label prFormControlLabel>Create a merge commit</label>
  </pr-form-control>
  <pr-form-control>
    <input type="radio" prRadio value="squash" />
    <label prFormControlLabel>Squash and merge</label>
  </pr-form-control>
  <pr-form-control>
    <input type="radio" prRadio value="rebase" />
    <label prFormControlLabel>Rebase and merge</label>
  </pr-form-control>
</pr-radio-group>`;
const ngModelClass = `method = 'squash';`;
@Component({
  selector: 'app-radio-group-ng-model-example',
  imports: [GROUP, FormsModule],
  template: ngModelTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioGroupNgModelExample {
  method = 'squash';
}

const signalFormsTemplate = `<pr-radio-group [formField]="appearance.theme">
  <pr-radio-group-label>Theme</pr-radio-group-label>
  <pr-form-control>
    <input type="radio" prRadio value="light" />
    <label prFormControlLabel>Light</label>
  </pr-form-control>
  <pr-form-control>
    <input type="radio" prRadio value="dark" />
    <label prFormControlLabel>Dark</label>
  </pr-form-control>
</pr-radio-group>`;
const signalFormsClass = `readonly model = signal({ theme: 'dark' });
readonly appearance = form(this.model, (path) => required(path.theme));`;
@Component({
  selector: 'app-radio-group-signal-forms-example',
  imports: [GROUP, FormField],
  template: signalFormsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioGroupSignalFormsExample {
  readonly model = signal({ theme: 'dark' });
  readonly appearance = form(this.model, (path) => required(path.theme));
}

/** The template, followed by the class members it uses. */
function withClass(template: string, members: string): string {
  return `${template}\n\n// In the component class:\n${members}`;
}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: RadioGroupDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-radiogroup--default',
    },
    {
      id: 'caption',
      title: 'With a Caption',
      component: RadioGroupCaptionExample,
      code: captionTemplate,
      referenceStory: 'components-radiogroup-features--caption',
    },
    {
      id: 'error',
      title: 'Error',
      component: RadioGroupErrorExample,
      code: errorTemplate,
      referenceStory: 'components-radiogroup-features--error',
    },
    {
      id: 'success',
      title: 'Success',
      component: RadioGroupSuccessExample,
      code: successTemplate,
      referenceStory: 'components-radiogroup-features--success',
    },
    {
      id: 'visually-hidden-label',
      title: 'Visually hidden label',
      component: RadioGroupVisuallyHiddenLabelExample,
      code: visuallyHiddenLabelTemplate,
      referenceStory: 'components-radiogroup-features--visually-hidden-label',
    },
    {
      id: 'external-label',
      title: 'Labelled by another element',
      component: RadioGroupExternalLabelExample,
      code: externalLabelTemplate,
      referenceStory: 'components-radiogroup-features--with-external-label',
    },
    {
      id: 'required',
      title: 'Required',
      component: RadioGroupRequiredExample,
      code: requiredTemplate,
    },
    {
      id: 'disabled',
      title: 'Disabled',
      component: RadioGroupDisabledExample,
      code: disabledTemplate,
    },
    {
      id: 'reactive-forms',
      title: 'With Reactive Forms',
      component: RadioGroupReactiveFormsExample,
      code: withClass(reactiveFormsTemplate, reactiveFormsClass),
    },
    {
      id: 'ng-model',
      title: 'With Template-driven Forms',
      component: RadioGroupNgModelExample,
      code: withClass(ngModelTemplate, ngModelClass),
    },
    {
      id: 'signal-forms',
      title: 'With Signal Forms',
      component: RadioGroupSignalFormsExample,
      code: withClass(signalFormsTemplate, signalFormsClass),
    },
  ],
  accessibility: [
    'The RadioGroup is a `<fieldset>` with `role="radiogroup"`, and its label part is the legend: screen readers announce the group and its name when focus enters it. Every group needs a label. Prefer a visible one; `visuallyHidden` keeps it for screen readers only, and `aria-labelledby` names the group after another element, such as a heading.',
    'The Radios stay native radios that share one `name` (the group sets it): the group has a single tab stop, the arrow keys move the selection, and Space selects the focused Radio. Put every Radio in a [Form Control](/components/form-control) with its own label, which also enlarges the area people can click.',
    'The group holds the form value. Bind Reactive Forms, Template-driven Forms, or Signal Forms to `<pr-radio-group>`, not to the Radios: the group checks the Radio with the bound value, reports the selected one, marks the binding as touched when focus leaves the group, and disables every Radio while the binding is disabled.',
    "The Caption and the Validation Message describe the group through `aria-describedby`, as primer.style asks. Primer React puts both into the legend instead, which makes them part of the group's name and needs a second, hidden copy of the Validation Message; ours is rendered once, where people see it.",
    'An error Validation Message also marks the group invalid with `aria-invalid="true"`, which ARIA supports on a radio group. The Radios themselves get no `aria-invalid`: ARIA does not support it on a radio.',
    'A required group shows `*` after its label and adds ", required" for screen readers (the Built-in string `radioGroup.requiredSrText`). Only the group can be required; the Radios in it never show a required marker.',
    'The Form Controls are stacked 8px apart, so that each 16-pixel Radio keeps the 24 by 24 pixel target WCAG 2.2 asks for (2.5.8).',
    "See Primer's [RadioGroup accessibility guidance](https://primer.style/product/components/radio-group/accessibility/).",
  ],
};
