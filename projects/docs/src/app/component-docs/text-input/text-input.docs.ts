import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import {
  PrFormControl,
  PrFormControlLabel,
  PrFormControlValidation,
} from 'ngx-primer/form-control';
import { PrIconButton } from 'ngx-primer/icon-button';
import { CalendarIcon, SearchIcon, XCircleFillIcon } from 'ngx-primer/octicons';
import { PrTextInput, PrTextInputFrame } from 'ngx-primer/text-input';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs; examples with class state add the relevant class members below it.
// Ids are unique across all examples, which share the Component page.
// Every example puts the TextInput in a Form Control, which is how apps label it.

const FIELD = [PrFormControl, PrFormControlLabel, PrTextInput];
const FRAMED_FIELD = [FIELD, PrTextInputFrame];

function withClass(template: string, members: string): string {
  return `${template}\n\n// In the component class:\n${members}`;
}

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

// The `<pr-text-input>` Frame: Leading Visual, Trailing Visual, and Trailing Action.

const leadingVisualTemplate = `<pr-form-control>
  <label prFormControlLabel>Search</label>
  <pr-text-input [leadingVisual]="SearchIcon">
    <input prTextInput />
  </pr-text-input>
</pr-form-control>`;
const searchIconClass = `// import { SearchIcon } from 'ngx-primer/octicons';
protected readonly SearchIcon = SearchIcon;`;
@Component({
  selector: 'app-text-input-leading-visual-example',
  imports: [FRAMED_FIELD],
  template: leadingVisualTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputLeadingVisualExample {
  protected readonly SearchIcon = SearchIcon;
}

const trailingVisualTemplate = `<pr-form-control>
  <label prFormControlLabel>Due date</label>
  <pr-text-input [trailingVisual]="CalendarIcon">
    <input prTextInput />
  </pr-text-input>
</pr-form-control>`;
const trailingVisualClass = `// import { CalendarIcon } from 'ngx-primer/octicons';
protected readonly CalendarIcon = CalendarIcon;`;
@Component({
  selector: 'app-text-input-trailing-visual-example',
  imports: [FRAMED_FIELD],
  template: trailingVisualTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputTrailingVisualExample {
  protected readonly CalendarIcon = CalendarIcon;
}

/**
 * A search field whose Trailing Action clears it. `sizeAttribute` is `''` or e.g. ` size="small"`.
 * (A single return statement, so that the compiler can evaluate the template statically.)
 */
function searchTemplate(sizeAttribute: string): string {
  return `<pr-form-control>
  <label prFormControlLabel>Search</label>
  <pr-text-input [leadingVisual]="SearchIcon">
    <input prTextInput${sizeAttribute} [formControl]="query" />
    @if (query.value) {
      <button prIconButton type="button" variant="invisible" size="small"
        [icon]="XCircleFillIcon" aria-label="Clear search" (click)="query.setValue('')"></button>
    }
  </pr-text-input>
</pr-form-control>`;
}
const searchClass = `// import { SearchIcon, XCircleFillIcon } from 'ngx-primer/octicons';
protected readonly SearchIcon = SearchIcon;
protected readonly XCircleFillIcon = XCircleFillIcon;
readonly query = new FormControl('primer');`;

/** Class members of the search examples. */
abstract class SearchExample {
  protected readonly SearchIcon = SearchIcon;
  protected readonly XCircleFillIcon = XCircleFillIcon;
  readonly query = new FormControl('primer');
}

const trailingActionTemplate = searchTemplate('');
@Component({
  selector: 'app-text-input-trailing-action-example',
  imports: [FRAMED_FIELD, PrIconButton, ReactiveFormsModule],
  template: trailingActionTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputTrailingActionExample extends SearchExample {}

const visualsSmallTemplate = searchTemplate(' size="small"');
@Component({
  selector: 'app-text-input-visuals-small-example',
  imports: [FRAMED_FIELD, PrIconButton, ReactiveFormsModule],
  template: visualsSmallTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputVisualsSmallExample extends SearchExample {}

const visualsLargeTemplate = searchTemplate(' size="large"');
@Component({
  selector: 'app-text-input-visuals-large-example',
  imports: [FRAMED_FIELD, PrIconButton, ReactiveFormsModule],
  template: visualsLargeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputVisualsLargeExample extends SearchExample {}

const visualsErrorTemplate = `<pr-form-control>
  <label prFormControlLabel>Search</label>
  <pr-text-input [leadingVisual]="SearchIcon">
    <input prTextInput />
  </pr-text-input>
  <pr-form-control-validation variant="error">Enter a search term</pr-form-control-validation>
</pr-form-control>`;
@Component({
  selector: 'app-text-input-visuals-error-example',
  imports: [FRAMED_FIELD, PrFormControlValidation],
  template: visualsErrorTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextInputVisualsErrorExample {
  protected readonly SearchIcon = SearchIcon;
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
      fullWidth: true,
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
    {
      id: 'leading-visual',
      title: 'With a Leading Visual',
      component: TextInputLeadingVisualExample,
      code: withClass(leadingVisualTemplate, searchIconClass),
    },
    {
      id: 'trailing-visual',
      title: 'With a Trailing Visual',
      component: TextInputTrailingVisualExample,
      code: withClass(trailingVisualTemplate, trailingVisualClass),
    },
    {
      id: 'trailing-action',
      title: 'With a Trailing Action',
      component: TextInputTrailingActionExample,
      code: withClass(trailingActionTemplate, searchClass),
    },
    {
      id: 'visuals-small',
      title: 'Small, with visuals',
      component: TextInputVisualsSmallExample,
      code: withClass(visualsSmallTemplate, searchClass),
    },
    {
      id: 'visuals-large',
      title: 'Large, with visuals',
      component: TextInputVisualsLargeExample,
      code: withClass(visualsLargeTemplate, searchClass),
    },
    {
      id: 'visuals-error',
      title: 'Error, with visuals',
      component: TextInputVisualsErrorExample,
      code: withClass(visualsErrorTemplate, searchIconClass),
    },
  ],
  accessibility: [
    '`prTextInput` styles a native `<input>` and leaves its semantics alone: its role, keyboard behavior, `type`, `required`, `disabled`, and `autocomplete` work as on any input. Reactive Forms (`formControlName`, `[formControl]`), Template-driven Forms (`ngModel`), and Signal Forms (`[formField]`) bind it directly.',
    'Every TextInput needs a label. Put it in a [Form Control](/components/form-control) with a visible `<label prFormControlLabel>`; it wires the label, Caption, and Validation Message to the input. A placeholder is not a label: it disappears as soon as someone types and often has too little contrast to read.',
    '`validationStatus="error"` sets `aria-invalid="true"`, and both states change the border color. Inside a Form Control, the Validation Message sets the status and describes the input. Color alone does not explain anything, so outside a Form Control describe the problem or the success in text and connect it with `aria-describedby`.',
    'A disabled input cannot be focused, so people using a keyboard or screen reader may not find it or learn why it is unavailable. Prefer keeping it enabled and explaining what is wrong.',
    '`size` sets the Size, as in Primer React. It takes the place of the native `size` attribute; set the width with CSS or `block` instead.',
    'In a `<pr-text-input>` Frame, the Leading Visual and Trailing Visual are decorative: screen readers skip them. Put anything people need to know, such as a unit or a format, in the label or a Caption.',
    'The Trailing Action is an IconButton with an `aria-label` that names what it does, e.g. "Clear search". It follows the input in the tab order and works with Enter and Space. Give it `type="button"`, so that it does not submit a form around it. A click anywhere in the Frame, also on the Trailing Action, moves focus to the input, as in Primer React: after clearing the field, people can type right away.',
    "The TextInput writes `id`, `aria-describedby`, `aria-invalid`, and `aria-required` itself. Add your own description ids with `aria-describedby`, as a static attribute or bound as `[aria-describedby]`; they come after the ids of the Form Control's Validation Message and Caption. A static `aria-invalid` or `aria-required` is read once, when the TextInput is created: for a state that changes, use `validationStatus`, `required`, or the form binding. Never bind `[attr.aria-describedby]`, `[attr.aria-invalid]`, or `[attr.aria-required]`: the TextInput overwrites them.",
    "See Primer's [TextInput accessibility guidance](https://primer.style/product/components/text-input/accessibility/).",
  ],
};
