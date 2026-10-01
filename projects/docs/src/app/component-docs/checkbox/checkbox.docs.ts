import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { PrCheckbox } from 'ngx-primer/checkbox';
import {
  PrFormControl,
  PrFormControlCaption,
  PrFormControlLabel,
  PrFormControlLeadingVisual,
} from 'ngx-primer/form-control';
import { MarkGithubIcon, PrOcticon } from 'ngx-primer/octicons';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs; examples with form state add the relevant class members below it.
// The texts follow the Reference Stories, so the Reference Comparison lines up. Every example
// puts the Checkbox in a Form Control, which labels it and gives it Primer's horizontal layout.

const FIELD = [PrFormControl, PrFormControlLabel, PrCheckbox];

const defaultTemplate = `<pr-form-control>
  <input type="checkbox" prCheckbox value="default" />
  <label prFormControlLabel>Default label</label>
</pr-form-control>`;
@Component({
  selector: 'app-checkbox-default-example',
  imports: [FIELD],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxDefaultExample {}

const captionTemplate = `<pr-form-control>
  <input type="checkbox" prCheckbox value="default" />
  <label prFormControlLabel>Default label</label>
  <pr-form-control-caption>This is a caption</pr-form-control-caption>
</pr-form-control>`;
@Component({
  selector: 'app-checkbox-caption-example',
  imports: [FIELD, PrFormControlCaption],
  template: captionTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxCaptionExample {}

const leadingVisualTemplate = `<pr-form-control>
  <pr-form-control-leading-visual>
    <pr-octicon [icon]="MarkGithubIcon" />
  </pr-form-control-leading-visual>
  <input type="checkbox" prCheckbox value="default" />
  <label prFormControlLabel>Default label</label>
</pr-form-control>`;
@Component({
  selector: 'app-checkbox-leading-visual-example',
  imports: [FIELD, PrFormControlLeadingVisual, PrOcticon],
  template: leadingVisualTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxLeadingVisualExample {
  protected readonly MarkGithubIcon = MarkGithubIcon;
}

// No Caption here: the Caption of a disabled field does not reach the contrast WCAG asks for.
const disabledTemplate = `<pr-form-control>
  <input type="checkbox" prCheckbox value="default" disabled />
  <label prFormControlLabel>Default label</label>
</pr-form-control>`;
@Component({
  selector: 'app-checkbox-disabled-example',
  imports: [FIELD],
  template: disabledTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxDisabledExample {}

const indeterminateTemplate = `<pr-form-control>
  <input type="checkbox" prCheckbox value="default" indeterminate />
  <label prFormControlLabel>Default label</label>
</pr-form-control>`;
@Component({
  selector: 'app-checkbox-indeterminate-example',
  imports: [FIELD],
  template: indeterminateTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxIndeterminateExample {}

// Stacked Checkboxes keep 8px between them, so each keeps a 24px target (WCAG 2.5.8).
const selectAllTemplate = `<div style="display: grid; gap: var(--base-size-8)">
  <pr-form-control>
    <input type="checkbox" prCheckbox
      [checked]="allSelected()" [indeterminate]="someSelected()" (change)="toggleAll()" />
    <label prFormControlLabel>All repositories</label>
  </pr-form-control>
  @for (repository of repositories; track repository) {
    <pr-form-control>
      <input type="checkbox" prCheckbox
        [checked]="selected().includes(repository)" (change)="toggle(repository)" />
      <label prFormControlLabel>{{ repository }}</label>
    </pr-form-control>
  }
</div>`;
const selectAllClass = `readonly repositories = ['primer/react', 'primer/css', 'primer/primitives'];
readonly selected = signal(['primer/react']);
readonly allSelected = computed(() => this.selected().length === this.repositories.length);
readonly someSelected = computed(() => this.selected().length > 0 && !this.allSelected());

toggleAll() {
  this.selected.set(this.allSelected() ? [] : [...this.repositories]);
}

toggle(repository: string) {
  this.selected.update((selected) =>
    selected.includes(repository)
      ? selected.filter((r) => r !== repository)
      : [...selected, repository],
  );
}`;
@Component({
  selector: 'app-checkbox-select-all-example',
  imports: [FIELD],
  template: selectAllTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxSelectAllExample {
  readonly repositories = ['primer/react', 'primer/css', 'primer/primitives'];
  readonly selected = signal(['primer/react']);
  readonly allSelected = computed(() => this.selected().length === this.repositories.length);
  readonly someSelected = computed(() => this.selected().length > 0 && !this.allSelected());

  toggleAll() {
    this.selected.set(this.allSelected() ? [] : [...this.repositories]);
  }

  toggle(repository: string) {
    this.selected.update((selected) =>
      selected.includes(repository)
        ? selected.filter((r) => r !== repository)
        : [...selected, repository],
    );
  }
}

const reactiveFormsTemplate = `<pr-form-control>
  <input type="checkbox" prCheckbox [formControl]="terms" />
  <label prFormControlLabel>I accept the terms of service</label>
</pr-form-control>`;
const reactiveFormsClass = `readonly terms = new FormControl(false, Validators.requiredTrue);`;
@Component({
  selector: 'app-checkbox-reactive-forms-example',
  imports: [FIELD, ReactiveFormsModule],
  template: reactiveFormsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxReactiveFormsExample {
  readonly terms = new FormControl(false, Validators.requiredTrue);
}

const signalFormsTemplate = `<pr-form-control>
  <input type="checkbox" prCheckbox [formField]="settings.notify" />
  <label prFormControlLabel>Email me about new releases</label>
  <pr-form-control-caption>At most once a week</pr-form-control-caption>
</pr-form-control>`;
const signalFormsClass = `readonly model = signal({ notify: true });
readonly settings = form(this.model);`;
@Component({
  selector: 'app-checkbox-signal-forms-example',
  imports: [FIELD, PrFormControlCaption, FormField],
  template: signalFormsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckboxSignalFormsExample {
  readonly model = signal({ notify: true });
  readonly settings = form(this.model);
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
      component: CheckboxDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-checkbox--default',
    },
    {
      id: 'caption',
      title: 'With a Caption',
      component: CheckboxCaptionExample,
      code: captionTemplate,
      referenceStory: 'components-checkbox-features--with-caption',
    },
    {
      id: 'leading-visual',
      title: 'With a Leading Visual',
      component: CheckboxLeadingVisualExample,
      code: leadingVisualTemplate,
      referenceStory: 'components-checkbox-features--with-leading-visual',
    },
    {
      id: 'disabled',
      title: 'Disabled',
      component: CheckboxDisabledExample,
      code: disabledTemplate,
      referenceStory: 'components-checkbox-features--disabled',
    },
    {
      id: 'indeterminate',
      title: 'Indeterminate',
      component: CheckboxIndeterminateExample,
      code: indeterminateTemplate,
      referenceStory: 'components-checkbox-features--indeterminate',
    },
    {
      id: 'select-all',
      title: 'Select all',
      component: CheckboxSelectAllExample,
      code: withClass(selectAllTemplate, selectAllClass),
    },
    {
      id: 'reactive-forms',
      title: 'Required (Reactive Forms)',
      component: CheckboxReactiveFormsExample,
      code: withClass(reactiveFormsTemplate, reactiveFormsClass),
    },
    {
      id: 'signal-forms',
      title: 'With Signal Forms',
      component: CheckboxSignalFormsExample,
      code: withClass(signalFormsTemplate, signalFormsClass),
    },
  ],
  accessibility: [
    '`prCheckbox` styles a native `<input type="checkbox">` and leaves its semantics alone: it is a checkbox to assistive technology, Space toggles it, and a click on its label toggles it too. Reactive Forms (`formControlName`, `[formControl]`), Template-driven Forms (`ngModel`), and Signal Forms (`[formField]` with a `boolean` field) bind its checked state directly.',
    "Every Checkbox needs a visible label. Put it in a [Form Control](/components/form-control) with a `<label prFormControlLabel>`: the label then names the Checkbox, sits next to it, and enlarges the area people can click, since the box itself is only 16 by 16 pixels. A Caption is read as the Checkbox's description.",
    '`indeterminate` sets the native `indeterminate` property and `aria-checked="mixed"`, so screen readers announce the Checkbox as partially checked. Use it for a Checkbox that selects a list of items while only some are selected. Toggling the Checkbox ends the state, as on any native checkbox, and emits `indeterminateChange` with `false` (Primer React keeps the Checkbox indeterminate until its prop changes); bind `[(indeterminate)]`, or derive it from the items as in the example above.',
    "A Checkbox that has to be checked, such as accepting terms, shows the required marker in its Form Control for the `required` attribute, `Validators.requiredTrue`, or Signal Forms' `required()`. A single Checkbox shows no Validation Message, as in Primer React: explain the problem in text next to it, or group the Checkboxes in a [CheckboxGroup](/components/checkbox-group), which has one.",
    'The box is 16 by 16 pixels. Stack Checkboxes with at least 8px between their Form Controls, as in the "Select all" example, so that each keeps the 24 by 24 pixel target WCAG 2.2 asks for (2.5.8).',
    'A disabled Checkbox cannot be focused, so people using a keyboard or screen reader may not find it or learn why it is unavailable. Prefer keeping it enabled and explaining what is wrong.',
    "The Checkbox writes `id`, `aria-describedby`, `aria-invalid`, and `aria-required` itself. Add your own description ids with `aria-describedby`, as a static attribute or bound as `[aria-describedby]`; they come after the ids of the Form Control's Validation Message and Caption. A static `aria-invalid` or `aria-required` is read once, when the Checkbox is created: for a state that changes, use `validationStatus`, `required`, or the form binding. Never bind `[attr.aria-describedby]`, `[attr.aria-invalid]`, or `[attr.aria-required]`: the Checkbox overwrites them.",
    "See Primer's [Checkbox accessibility guidance](https://primer.style/product/components/checkbox/accessibility/).",
  ],
};
