import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, validate } from '@angular/forms/signals';
import { PrCheckbox } from 'ngx-primer/checkbox';
import {
  PrFormControl,
  PrFormControlCaption,
  PrFormControlLabel,
  PrFormControlLeadingVisual,
  PrFormControlValidation,
} from 'ngx-primer/form-control';
import { MarkGithubIcon, PrOcticon } from 'ngx-primer/octicons';
import { PrTextInput } from 'ngx-primer/text-input';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs; examples with form state add the relevant class members below it.
// The texts follow the Reference Stories, so the Reference Comparison lines up.

const BASICS = [PrFormControl, PrFormControlLabel, PrTextInput];

const captionTemplate = `<pr-form-control>
  <label prFormControlLabel>Example label</label>
  <input prTextInput />
  <pr-form-control-caption>Example caption</pr-form-control-caption>
</pr-form-control>`;
@Component({
  selector: 'app-form-control-caption-example',
  imports: [BASICS, PrFormControlCaption],
  template: captionTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormControlCaptionExample {}

const requiredTemplate = `<pr-form-control>
  <label prFormControlLabel>Example label</label>
  <input prTextInput [formControl]="name" />
</pr-form-control>`;
const requiredClass = `readonly name = new FormControl('', Validators.required);`;
@Component({
  selector: 'app-form-control-required-example',
  imports: [BASICS, ReactiveFormsModule],
  template: requiredTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormControlRequiredExample {
  readonly name = new FormControl('', Validators.required);
}

const disabledTemplate = `<pr-form-control>
  <label prFormControlLabel>Example label</label>
  <input prTextInput [formControl]="name" />
</pr-form-control>`;
const disabledClass = `readonly name = new FormControl({ value: '', disabled: true });`;
@Component({
  selector: 'app-form-control-disabled-example',
  imports: [BASICS, ReactiveFormsModule],
  template: disabledTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormControlDisabledExample {
  readonly name = new FormControl({ value: '', disabled: true });
}

const hiddenLabelTemplate = `<pr-form-control>
  <label prFormControlLabel visuallyHidden>Example label</label>
  <input prTextInput />
</pr-form-control>`;
@Component({
  selector: 'app-form-control-hidden-label-example',
  imports: [BASICS],
  template: hiddenLabelTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormControlHiddenLabelExample {}

const errorTemplate = `<pr-form-control>
  <label prFormControlLabel>Example label</label>
  <input prTextInput value="Input value" required />
  <pr-form-control-validation variant="error">
    Example error validation message
  </pr-form-control-validation>
</pr-form-control>`;
@Component({
  selector: 'app-form-control-error-example',
  imports: [BASICS, PrFormControlValidation],
  template: errorTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormControlErrorExample {}

const successTemplate = `<pr-form-control>
  <label prFormControlLabel>Example label</label>
  <input prTextInput value="Input value" required />
  <pr-form-control-validation variant="success">
    Example success validation message
  </pr-form-control-validation>
</pr-form-control>`;
@Component({
  selector: 'app-form-control-success-example',
  imports: [BASICS, PrFormControlValidation],
  template: successTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormControlSuccessExample {}

const signalFormsTemplate = `<pr-form-control>
  <label prFormControlLabel>GitHub handle</label>
  <input prTextInput block [formField]="account.handle" />
  @if (account.handle().invalid()) {
    <pr-form-control-validation variant="error">
      GitHub handles cannot contain spaces
    </pr-form-control-validation>
  } @else if (account.handle().value()) {
    <pr-form-control-validation variant="success">Valid name</pr-form-control-validation>
  }
  <pr-form-control-caption>
    With or without "&#64;". For example "monalisa" or "&#64;monalisa"
  </pr-form-control-caption>
</pr-form-control>`;
const signalFormsClass = `readonly model = signal({ handle: 'mona lisa' });
readonly account = form(this.model, (path) => {
  validate(path.handle, ({ value }) =>
    /\\s/.test(value()) ? { kind: 'spaces' } : undefined,
  );
});`;
@Component({
  selector: 'app-form-control-signal-forms-example',
  imports: [BASICS, PrFormControlValidation, PrFormControlCaption, FormField],
  template: signalFormsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormControlSignalFormsExample {
  readonly model = signal({ handle: 'mona lisa' });
  readonly account = form(this.model, (path) => {
    validate(path.handle, ({ value }) => (/\s/.test(value()) ? { kind: 'spaces' } : undefined));
  });
}

// A Checkbox or Radio switches the Form Control to the horizontal layout. Primer React's story
// has a fourth, disabled Checkbox with a Caption; it is left out because the Caption of a
// disabled field does not reach the contrast WCAG asks for.
const leadingVisualTemplate = `<pr-form-control>
  <input type="checkbox" prCheckbox />
  <pr-form-control-leading-visual><pr-octicon [icon]="MarkGithubIcon" /></pr-form-control-leading-visual>
  <label prFormControlLabel>Option one</label>
</pr-form-control>
<pr-form-control>
  <input type="checkbox" prCheckbox />
  <pr-form-control-leading-visual><pr-octicon [icon]="MarkGithubIcon" /></pr-form-control-leading-visual>
  <label prFormControlLabel>Option two</label>
  <pr-form-control-caption>This one has a caption</pr-form-control-caption>
</pr-form-control>
<pr-form-control>
  <input type="checkbox" prCheckbox disabled />
  <pr-form-control-leading-visual><pr-octicon [icon]="MarkGithubIcon" /></pr-form-control-leading-visual>
  <label prFormControlLabel>Option three</label>
</pr-form-control>`;
@Component({
  selector: 'app-form-control-leading-visual-example',
  imports: [
    PrFormControl,
    PrFormControlLabel,
    PrFormControlCaption,
    PrFormControlLeadingVisual,
    PrCheckbox,
    PrOcticon,
  ],
  template: leadingVisualTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormControlLeadingVisualExample {
  protected readonly MarkGithubIcon = MarkGithubIcon;
}

/** The template, followed by the class members it uses. */
function withClass(template: string, members: string): string {
  return `${template}\n\n// In the component class:\n${members}`;
}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'caption',
      title: 'With a Caption',
      component: FormControlCaptionExample,
      code: captionTemplate,
      referenceStory: 'components-formcontrol-features--with-caption',
    },
    {
      id: 'required',
      title: 'Required (Reactive Forms)',
      component: FormControlRequiredExample,
      code: withClass(requiredTemplate, requiredClass),
      referenceStory: 'components-formcontrol-features--with-required-indicator',
    },
    {
      id: 'disabled',
      title: 'Disabled (Reactive Forms)',
      component: FormControlDisabledExample,
      code: withClass(disabledTemplate, disabledClass),
    },
    {
      id: 'hidden-label',
      title: 'Visually hidden label',
      component: FormControlHiddenLabelExample,
      code: hiddenLabelTemplate,
      referenceStory: 'components-formcontrol-features--with-hidden-label',
    },
    {
      id: 'error',
      title: 'Error',
      component: FormControlErrorExample,
      code: errorTemplate,
      referenceStory: 'components-formcontrol-features--with-error-validation',
    },
    {
      id: 'success',
      title: 'Success',
      component: FormControlSuccessExample,
      code: successTemplate,
      referenceStory: 'components-formcontrol-features--with-success-validation',
    },
    {
      id: 'signal-forms',
      title: 'Validation with Signal Forms',
      component: FormControlSignalFormsExample,
      fullWidth: true,
      code: withClass(signalFormsTemplate, signalFormsClass),
      referenceStory: 'components-formcontrol-features--validation-example',
    },
    {
      id: 'leading-visual',
      title: 'Checkboxes with a Leading Visual',
      component: FormControlLeadingVisualExample,
      code: leadingVisualTemplate,
      referenceStory: 'components-formcontrol-features--with-leading-visual',
    },
  ],
  accessibility: [
    "Every field needs a label. `<label prFormControlLabel>` is a native label: the Form Control points its `for` at the field, so the label text is the field's accessible name and a click on it focuses the field. Keep the label visible; hide it with `visuallyHidden` only where the purpose is obvious from the context, e.g. a search field next to its button.",
    'The Form Control lists the Validation Message and the Caption in the field\'s `aria-describedby`, so screen readers read them when the field gets focus. A Validation Message with `variant="error"` also sets `aria-invalid="true"` on the field. Render the Validation Message only while it applies, e.g. inside `@if`; the Form Control follows it.',
    'Unlike Primer React\'s `FormControl`, `<pr-form-control>` has no `required` and `disabled` inputs. It reads both from the field, so the form model stays the single source of truth: the label shows the required marker while the field has the `required` attribute, a required validator (Reactive Forms), or `required()` (Signal Forms), and the parts show the disabled look while the field is disabled by its attribute, `ngModel`, a disabled form control, or `disabled()`. A field that is required only through a validator gets `aria-required="true"`, so screen readers announce it as well.',
    'The required marker `*` is part of the label text by default. Pass `[requiredIndicator]="false"` to hide it from screen readers, or `requiredText` for another marker, e.g. "(required)". `requiredText` only changes the text: the marker shows while the field is required, never because `requiredText` is set (in Primer React, `requiredText` alone shows it). If you use the asterisk, explain it once at the top of the form.',
    'A [Checkbox](/components/checkbox) or [Radio](/components/radio) switches the Form Control to the horizontal layout: the field first, then an optional Leading Visual, then the label and Caption. The Leading Visual is decorative; the label names the field. A single Checkbox or Radio shows no Validation Message, as in Primer React: validate the group instead, e.g. with a [CheckboxGroup](/components/checkbox-group) or [RadioGroup](/components/radio-group). In dev mode, the Form Control logs a warning when a Validation Message is projected there anyway.',
    'The field must be an ngx-primer form Directive such as `prTextInput`: the Form Control wires up only those.',
    "The field, not the Form Control, writes its `id`, `aria-describedby`, `aria-invalid`, and `aria-required`. Add your own description ids on the field with `aria-describedby`, as a static attribute or bound as `[aria-describedby]`: they come after the Form Control's. A static `aria-invalid` or `aria-required` on the field is read once; for a state that changes, use a Validation Message, `validationStatus`, `required`, or the form binding. Never bind `[attr.aria-describedby]`, `[attr.aria-invalid]`, or `[attr.aria-required]` on the field: it overwrites them.",
    "See Primer's [FormControl accessibility guidance](https://primer.style/product/components/form-control/accessibility/).",
  ],
};
