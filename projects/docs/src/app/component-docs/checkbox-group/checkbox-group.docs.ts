import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { toSignal } from '@angular/core/rxjs-interop';
import { PrCheckbox } from 'ngx-primer/checkbox';
import {
  PrCheckboxGroup,
  PrCheckboxGroupCaption,
  PrCheckboxGroupLabel,
  PrCheckboxGroupValidation,
} from 'ngx-primer/checkbox-group';
import { PrFormControl, PrFormControlLabel } from 'ngx-primer/form-control';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs; examples with form state add the relevant class members below it.
// The texts follow the Reference Stories, so the Reference Comparison lines up.

const GROUP = [
  PrCheckboxGroup,
  PrCheckboxGroupLabel,
  PrFormControl,
  PrFormControlLabel,
  PrCheckbox,
];

/** The three Form Controls of Primer React's feature stories: the first two checked. */
const choices = `  <pr-form-control>
    <input type="checkbox" prCheckbox value="one" checked />
    <label prFormControlLabel>Choice one</label>
  </pr-form-control>
  <pr-form-control>
    <input type="checkbox" prCheckbox value="two" checked />
    <label prFormControlLabel>Choice two</label>
  </pr-form-control>
  <pr-form-control>
    <input type="checkbox" prCheckbox value="three" />
    <label prFormControlLabel>Choice three</label>
  </pr-form-control>`;

