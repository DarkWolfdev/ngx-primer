import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PrCounterLabel } from 'ngx-primer/counter-label';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs.

const defaultTemplate = `<pr-counter-label>12</pr-counter-label>`;
@Component({
  selector: 'app-counter-label-default-example',
  imports: [PrCounterLabel],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CounterLabelDefaultExample {}

const primaryTemplate = `<pr-counter-label variant="primary">12</pr-counter-label>`;
@Component({
  selector: 'app-counter-label-primary-example',
  imports: [PrCounterLabel],
  template: primaryTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CounterLabelPrimaryExample {}

const secondaryTemplate = `<pr-counter-label variant="secondary">12</pr-counter-label>`;
@Component({
  selector: 'app-counter-label-secondary-example',
  imports: [PrCounterLabel],
  template: secondaryTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CounterLabelSecondaryExample {}

const withTextTemplate = `<span>Open issues <pr-counter-label>1.2k</pr-counter-label></span>`;
@Component({
  selector: 'app-counter-label-with-text-example',
  imports: [PrCounterLabel],
  template: withTextTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CounterLabelWithTextExample {}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: CounterLabelDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-counterlabel--default',
    },
    {
      id: 'primary',
      title: 'Primary',
      component: CounterLabelPrimaryExample,
      code: primaryTemplate,
      referenceStory: 'components-counterlabel-features--primary-theme',
    },
    {
      id: 'secondary',
      title: 'Secondary',
      component: CounterLabelSecondaryExample,
      code: secondaryTemplate,
      referenceStory: 'components-counterlabel-features--secondary-theme',
    },
    {
      id: 'with-text',
      title: 'Next to text',
      component: CounterLabelWithTextExample,
      code: withTextTemplate,
    },
  ],
  accessibility: [
    'Always place a CounterLabel next to text that says what is counted, such as “Open issues” or “Pull requests”. The count alone has no meaning.',
    'Screen readers read the count in parentheses after that text: “Open issues (1.2k)”. The parentheses are visually hidden, so the count is a separate part of the name of a link, tab, or Button that contains it.',
    'A CounterLabel without content is hidden, so it is neither shown nor announced.',
    "See Primer's [CounterLabel accessibility guidance](https://primer.style/product/components/counter-label/accessibility/).",
  ],
};
