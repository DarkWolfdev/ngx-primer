import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PrLabel } from 'ngx-primer/label';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs.

const defaultTemplate = `<pr-label>Default</pr-label>`;
@Component({
  selector: 'app-label-default-example',
  imports: [PrLabel],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelDefaultExample {}

const primaryTemplate = `<pr-label variant="primary">Primary</pr-label>`;
@Component({
  selector: 'app-label-primary-example',
  imports: [PrLabel],
  template: primaryTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelPrimaryExample {}

const secondaryTemplate = `<pr-label variant="secondary">Secondary</pr-label>`;
@Component({
  selector: 'app-label-secondary-example',
  imports: [PrLabel],
  template: secondaryTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelSecondaryExample {}

const accentTemplate = `<pr-label variant="accent">Accent</pr-label>`;
@Component({
  selector: 'app-label-accent-example',
  imports: [PrLabel],
  template: accentTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelAccentExample {}

const successTemplate = `<pr-label variant="success">Success</pr-label>`;
@Component({
  selector: 'app-label-success-example',
  imports: [PrLabel],
  template: successTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelSuccessExample {}

const attentionTemplate = `<pr-label variant="attention">Attention</pr-label>`;
@Component({
  selector: 'app-label-attention-example',
  imports: [PrLabel],
  template: attentionTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelAttentionExample {}

const severeTemplate = `<pr-label variant="severe">Severe</pr-label>`;
@Component({
  selector: 'app-label-severe-example',
  imports: [PrLabel],
  template: severeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelSevereExample {}

const dangerTemplate = `<pr-label variant="danger">Danger</pr-label>`;
@Component({
  selector: 'app-label-danger-example',
  imports: [PrLabel],
  template: dangerTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelDangerExample {}

const doneTemplate = `<pr-label variant="done">Done</pr-label>`;
@Component({
  selector: 'app-label-done-example',
  imports: [PrLabel],
  template: doneTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelDoneExample {}

const sponsorsTemplate = `<pr-label variant="sponsors">Sponsors</pr-label>`;
@Component({
  selector: 'app-label-sponsors-example',
  imports: [PrLabel],
  template: sponsorsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelSponsorsExample {}

const smallTemplate = `<pr-label size="small">Default</pr-label>`;
@Component({
  selector: 'app-label-small-example',
  imports: [PrLabel],
  template: smallTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelSmallExample {}

const largeTemplate = `<pr-label size="large">Default</pr-label>`;
@Component({
  selector: 'app-label-large-example',
  imports: [PrLabel],
  template: largeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelLargeExample {}

const listTemplate = `
<ul class="labels" aria-label="Checks">
  <li><pr-label variant="success">Pass: build</pr-label></li>
  <li><pr-label variant="danger">Fail: lint</pr-label></li>
  <li><pr-label variant="attention">Pending: e2e</pr-label></li>
</ul>
`;
@Component({
  selector: 'app-label-list-example',
  imports: [PrLabel],
  template: listTemplate,
  styles: `
    .labels {
      display: flex;
      flex-wrap: wrap;
      gap: var(--base-size-8);
      margin: 0;
      padding: 0;
      list-style: none;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelListExample {}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: LabelDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-label--default',
    },
    {
      id: 'primary',
      title: 'Primary',
      component: LabelPrimaryExample,
      code: primaryTemplate,
      referenceStory: 'components-label-features--primary',
    },
    {
      id: 'secondary',
      title: 'Secondary',
      component: LabelSecondaryExample,
      code: secondaryTemplate,
      referenceStory: 'components-label-features--secondary',
    },
    {
      id: 'accent',
      title: 'Accent',
      component: LabelAccentExample,
      code: accentTemplate,
      referenceStory: 'components-label-features--accent',
    },
    {
      id: 'success',
      title: 'Success',
      component: LabelSuccessExample,
      code: successTemplate,
      referenceStory: 'components-label-features--success',
    },
    {
      id: 'attention',
      title: 'Attention',
      component: LabelAttentionExample,
      code: attentionTemplate,
      referenceStory: 'components-label-features--attention',
    },
    {
      id: 'severe',
      title: 'Severe',
      component: LabelSevereExample,
      code: severeTemplate,
      referenceStory: 'components-label-features--severe',
    },
    {
      id: 'danger',
      title: 'Danger',
      component: LabelDangerExample,
      code: dangerTemplate,
      referenceStory: 'components-label-features--danger',
    },
    {
      id: 'done',
      title: 'Done',
      component: LabelDoneExample,
      code: doneTemplate,
      referenceStory: 'components-label-features--done',
    },
    {
      id: 'sponsors',
      title: 'Sponsors',
      component: LabelSponsorsExample,
      code: sponsorsTemplate,
      referenceStory: 'components-label-features--sponsors',
    },
    {
      id: 'small',
      title: 'Small',
      component: LabelSmallExample,
      code: smallTemplate,
      referenceStory: 'components-label-features--size-small',
    },
    {
      id: 'large',
      title: 'Large',
      component: LabelLargeExample,
      code: largeTemplate,
      referenceStory: 'components-label-features--size-large',
    },
    {
      id: 'list',
      title: 'Labels in a list',
      component: LabelListExample,
      code: listTemplate,
    },
  ],
  accessibility: [
    'A Label is purely visual: `<pr-label>` adds no role, so screen readers read its text as part of the surrounding content.',
    'Never rely on the Variant alone. Its color is not perceivable for everyone, so the text has to carry the meaning on its own, e.g. “Pass: build” instead of a green “build”.',
    'When Labels form a group, such as topics or the checks of a pull request, put them in a list (`<ul>` and `<li>`) so screen readers announce how many there are.',
    'All Variants meet the minimum contrast in every Theme.',
    "See Primer's [Label accessibility guidance](https://primer.style/product/components/label/accessibility/).",
  ],
};
