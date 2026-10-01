import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import {
  PrFormControl,
  PrFormControlLabel,
  PrFormControlValidation,
} from 'ngx-primer/form-control';
import { PrTextInput } from 'ngx-primer/text-input';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs. Ids are unique across all examples, which share the Component page.
// Every example puts the TextInput in a Form Control, which is how apps label it.

const FIELD = [PrFormControl, PrFormControlLabel, PrTextInput];

const defaultTemplate = `<pr-form-control>
  <label prFormControlLabel>Name</label>
  <input prTextInput />
</pr-form-control>`;
@Component({
  selector: 'app-text-input-default-example',
  imports: [FIELD],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputDefaultExample {}

const smallTemplate = `<pr-form-control>
  <label prFormControlLabel>Name</label>
  <input prTextInput size="small" />
</pr-form-control>`;
@Component({
  selector: 'app-text-input-small-example',
  imports: [FIELD],
  template: smallTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputSmallExample {}

const largeTemplate = `<pr-form-control>
  <label prFormControlLabel>Name</label>
  <input prTextInput size="large" />
</pr-form-control>`;
@Component({
  selector: 'app-text-input-large-example',
  imports: [FIELD],
  template: largeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputLargeExample {}

const blockTemplate = `<pr-form-control>
  <label prFormControlLabel>Name</label>
  <input prTextInput block />
</pr-form-control>`;
@Component({
  selector: 'app-text-input-block-example',
  imports: [FIELD],
  template: blockTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputBlockExample {}

const placeholderTemplate = `<pr-form-control>
  <label prFormControlLabel>Email</label>
  <input prTextInput type="email" placeholder="octocat@github.com" />
</pr-form-control>`;
@Component({
  selector: 'app-text-input-placeholder-example',
  imports: [FIELD],
  template: placeholderTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputPlaceholderExample {}

const errorTemplate = `<pr-form-control>
  <label prFormControlLabel>Name</label>
  <input prTextInput />
  <pr-form-control-validation variant="error">Name cannot be empty</pr-form-control-validation>
</pr-form-control>`;
@Component({
  selector: 'app-text-input-error-example',
  imports: [FIELD, PrFormControlValidation],
  template: errorTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputErrorExample {}

const successTemplate = `<pr-form-control>
  <label prFormControlLabel>Username</label>
  <input prTextInput value="monalisa" />
  <pr-form-control-validation variant="success">monalisa is available</pr-form-control-validation>
</pr-form-control>`;
@Component({
  selector: 'app-text-input-success-example',
  imports: [FIELD, PrFormControlValidation],
  template: successTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputSuccessExample {}

const disabledTemplate = `<pr-form-control>
  <label prFormControlLabel>Name</label>
  <input prTextInput value="monalisa" disabled />
</pr-form-control>`;
@Component({
  selector: 'app-text-input-disabled-example',
  imports: [FIELD],
  template: disabledTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputDisabledExample {}

const contrastTemplate = `<pr-form-control>
  <label prFormControlLabel>Name</label>
  <input prTextInput contrast />
</pr-form-control>`;
@Component({
  selector: 'app-text-input-contrast-example',
  imports: [FIELD],
  template: contrastTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputContrastExample {}

const monospaceTemplate = `<pr-form-control>
  <label prFormControlLabel>Commit SHA</label>
  <input prTextInput value="3a2f9c1" monospace />
</pr-form-control>`;
@Component({
  selector: 'app-text-input-monospace-example',
  imports: [FIELD],
  template: monospaceTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputMonospaceExample {}

const signalFormsTemplate = `<pr-form-control>
  <label prFormControlLabel>Repository name</label>
  <input prTextInput [formField]="repository.name" />
  @if (repository.name().touched() && repository.name().invalid()) {
    <pr-form-control-validation variant="error">
      Repository name cannot be empty
    </pr-form-control-validation>
  }
</pr-form-control>`;
@Component({
  selector: 'app-text-input-signal-forms-example',
  imports: [FIELD, PrFormControlValidation, FormField],
  template: signalFormsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputSignalFormsExample {
  readonly model = signal({ name: 'ngx-primer' });
  readonly repository = form(this.model, (path) => {
    required(path.name);
  });
}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: TextInputDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-textinput--default',
    },
    {
      id: 'small',
      title: 'Small',
      component: TextInputSmallExample,
      code: smallTemplate,
      referenceStory: 'components-textinput-features--small',
    },
    {
      id: 'large',
      title: 'Large',
      component: TextInputLargeExample,
      code: largeTemplate,
      referenceStory: 'components-textinput-features--large',
    },
    {
      id: 'block',
      title: 'Block',
      component: TextInputBlockExample,
      code: blockTemplate,
      referenceStory: 'components-textinput-features--block',
    },
    {
      id: 'placeholder',
      title: 'Placeholder',
      component: TextInputPlaceholderExample,
      code: placeholderTemplate,
    },
    {
      id: 'error',
      title: 'Error',
      component: TextInputErrorExample,
      code: errorTemplate,
      referenceStory: 'components-textinput-features--error',
    },
    {
      id: 'success',
      title: 'Success',
      component: TextInputSuccessExample,
      code: successTemplate,
      referenceStory: 'components-textinput-features--success',
    },
    {
      id: 'disabled',
      title: 'Disabled',
      component: TextInputDisabledExample,
      code: disabledTemplate,
      referenceStory: 'components-textinput-features--disabled',
    },
    {
      id: 'contrast',
      title: 'Contrast',
      component: TextInputContrastExample,
      code: contrastTemplate,
    },
    {
      id: 'monospace',
      title: 'Monospace',
      component: TextInputMonospaceExample,
      code: monospaceTemplate,
    },
    {
      id: 'signal-forms',
      title: 'With Signal Forms',
      component: TextInputSignalFormsExample,
      code: signalFormsTemplate,
    },
  ],
  accessibility: [
    '`prTextInput` styles a native `<input>` and leaves its semantics alone: its role, keyboard behavior, `type`, `required`, `disabled`, and `autocomplete` work as on any input. Reactive Forms (`formControlName`, `[formControl]`), Template-driven Forms (`ngModel`), and Signal Forms (`[formField]`) bind it directly.',
    'Every TextInput needs a label. Put it in a [Form Control](/components/form-control) with a visible `<label prFormControlLabel>`; it wires the label, Caption, and Validation Message to the input. A placeholder is not a label: it disappears as soon as someone types and often has too little contrast to read.',
    '`validationStatus="error"` sets `aria-invalid="true"`, and both states change the border color. Inside a Form Control, the Validation Message sets the status and describes the input. Color alone does not explain anything, so outside a Form Control describe the problem or the success in text and connect it with `aria-describedby`.',
    'A disabled input cannot be focused, so people using a keyboard or screen reader may not find it or learn why it is unavailable. Prefer keeping it enabled and explaining what is wrong.',
    '`size` sets the Size, as in Primer React. It takes the place of the native `size` attribute; set the width with CSS or `block` instead.',
    "See Primer's [TextInput accessibility guidance](https://primer.style/product/components/text-input/accessibility/).",
  ],
};
