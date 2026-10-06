import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import {
  PrFormControl,
  PrFormControlCaption,
  PrFormControlLabel,
  PrFormControlValidation,
} from 'ngx-primer/form-control';
import { PrTextarea } from 'ngx-primer/textarea';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs; examples with form state add the relevant class members below it.
// Examples with a Reference Story use its texts, so the Reference Comparison lines up.

const FIELD = [PrFormControl, PrFormControlLabel, PrTextarea];

function withClass(template: string, members: string): string {
  return `${template}\n\n// In the component class:\n${members}`;
}

const defaultTemplate = `<pr-form-control>
  <label prFormControlLabel>Default label</label>
  <textarea prTextarea></textarea>
</pr-form-control>`;
@Component({
  selector: 'app-textarea-default-example',
  imports: [FIELD],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextareaDefaultExample {}

const captionTemplate = `<pr-form-control>
  <label prFormControlLabel>Default label</label>
  <pr-form-control-caption>This is a caption</pr-form-control-caption>
  <textarea prTextarea></textarea>
</pr-form-control>`;
@Component({
  selector: 'app-textarea-caption-example',
  imports: [FIELD, PrFormControlCaption],
  template: captionTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextareaCaptionExample {}

const rowsTemplate = `<pr-form-control>
  <label prFormControlLabel>Default label</label>
  <textarea prTextarea rows="3"></textarea>
</pr-form-control>`;
@Component({
  selector: 'app-textarea-rows-example',
  imports: [FIELD],
  template: rowsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextareaRowsExample {}

const colsTemplate = `<pr-form-control>
  <label prFormControlLabel>Default label</label>
  <textarea prTextarea cols="60"></textarea>
</pr-form-control>`;
@Component({
  selector: 'app-textarea-cols-example',
  imports: [FIELD],
  template: colsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextareaColsExample {}

const resizeTemplate = `<div class="stack">
  <pr-form-control>
    <label prFormControlLabel>Resize in either direction (default)</label>
    <textarea prTextarea resize="both"></textarea>
  </pr-form-control>
  <pr-form-control>
    <label prFormControlLabel>No resize</label>
    <textarea prTextarea resize="none"></textarea>
  </pr-form-control>
  <pr-form-control>
    <label prFormControlLabel>Horizontal resize</label>
    <textarea prTextarea resize="horizontal"></textarea>
  </pr-form-control>
  <pr-form-control>
    <label prFormControlLabel>Vertical resize</label>
    <textarea prTextarea resize="vertical"></textarea>
  </pr-form-control>
</div>`;
@Component({
  selector: 'app-textarea-resize-example',
  imports: [FIELD],
  template: resizeTemplate,
  styles: `
    .stack {
      display: flex;
      flex-direction: column;
      gap: var(--stack-gap-normal);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextareaResizeExample {}

const autoSizeTemplate = `<pr-form-control>
  <label prFormControlLabel>Automatically growing textarea</label>
  <textarea prTextarea autoSize></textarea>
</pr-form-control>`;
@Component({
  selector: 'app-textarea-auto-size-example',
  imports: [FIELD],
  template: autoSizeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextareaAutoSizeExample {}

const blockTemplate = `<pr-form-control>
  <label prFormControlLabel>Default label</label>
  <textarea prTextarea block></textarea>
</pr-form-control>`;
@Component({
  selector: 'app-textarea-block-example',
  imports: [FIELD],
  template: blockTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextareaBlockExample {}

const disabledTemplate = `<pr-form-control>
  <label prFormControlLabel>Default label</label>
  <textarea prTextarea disabled></textarea>
</pr-form-control>`;
@Component({
  selector: 'app-textarea-disabled-example',
  imports: [FIELD],
  template: disabledTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextareaDisabledExample {}

const errorTemplate = `<pr-form-control>
  <label prFormControlLabel>Default label</label>
  <textarea prTextarea></textarea>
  <pr-form-control-validation variant="error">Something went wrong</pr-form-control-validation>
</pr-form-control>`;
@Component({
  selector: 'app-textarea-error-example',
  imports: [FIELD, PrFormControlValidation],
  template: errorTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextareaErrorExample {}

const successTemplate = `<pr-form-control>
  <label prFormControlLabel>Default label</label>
  <textarea prTextarea></textarea>
  <pr-form-control-validation variant="success">Success</pr-form-control-validation>
</pr-form-control>`;
@Component({
  selector: 'app-textarea-success-example',
  imports: [FIELD, PrFormControlValidation],
  template: successTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextareaSuccessExample {}

const signalFormsTemplate = `<pr-form-control>
  <label prFormControlLabel>Description</label>
  <textarea prTextarea resize="vertical" [formField]="repository.description"></textarea>
  <pr-form-control-caption>What the repository is about</pr-form-control-caption>
  @if (repository.description().touched() && repository.description().invalid()) {
    <pr-form-control-validation variant="error">
      Description cannot be empty
    </pr-form-control-validation>
  }
</pr-form-control>`;
const signalFormsClass = `readonly model = signal({ description: 'Primer for Angular' });
readonly repository = form(this.model, (path) => {
  required(path.description);
});`;
@Component({
  selector: 'app-textarea-signal-forms-example',
  imports: [FIELD, PrFormControlCaption, PrFormControlValidation, FormField],
  template: signalFormsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextareaSignalFormsExample {
  readonly model = signal({ description: 'Primer for Angular' });
  readonly repository = form(this.model, (path) => {
    required(path.description);
  });
}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: TextareaDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-textarea--default',
    },
    {
      id: 'caption',
      title: 'With a Caption',
      component: TextareaCaptionExample,
      code: captionTemplate,
      referenceStory: 'components-textarea-features--with-caption',
    },
    {
      id: 'rows',
      title: 'Custom height (rows)',
      component: TextareaRowsExample,
      code: rowsTemplate,
      referenceStory: 'components-textarea-features--custom-height',
    },
    {
      id: 'cols',
      title: 'Custom width (cols)',
      component: TextareaColsExample,
      code: colsTemplate,
      referenceStory: 'components-textarea-features--custom-width',
    },
    {
      id: 'resize',
      title: 'Resize',
      component: TextareaResizeExample,
      code: resizeTemplate,
      referenceStory: 'components-textarea-features--custom-resize-behavior',
    },
    {
      id: 'auto-size',
      title: 'Auto size',
      component: TextareaAutoSizeExample,
      code: autoSizeTemplate,
      referenceStory: 'components-textarea-features--auto-size',
    },
    {
      id: 'block',
      title: 'Block',
      component: TextareaBlockExample,
      fullWidth: true,
      code: blockTemplate,
      referenceStory: 'components-textarea-features--block',
    },
    {
      id: 'disabled',
      title: 'Disabled',
      component: TextareaDisabledExample,
      code: disabledTemplate,
      referenceStory: 'components-textarea-features--disabled',
    },
    {
      id: 'error',
      title: 'Error',
      component: TextareaErrorExample,
      code: errorTemplate,
      referenceStory: 'components-textarea-features--error',
    },
    {
      id: 'success',
      title: 'Success',
      component: TextareaSuccessExample,
      code: successTemplate,
      referenceStory: 'components-textarea-features--success',
    },
    {
      id: 'signal-forms',
      title: 'With Signal Forms',
      component: TextareaSignalFormsExample,
      code: withClass(signalFormsTemplate, signalFormsClass),
    },
  ],
  accessibility: [
    '`prTextarea` styles a native `<textarea>` and leaves its semantics alone: its role, keyboard behavior, `required`, `disabled`, and `maxlength` work as on any textarea. Reactive Forms (`formControlName`, `[formControl]`), Template-driven Forms (`ngModel`), and Signal Forms (`[formField]`) bind it directly.',
    'Every Textarea needs a label. Put it in a [Form Control](/components/form-control) with a visible `<label prFormControlLabel>`; it wires the label, Caption, and Validation Message to the textarea. A placeholder is not a label.',
    'As in Primer React, the Textarea always has `aria-invalid`: `true` while its validation status is `error` (also from an error Validation Message in its Form Control), `false` otherwise. Explain the error in text, e.g. in the Validation Message: the red border alone does not.',
    'Leave the Textarea resizable where you can: people who enlarge text or write longer answers need the room. `resize="none"` takes that away.',
    'A disabled textarea cannot be focused, so people using a keyboard or screen reader may not find it or learn why it is unavailable. Prefer keeping it enabled and explaining what is wrong.',
    "The Textarea writes `id`, `aria-describedby`, `aria-invalid`, and `aria-required` itself. Add your own description ids with `aria-describedby`, as a static attribute or bound as `[aria-describedby]`; they come after the ids of the Form Control's Validation Message and Caption. A static `aria-invalid` or `aria-required` is read once, when the Textarea is created: for a state that changes, use `validationStatus`, `required`, or the form binding. Never bind `[attr.aria-describedby]`, `[attr.aria-invalid]`, or `[attr.aria-required]`: the Textarea overwrites them.",
    "See Primer's [Textarea accessibility guidance](https://primer.style/product/components/textarea/accessibility/).",
  ],
};
