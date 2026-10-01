import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { PrAvatar } from 'ngx-primer/avatar';
import {
  PrFormControl,
  PrFormControlCaption,
  PrFormControlLabel,
  PrFormControlLeadingVisual,
} from 'ngx-primer/form-control';
import { MarkGithubIcon, PrOcticon } from 'ngx-primer/octicons';
import { PrRadio } from 'ngx-primer/radio';
import { PrText } from 'ngx-primer/text';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs; examples with form state add the relevant class members below it.
// The texts follow the Reference Stories, so the Reference Comparison lines up. Every example
// puts the Radio in a Form Control, which labels it and gives it Primer's horizontal layout.

const FIELD = [PrFormControl, PrFormControlLabel, PrRadio];

const defaultTemplate = `<pr-form-control>
  <input type="radio" prRadio name="default-radio-name" value="default" />
  <label prFormControlLabel>Label</label>
</pr-form-control>`;
@Component({
  selector: 'app-radio-default-example',
  imports: [FIELD],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioDefaultExample {}

const captionTemplate = `<pr-form-control>
  <input type="radio" prRadio name="default-radio-name" value="default" />
  <label prFormControlLabel>Default label</label>
  <pr-form-control-caption>This is a caption</pr-form-control-caption>
</pr-form-control>`;
@Component({
  selector: 'app-radio-caption-example',
  imports: [FIELD, PrFormControlCaption],
  template: captionTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioCaptionExample {}

const leadingVisualTemplate = `<div style="display: grid; gap: var(--base-size-8)">
  <pr-form-control>
    <pr-form-control-leading-visual>
      <pr-octicon [icon]="MarkGithubIcon" />
    </pr-form-control-leading-visual>
    <input type="radio" prRadio name="default-radio-name" value="default" />
    <label prFormControlLabel>Default label</label>
  </pr-form-control>
  <pr-form-control>
    <pr-form-control-leading-visual>
      <pr-avatar><img src="avatars/person.svg" /></pr-avatar>
    </pr-form-control-leading-visual>
    <input type="radio" prRadio name="default-radio-name" value="default" />
    <label prFormControlLabel>Default label</label>
  </pr-form-control>
</div>`;
@Component({
  selector: 'app-radio-leading-visual-example',
  imports: [FIELD, PrFormControlLeadingVisual, PrOcticon, PrAvatar],
  template: leadingVisualTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioLeadingVisualExample {
  protected readonly MarkGithubIcon = MarkGithubIcon;
}

// No Caption here: the Caption of a disabled field does not reach the contrast WCAG asks for.
const disabledTemplate = `<pr-form-control>
  <input type="radio" prRadio name="default-radio-name" value="default" disabled />
  <label prFormControlLabel>Default label</label>
</pr-form-control>`;
@Component({
  selector: 'app-radio-disabled-example',
  imports: [FIELD],
  template: disabledTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioDisabledExample {}

// A group of radios needs a label of its own. These examples bind each radio and label the group
// with `role="radiogroup"` and `aria-labelledby`, and keep 8px between the radios, so each keeps a
// 24px target (WCAG 2.5.8). The RadioGroup does all of that, and binds the group's value itself.
const reactiveFormsTemplate = `<div role="radiogroup" aria-labelledby="visibility-label"
  style="display: grid; gap: var(--base-size-8)">
  <span prText id="visibility-label" weight="semibold">Visibility</span>
  <pr-form-control>
    <input type="radio" prRadio name="visibility" value="public" [formControl]="visibility" />
    <label prFormControlLabel>Public</label>
    <pr-form-control-caption>Anyone on the internet can see this repository</pr-form-control-caption>
  </pr-form-control>
  <pr-form-control>
    <input type="radio" prRadio name="visibility" value="private" [formControl]="visibility" />
    <label prFormControlLabel>Private</label>
    <pr-form-control-caption>You choose who can see this repository</pr-form-control-caption>
  </pr-form-control>
</div>`;
const reactiveFormsClass = `readonly visibility = new FormControl('private');`;
@Component({
  selector: 'app-radio-reactive-forms-example',
  imports: [FIELD, PrFormControlCaption, PrText, ReactiveFormsModule],
  template: reactiveFormsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioReactiveFormsExample {
  readonly visibility = new FormControl('private');
}

const ngModelTemplate = `<div role="radiogroup" aria-labelledby="merge-label"
  style="display: grid; gap: var(--base-size-8)">
  <span prText id="merge-label" weight="semibold">Merge method</span>
  <pr-form-control>
    <input type="radio" prRadio name="merge" value="merge" [(ngModel)]="method" />
    <label prFormControlLabel>Create a merge commit</label>
  </pr-form-control>
  <pr-form-control>
    <input type="radio" prRadio name="merge" value="squash" [(ngModel)]="method" />
    <label prFormControlLabel>Squash and merge</label>
  </pr-form-control>
  <pr-form-control>
    <input type="radio" prRadio name="merge" value="rebase" [(ngModel)]="method" />
    <label prFormControlLabel>Rebase and merge</label>
  </pr-form-control>
</div>`;
const ngModelClass = `method = 'squash';`;
@Component({
  selector: 'app-radio-ng-model-example',
  imports: [FIELD, PrText, FormsModule],
  template: ngModelTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioNgModelExample {
  method = 'squash';
}

const signalFormsTemplate = `<div role="radiogroup" aria-labelledby="theme-label"
  style="display: grid; gap: var(--base-size-8)">
  <span prText id="theme-label" weight="semibold">Theme</span>
  <pr-form-control>
    <input type="radio" prRadio value="light" [formField]="appearance.theme" />
    <label prFormControlLabel>Light</label>
  </pr-form-control>
  <pr-form-control>
    <input type="radio" prRadio value="dark" [formField]="appearance.theme" />
    <label prFormControlLabel>Dark</label>
  </pr-form-control>
</div>`;
const signalFormsClass = `readonly model = signal({ theme: 'dark' });
readonly appearance = form(this.model);`;
@Component({
  selector: 'app-radio-signal-forms-example',
  imports: [FIELD, PrText, FormField],
  template: signalFormsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RadioSignalFormsExample {
  readonly model = signal({ theme: 'dark' });
  readonly appearance = form(this.model);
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
      component: RadioDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-radio--default',
    },
    {
      id: 'caption',
      title: 'With a Caption',
      component: RadioCaptionExample,
      code: captionTemplate,
      referenceStory: 'components-radio-features--with-caption',
    },
    {
      id: 'leading-visual',
      title: 'With a Leading Visual',
      component: RadioLeadingVisualExample,
      code: leadingVisualTemplate,
      referenceStory: 'components-radio-features--with-leading-visual',
    },
    {
      id: 'disabled',
      title: 'Disabled',
      component: RadioDisabledExample,
      code: disabledTemplate,
      referenceStory: 'components-radio-features--disabled',
    },
    {
      id: 'reactive-forms',
      title: 'A group with Reactive Forms',
      component: RadioReactiveFormsExample,
      code: withClass(reactiveFormsTemplate, reactiveFormsClass),
    },
    {
      id: 'ng-model',
      title: 'A group with Template-driven Forms',
      component: RadioNgModelExample,
      code: withClass(ngModelTemplate, ngModelClass),
    },
    {
      id: 'signal-forms',
      title: 'A group with Signal Forms',
      component: RadioSignalFormsExample,
      code: withClass(signalFormsTemplate, signalFormsClass),
    },
  ],
  accessibility: [
    '`prRadio` styles a native `<input type="radio">` and leaves its semantics alone. Radios with the same `name` form a group: it has a single tab stop, the arrow keys move the selection, and Space selects the focused radio. Give every radio of a group the same `name`; Signal Forms set it for you.',
    'Reactive Forms (`formControlName`, `[formControl]`), Template-driven Forms (`ngModel`), and Signal Forms (`[formField]`) bind the selected value directly: bind every radio of the group to the same control or field and give each its own `value`.',
    "Every Radio needs a visible label. Put it in a [Form Control](/components/form-control) with a `<label prFormControlLabel>`: the label then names the Radio, sits next to it, and enlarges the area people can click, since the circle itself is only 16 by 16 pixels. A Caption is read as the Radio's description.",
    'The group needs a label of its own, too: put the Radios in a [RadioGroup](/components/radio-group), which also holds the selected value, or use a `<fieldset>` with a `<legend>`, or `role="radiogroup"` with `aria-labelledby` as in the examples above. A single Radio cannot be required, only its group, so the Form Control never shows a required marker for it.',
    'The circle is 16 by 16 pixels. Stack Radios with at least 8px between their Form Controls, as in the examples above, so that each keeps the 24 by 24 pixel target WCAG 2.2 asks for (2.5.8).',
    'Unlike Primer React, `prRadio` sets no `aria-checked`: the native checked state is exposed already and stays correct when people select a Radio.',
    "The Radio writes `id`, `aria-describedby`, and `aria-required` itself. Add your own description ids with `aria-describedby`, as a static attribute or bound as `[aria-describedby]`; they come after the id of the Form Control's Caption. A static `aria-required` is read once, when the Radio is created. Never bind `[attr.aria-describedby]` or `[attr.aria-required]`: the Radio overwrites them.",
    "See Primer's [Radio accessibility guidance](https://primer.style/product/components/radio/accessibility/).",
  ],
};