// As in the Reference Story, the first Checkbox is required on its own.
const defaultTemplate = `<pr-checkbox-group>
  <pr-checkbox-group-label>Choices</pr-checkbox-group-label>
  <pr-form-control>
    <input type="checkbox" prCheckbox value="one" checked required />
    <label prFormControlLabel>Choice one</label>
  </pr-form-control>
  <pr-form-control>
    <input type="checkbox" prCheckbox value="two" checked />
    <label prFormControlLabel>Choice two</label>
  </pr-form-control>
  <pr-form-control>
    <input type="checkbox" prCheckbox value="three" />
    <label prFormControlLabel>Choice three</label>
  </pr-form-control>
</pr-checkbox-group>`;
@Component({
  selector: 'app-checkbox-group-default-example',
  imports: [GROUP],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxGroupDefaultExample {}

const captionTemplate = `<pr-checkbox-group>
  <pr-checkbox-group-label>Choices</pr-checkbox-group-label>
  <pr-checkbox-group-caption>Caption</pr-checkbox-group-caption>
${choices}
</pr-checkbox-group>`;
@Component({
  selector: 'app-checkbox-group-caption-example',
  imports: [GROUP, PrCheckboxGroupCaption],
  template: captionTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxGroupCaptionExample {}

const errorTemplate = `<pr-checkbox-group>
  <pr-checkbox-group-label>Choices</pr-checkbox-group-label>
${choices}
  <pr-checkbox-group-validation variant="error">Something went wrong</pr-checkbox-group-validation>
</pr-checkbox-group>`;
@Component({
  selector: 'app-checkbox-group-error-example',
  imports: [GROUP, PrCheckboxGroupValidation],
  template: errorTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxGroupErrorExample {}

const successTemplate = `<pr-checkbox-group>
  <pr-checkbox-group-label>Choices</pr-checkbox-group-label>
${choices}
  <pr-checkbox-group-validation variant="success">Great job!</pr-checkbox-group-validation>
</pr-checkbox-group>`;
@Component({
  selector: 'app-checkbox-group-success-example',
  imports: [GROUP, PrCheckboxGroupValidation],
  template: successTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxGroupSuccessExample {}

const visuallyHiddenLabelTemplate = `<pr-checkbox-group>
  <pr-checkbox-group-label visuallyHidden>Choices</pr-checkbox-group-label>
${choices}
</pr-checkbox-group>`;
@Component({
  selector: 'app-checkbox-group-visually-hidden-label-example',
  imports: [GROUP],
  template: visuallyHiddenLabelTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxGroupVisuallyHiddenLabelExample {}

// The heading's look follows the Reference Story.
const externalLabelTemplate = `<div
  id="checkbox-choice-heading"
  style="border-bottom: var(--borderWidth-default) solid var(--borderColor-default);
    padding-bottom: var(--base-size-8); margin-bottom: var(--base-size-16);
    font-size: var(--text-title-size-medium)"
>
  External label
</div>
<pr-checkbox-group aria-labelledby="checkbox-choice-heading">
  <pr-form-control>
    <input type="checkbox" prCheckbox />
    <label prFormControlLabel>Choice one</label>
  </pr-form-control>
  <pr-form-control>
    <input type="checkbox" prCheckbox />
    <label prFormControlLabel>Choice two</label>
  </pr-form-control>
  <pr-form-control>
    <input type="checkbox" prCheckbox />
    <label prFormControlLabel>Choice three</label>
  </pr-form-control>
</pr-checkbox-group>`;
@Component({
  selector: 'app-checkbox-group-external-label-example',
  imports: [PrCheckboxGroup, PrFormControl, PrFormControlLabel, PrCheckbox],
  template: externalLabelTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxGroupExternalLabelExample {}

const requiredTemplate = `<pr-checkbox-group required>
  <pr-checkbox-group-label>Choices</pr-checkbox-group-label>
${choices}
</pr-checkbox-group>`;
@Component({
  selector: 'app-checkbox-group-required-example',
  imports: [GROUP],
  template: requiredTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxGroupRequiredExample {}

const disabledTemplate = `<pr-checkbox-group disabled>
  <pr-checkbox-group-label>Choices</pr-checkbox-group-label>
${choices}
</pr-checkbox-group>`;
@Component({
  selector: 'app-checkbox-group-disabled-example',
  imports: [GROUP],
  template: disabledTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxGroupDisabledExample {}

const reactiveFormsTemplate = `<pr-checkbox-group [formGroup]="notifications">
  <pr-checkbox-group-label>Notifications</pr-checkbox-group-label>
  <pr-checkbox-group-caption>Where we tell you about new activity</pr-checkbox-group-caption>
  <pr-form-control>
    <input type="checkbox" prCheckbox formControlName="email" />
    <label prFormControlLabel>Email</label>
  </pr-form-control>
  <pr-form-control>
    <input type="checkbox" prCheckbox formControlName="web" />
    <label prFormControlLabel>Web and mobile</label>
  </pr-form-control>
  @if (noneSelected()) {
    <pr-checkbox-group-validation variant="error">Choose at least one</pr-checkbox-group-validation>
  }
</pr-checkbox-group>`;
const reactiveFormsClass = `readonly notifications = new FormGroup({
  email: new FormControl(true),
  web: new FormControl(false),
});
readonly value = toSignal(this.notifications.valueChanges, {
  initialValue: this.notifications.value,
});
readonly noneSelected = computed(() => !this.value().email && !this.value().web);`;
@Component({
  selector: 'app-checkbox-group-reactive-forms-example',
  imports: [GROUP, PrCheckboxGroupCaption, PrCheckboxGroupValidation, ReactiveFormsModule],
  template: reactiveFormsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxGroupReactiveFormsExample {
  readonly notifications = new FormGroup({
    email: new FormControl(true),
    web: new FormControl(false),
  });
  readonly value = toSignal(this.notifications.valueChanges, {
    initialValue: this.notifications.value,
  });
  readonly noneSelected = computed(() => !this.value().email && !this.value().web);
}

const ngModelTemplate = `<pr-checkbox-group>
  <pr-checkbox-group-label>Merge methods</pr-checkbox-group-label>
  <pr-form-control>
    <input type="checkbox" prCheckbox [(ngModel)]="merge" />
    <label prFormControlLabel>Allow merge commits</label>
  </pr-form-control>
  <pr-form-control>
    <input type="checkbox" prCheckbox [(ngModel)]="squash" />
    <label prFormControlLabel>Allow squash merging</label>
  </pr-form-control>
  <pr-form-control>
    <input type="checkbox" prCheckbox [(ngModel)]="rebase" />
    <label prFormControlLabel>Allow rebase merging</label>
  </pr-form-control>
</pr-checkbox-group>`;
const ngModelClass = `merge = true;
squash = true;
rebase = false;`;
@Component({
  selector: 'app-checkbox-group-ng-model-example',
  imports: [GROUP, FormsModule],
  template: ngModelTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxGroupNgModelExample {
  merge = true;
  squash = true;
  rebase = false;
}

const signalFormsTemplate = `<pr-checkbox-group>
  <pr-checkbox-group-label>Features</pr-checkbox-group-label>
  <pr-form-control>
    <input type="checkbox" prCheckbox [formField]="repository.wikis" />
    <label prFormControlLabel>Wikis</label>
  </pr-form-control>
  <pr-form-control>
    <input type="checkbox" prCheckbox [formField]="repository.issues" />
    <label prFormControlLabel>Issues</label>
  </pr-form-control>
  <pr-form-control>
    <input type="checkbox" prCheckbox [formField]="repository.discussions" />
    <label prFormControlLabel>Discussions</label>
  </pr-form-control>
</pr-checkbox-group>`;
const signalFormsClass = `readonly model = signal({ wikis: false, issues: true, discussions: true });
readonly repository = form(this.model);`;
@Component({
  selector: 'app-checkbox-group-signal-forms-example',
  imports: [GROUP, FormField],
  template: signalFormsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxGroupSignalFormsExample {
  readonly model = signal({ wikis: false, issues: true, discussions: true });
  readonly repository = form(this.model);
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
      component: CheckboxGroupDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-checkboxgroup--default',
    },
    {
      id: 'caption',
      title: 'With a Caption',
      component: CheckboxGroupCaptionExample,
      code: captionTemplate,
      referenceStory: 'components-checkboxgroup-features--caption',
    },
    {
      id: 'error',
      title: 'Error',
      component: CheckboxGroupErrorExample,
      code: errorTemplate,
      referenceStory: 'components-checkboxgroup-features--error',
    },
    {
      id: 'success',
      title: 'Success',
      component: CheckboxGroupSuccessExample,
      code: successTemplate,
      referenceStory: 'components-checkboxgroup-features--success',
    },
    {
      id: 'visually-hidden-label',
      title: 'Visually hidden label',
      component: CheckboxGroupVisuallyHiddenLabelExample,
      code: visuallyHiddenLabelTemplate,
      referenceStory: 'components-checkboxgroup-features--visually-hidden-label',
    },
    {
      id: 'external-label',
      title: 'Labelled by another element',
      component: CheckboxGroupExternalLabelExample,
      code: externalLabelTemplate,
      referenceStory: 'components-checkboxgroup-features--with-external-label',
    },
    {
      id: 'required',
      title: 'Required',
      component: CheckboxGroupRequiredExample,
      code: requiredTemplate,
    },
    {
      id: 'disabled',
      title: 'Disabled',
      component: CheckboxGroupDisabledExample,
      code: disabledTemplate,
    },
    {
      id: 'reactive-forms',
      title: 'With Reactive Forms',
      component: CheckboxGroupReactiveFormsExample,
      code: withClass(reactiveFormsTemplate, reactiveFormsClass),
    },
    {
      id: 'ng-model',
      title: 'With Template-driven Forms',
      component: CheckboxGroupNgModelExample,
      code: withClass(ngModelTemplate, ngModelClass),
    },
    {
      id: 'signal-forms',
      title: 'With Signal Forms',
      component: CheckboxGroupSignalFormsExample,
      code: withClass(signalFormsTemplate, signalFormsClass),
    },
  ],
  accessibility: [
    'The CheckboxGroup is a `<fieldset>`, and its label part is the legend: screen readers announce the group and its name when focus enters it. Every group needs a label. Prefer a visible one; `visuallyHidden` keeps it for screen readers only, and `aria-labelledby` names the group after another element, such as a heading.',
    'The group only groups: every Checkbox keeps its own value and binds it with Reactive Forms, Template-driven Forms, or Signal Forms. Put every Checkbox in a [Form Control](/components/form-control) with its own label, which also enlarges the area people can click.',
    "The Caption and the Validation Message describe the group through `aria-describedby`, as primer.style asks. Primer React puts both into the legend instead, which makes them part of the group's name and needs a second, hidden copy of the Validation Message; ours is rendered once, where people see it.",
    'ARIA does not support `aria-invalid` on a group, so an error Validation Message marks every Checkbox in the group invalid (`aria-invalid="true"`) instead: screen readers say so on each Checkbox, and the group\'s description says why. A RadioGroup, whose role supports it, carries `aria-invalid` itself.',
    'A required group means that at least one Checkbox has to be checked. It shows `*` after its label and adds ", required" for screen readers (the Built-in string `checkboxGroup.requiredSrText`); the Checkboxes themselves are not required. Validate the selection yourself and explain a problem in the Validation Message.',
    'The Form Controls are stacked 8px apart, so that each 16-pixel Checkbox keeps the 24 by 24 pixel target WCAG 2.2 asks for (2.5.8).',
    "See Primer's [CheckboxGroup accessibility guidance](https://primer.style/product/components/checkbox-group/accessibility/).",
  ],
};
