import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import {
  PrFormControl,
  PrFormControlCaption,
  PrFormControlLabel,
  PrFormControlValidation,
} from 'ngx-primer/form-control';
import { PrSelect } from 'ngx-primer/select';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs; examples with form state add the relevant class members below it.
// Examples with a Reference Story use its texts, so the Reference Comparison lines up.

const FIELD = [PrFormControl, PrFormControlLabel, PrSelect];

function withClass(template: string, members: string): string {
  return `${template}\n\n// In the component class:\n${members}`;
}

/** The options of Primer React's Select stories. */
const CHOICES = `<option value="one">Choice one</option>
    <option value="two">Choice two</option>
    <option value="three">Choice three</option>
    <option value="four">Choice four</option>
    <option value="five">Choice five</option>
    <option value="six">Choice six</option>`;

/** A Form Control with the label "Default label" around a Select with `CHOICES`. */
function choiceTemplate(attributes: string, after = ''): string {
  return `<pr-form-control>
  <label prFormControlLabel>Default label</label>
  <select prSelect${attributes}>
    ${CHOICES}
  </select>${after ? `\n  ${after}` : ''}
</pr-form-control>`;
}

const defaultTemplate = choiceTemplate('');
@Component({
  selector: 'app-select-default-example',
  imports: [FIELD],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SelectDefaultExample {}

const placeholderTemplate = choiceTemplate(' placeholder="No choice selected"');
@Component({
  selector: 'app-select-placeholder-example',
  imports: [FIELD],
  template: placeholderTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SelectPlaceholderExample {}

const requiredTemplate = `<pr-form-control>
  <label prFormControlLabel>Visibility</label>
  <select prSelect placeholder="Choose a visibility" [formControl]="visibility">
    <option value="public">Public</option>
    <option value="internal">Internal</option>
    <option value="private">Private</option>
  </select>
  <pr-form-control-caption>Once chosen, the placeholder cannot be chosen again</pr-form-control-caption>
</pr-form-control>`;
const requiredClass = `readonly visibility = new FormControl<string | null>(null, Validators.required);`;
@Component({
  selector: 'app-select-required-example',
  imports: [FIELD, PrFormControlCaption, ReactiveFormsModule],
  template: requiredTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SelectRequiredExample {
  readonly visibility = new FormControl<string | null>(null, Validators.required);
}

const groupsTemplate = `<pr-form-control>
  <label prFormControlLabel>Default label</label>
  <select prSelect>
    <optgroup label="Group one">
      <option value="one">Choice one</option>
      <option value="two">Choice two</option>
      <option value="three">Choice three</option>
      <option value="four">Choice four</option>
    </optgroup>
    <optgroup disabled label="Group two">
      <option value="five">Choice five</option>
      <option value="six">Choice six</option>
    </optgroup>
  </select>
</pr-form-control>`;
@Component({
  selector: 'app-select-groups-example',
  imports: [FIELD],
  template: groupsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SelectGroupsExample {}

const smallTemplate = choiceTemplate(' size="small"');
@Component({
  selector: 'app-select-small-example',
  imports: [FIELD],
  template: smallTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SelectSmallExample {}

const largeTemplate = choiceTemplate(' size="large"');
@Component({
  selector: 'app-select-large-example',
  imports: [FIELD],
  template: largeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SelectLargeExample {}

const blockTemplate = choiceTemplate(' block');
@Component({
  selector: 'app-select-block-example',
  imports: [FIELD],
  template: blockTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SelectBlockExample {}

const disabledTemplate = choiceTemplate(' disabled');
@Component({
  selector: 'app-select-disabled-example',
  imports: [FIELD],
  template: disabledTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SelectDisabledExample {}

const errorTemplate = choiceTemplate(
  '',
  '<pr-form-control-validation variant="error">Something went wrong</pr-form-control-validation>',
);
@Component({
  selector: 'app-select-error-example',
  imports: [FIELD, PrFormControlValidation],
  template: errorTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SelectErrorExample {}

const successTemplate = choiceTemplate(
  '',
  '<pr-form-control-validation variant="success">Success</pr-form-control-validation>',
);
@Component({
  selector: 'app-select-success-example',
  imports: [FIELD, PrFormControlValidation],
  template: successTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SelectSuccessExample {}

const signalFormsTemplate = `<pr-form-control>
  <label prFormControlLabel>License</label>
  <select prSelect placeholder="Choose a license" [formField]="repository.license">
    <option value="mit">MIT License</option>
    <option value="apache-2.0">Apache License 2.0</option>
    <option value="gpl-3.0">GNU GPLv3</option>
  </select>
  @if (repository.license().touched() && repository.license().invalid()) {
    <pr-form-control-validation variant="error">Choose a license</pr-form-control-validation>
  }
</pr-form-control>`;
const signalFormsClass = `readonly model = signal({ license: '' });
readonly repository = form(this.model, (path) => {
  required(path.license);
});`;
@Component({
  selector: 'app-select-signal-forms-example',
  imports: [FIELD, PrFormControlValidation, FormField],
  template: signalFormsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SelectSignalFormsExample {
  readonly model = signal({ license: '' });
  readonly repository = form(this.model, (path) => {
    required(path.license);
  });
}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: SelectDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-select--default',
    },
    {
      id: 'placeholder',
      title: 'Placeholder',
      component: SelectPlaceholderExample,
      code: placeholderTemplate,
      referenceStory: 'components-select-features--with-placeholder-option',
    },
    {
      id: 'required',
      title: 'Placeholder in a required Select (Reactive Forms)',
      component: SelectRequiredExample,
      code: withClass(requiredTemplate, requiredClass),
    },
    {
      id: 'groups',
      title: 'Option groups',
      component: SelectGroupsExample,
      code: groupsTemplate,
      referenceStory: 'components-select-features--with-option-groups',
    },
    {
      id: 'small',
      title: 'Small',
      component: SelectSmallExample,
      code: smallTemplate,
      referenceStory: 'components-select-features--small',
    },
    {
      id: 'large',
      title: 'Large',
      component: SelectLargeExample,
      code: largeTemplate,
      referenceStory: 'components-select-features--large',
    },
    {
      id: 'block',
      title: 'Block',
      component: SelectBlockExample,
      fullWidth: true,
      code: blockTemplate,
      referenceStory: 'components-select-features--block',
    },
    {
      id: 'disabled',
      title: 'Disabled',
      component: SelectDisabledExample,
      code: disabledTemplate,
      referenceStory: 'components-select-features--disabled',
    },
    {
      id: 'error',
      title: 'Error',
      component: SelectErrorExample,
      code: errorTemplate,
      referenceStory: 'components-select-features--error',
    },
    {
      id: 'success',
      title: 'Success',
      component: SelectSuccessExample,
      code: successTemplate,
      referenceStory: 'components-select-features--success',
    },
    {
      id: 'signal-forms',
      title: 'With Signal Forms',
      component: SelectSignalFormsExample,
      code: withClass(signalFormsTemplate, signalFormsClass),
    },
  ],
  accessibility: [
    '`prSelect` styles a native `<select>` and leaves its semantics alone: its role, keyboard behavior, the native option list, `required`, and `disabled` work as on any select. Reactive Forms (`formControlName`, `[formControl]`, also with `[ngValue]` options), Template-driven Forms (`ngModel`), and Signal Forms (`[formField]`) bind it directly. `multiple` is not supported, as in Primer React.',
    'Every Select needs a label. Put it in a [Form Control](/components/form-control) with a visible `<label prFormControlLabel>`; it wires the label, Caption, and Validation Message to the select.',
    '`placeholder` adds a first option with the value `""`, selected while there is no choice: also while a form value is `null` or matches no option. As in Primer React, a required Select (the `required` attribute, a required validator, or Signal Forms\' `required()`) disables and hides that option, so once a value is chosen the placeholder cannot be chosen again; with the native `required` attribute, the browser also reports the select as missing a value while the placeholder shows. An optional Select keeps the placeholder selectable, as a way back to "no choice". Unlike Primer React, a required Select shows its placeholder before the first choice too (Primer React selects the first real option there).',
    'As in Primer React, the Select always has `aria-invalid`: `true` while its validation status is `error` (also from an error Validation Message in its Form Control), `false` otherwise. Explain the error in text, e.g. in the Validation Message: the red border alone does not.',
    '`size` sets the Size, as in Primer React. It takes the place of the native `size` attribute, which would turn the select into a list box.',
    "The Select writes `id`, `aria-describedby`, `aria-invalid`, and `aria-required` itself. Add your own description ids with `aria-describedby`, as a static attribute or bound as `[aria-describedby]`; they come after the ids of the Form Control's Validation Message and Caption. A static `aria-invalid` or `aria-required` is read once, when the Select is created: for a state that changes, use `validationStatus`, `required`, or the form binding. Never bind `[attr.aria-describedby]`, `[attr.aria-invalid]`, or `[attr.aria-required]`: the Select overwrites them.",
    "See Primer's [Select accessibility guidance](https://primer.style/product/components/select/accessibility/).",
  ],
};
