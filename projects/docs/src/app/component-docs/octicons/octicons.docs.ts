import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CheckCircleIcon, CheckIcon, HeartFillIcon, PrOcticon } from 'ngx-primer/octicons';
import { ComponentDocs } from '../../examples/docs-model';
import { OcticonOverview } from './octicon-overview';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs. The Octicon constants are class fields so the template can use them.

const defaultTemplate = `<pr-octicon [icon]="CheckIcon" />`;
@Component({
  selector: 'app-octicons-default-example',
  imports: [PrOcticon],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OcticonsDefaultExample {
  protected readonly CheckIcon = CheckIcon;
}

const sizesTemplate = `<pr-octicon [icon]="CheckIcon" size="small" />
<pr-octicon [icon]="CheckIcon" [size]="24" />
<pr-octicon [icon]="CheckIcon" size="medium" />
<pr-octicon [icon]="CheckIcon" size="large" />`;
@Component({
  selector: 'app-octicons-sizes-example',
  imports: [PrOcticon],
  template: sizesTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OcticonsSizesExample {
  protected readonly CheckIcon = CheckIcon;
}

const labelTemplate = `<pr-octicon [icon]="HeartFillIcon" aria-label="Like" [size]="32" />`;
@Component({
  selector: 'app-octicons-label-example',
  imports: [PrOcticon],
  template: labelTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OcticonsLabelExample {
  protected readonly HeartFillIcon = HeartFillIcon;
}

const colorTemplate = `<p style="color: var(--fgColor-success)">
  <pr-octicon [icon]="CheckCircleIcon" />
  All checks have passed
</p>`;
@Component({
  selector: 'app-octicons-color-example',
  imports: [PrOcticon],
  template: colorTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OcticonsColorExample {
  protected readonly CheckCircleIcon = CheckCircleIcon;
}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: OcticonsDefaultExample,
      code: defaultTemplate,
    },
    {
      id: 'sizes',
      title: 'Sizes',
      component: OcticonsSizesExample,
      code: sizesTemplate,
    },
    {
      id: 'label',
      title: 'With a label',
      component: OcticonsLabelExample,
      code: labelTemplate,
      referenceStory: 'deprecated-components-octicon--default',
    },
    {
      id: 'color',
      title: 'Text color',
      component: OcticonsColorExample,
      code: colorTemplate,
    },
  ],
  sections: [{ id: 'all-octicons', title: 'All Octicons', component: OcticonOverview }],
  accessibility: [
    'An Octicon without `aria-label` is decorative: it gets `aria-hidden="true"` and assistive technology skips it. Use this when text next to the Octicon already says the same, as in "All checks have passed".',
    'An Octicon that carries meaning on its own needs `aria-label`. It then has `role="img"` and the label as its accessible name. Write the label for what the Octicon means in its context ("Like", "Warning"), not for what it shows ("heart").',
    'An Octicon is never focusable. To make an Octicon interactive, put it in a [Button](/components/button) with a visible label, or in an IconButton, which requires `aria-label`.',
    'Octicons take the text color (`fill="currentColor"`), so they keep the contrast of the text around them in every Theme. Do not convey meaning by color alone: pair a colored Octicon with text or a label.',
    'See [Octicons in Primer](https://primer.style/octicons/) for usage and accessibility guidelines.',
  ],
};
