import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { PrTextInput } from 'ngx-primer/text-input';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs. Ids are unique across all examples, which share the Component page.
// The labels wrap their inputs until the Form Control exists.

const defaultTemplate = `<label>Name <input prTextInput /></label>`;
@Component({
  selector: 'app-text-input-default-example',
  imports: [PrTextInput],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputDefaultExample {}

const smallTemplate = `<label>Name <input prTextInput size="small" /></label>`;
@Component({
  selector: 'app-text-input-small-example',
  imports: [PrTextInput],
  template: smallTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputSmallExample {}

const largeTemplate = `<label>Name <input prTextInput size="large" /></label>`;
@Component({
  selector: 'app-text-input-large-example',
  imports: [PrTextInput],
  template: largeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputLargeExample {}

const blockTemplate = `<label>Name <input prTextInput block /></label>`;
@Component({
  selector: 'app-text-input-block-example',
  imports: [PrTextInput],
  template: blockTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputBlockExample {}

const placeholderTemplate = `<label>
  Email
  <input prTextInput type="email" placeholder="octocat@github.com" />
</label>`;
@Component({
  selector: 'app-text-input-placeholder-example',
  imports: [PrTextInput],
  template: placeholderTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputPlaceholderExample {}

const errorTemplate = `<label>
  Name
  <input prTextInput validationStatus="error" aria-describedby="text-input-error-message" />
</label>
<p id="text-input-error-message">Name cannot be empty</p>`;
@Component({
  selector: 'app-text-input-error-example',
  imports: [PrTextInput],
  template: errorTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputErrorExample {}

const successTemplate = `<label>
  Username
  <input prTextInput value="monalisa" validationStatus="success" aria-describedby="text-input-success-message" />
</label>
<p id="text-input-success-message">monalisa is available</p>`;
@Component({
  selector: 'app-text-input-success-example',
  imports: [PrTextInput],
  template: successTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputSuccessExample {}

const disabledTemplate = `<label>Name <input prTextInput value="monalisa" disabled /></label>`;
@Component({
  selector: 'app-text-input-disabled-example',
  imports: [PrTextInput],
  template: disabledTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputDisabledExample {}

const contrastTemplate = `<label>Name <input prTextInput contrast /></label>`;
@Component({
  selector: 'app-text-input-contrast-example',
  imports: [PrTextInput],
  template: contrastTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputContrastExample {}

const monospaceTemplate = `<label>Commit SHA <input prTextInput value="3a2f9c1" monospace /></label>`;
@Component({
  selector: 'app-text-input-monospace-example',
  imports: [PrTextInput],
  template: monospaceTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputMonospaceExample {}

const signalFormsTemplate = `<label>
  Repository name
  <input
    prTextInput
    [formField]="repository.name"
    [validationStatus]="repository.name().touched() && repository.name().invalid() ? 'error' : undefined"
  />
</label>`;
@Component({
  selector: 'app-text-input-signal-forms-example',
  imports: [PrTextInput, FormField],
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
    'Every TextInput needs a label. Prefer a visible `<label>`; use `aria-label` only where the purpose is clear from the context. A placeholder is not a label: it disappears as soon as someone types and often has too little contrast to read.',
    '`validationStatus="error"` sets `aria-invalid="true"`, and both states change the border color. Color alone does not explain anything, so describe the problem or the success in text and connect it with `aria-describedby`.',
    'A disabled input cannot be focused, so people using a keyboard or screen reader may not find it or learn why it is unavailable. Prefer keeping it enabled and explaining what is wrong.',
    '`size` sets the Size, as in Primer React. It takes the place of the native `size` attribute; set the width with CSS or `block` instead.',
    "See Primer's [TextInput accessibility guidance](https://primer.style/product/components/text-input/accessibility/).",
  ],
};
