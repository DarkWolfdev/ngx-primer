import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PrHeading } from 'ngx-primer/heading';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs.

const defaultTemplate = `<h2 prHeading>Default H2 Heading</h2>`;
@Component({
  selector: 'app-heading-default-example',
  imports: [PrHeading],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HeadingDefaultExample {}

const largeTemplate = `<h2 prHeading variant="large">Large heading</h2>`;
@Component({
  selector: 'app-heading-large-example',
  imports: [PrHeading],
  template: largeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HeadingLargeExample {}

const mediumTemplate = `<h2 prHeading variant="medium">Medium heading</h2>`;
@Component({
  selector: 'app-heading-medium-example',
  imports: [PrHeading],
  template: mediumTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HeadingMediumExample {}

const smallTemplate = `<h2 prHeading variant="small">Small heading</h2>`;
@Component({
  selector: 'app-heading-small-example',
  imports: [PrHeading],
  template: smallTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HeadingSmallExample {}

const levelsTemplate = `<h2 prHeading variant="small">Repository settings</h2>
<h3 prHeading variant="large">Danger zone</h3>`;
@Component({
  selector: 'app-heading-levels-example',
  imports: [PrHeading],
  template: levelsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HeadingLevelsExample {}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: HeadingDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-heading--default',
    },
    {
      id: 'large',
      title: 'Large',
      component: HeadingLargeExample,
      code: largeTemplate,
      referenceStory: 'components-heading-features--large',
    },
    {
      id: 'medium',
      title: 'Medium',
      component: HeadingMediumExample,
      code: mediumTemplate,
      referenceStory: 'components-heading-features--medium',
    },
    {
      id: 'small',
      title: 'Small',
      component: HeadingSmallExample,
      code: smallTemplate,
      referenceStory: 'components-heading-features--small',
    },
    {
      id: 'levels',
      title: 'Level and Variant are independent',
      component: HeadingLevelsExample,
      code: levelsTemplate,
    },
  ],
  accessibility: [
    'The heading level comes from the element and only from it: `<h3 prHeading>` is a level 3 heading for screen readers, whatever its Variant. Choose the level that fits the document outline (or the level annotated in the design), then choose the Variant for the look.',
    "Don't skip levels to get a smaller heading, and don't use a heading element for text that should only look big; use [Text](/components/text) with a Size for that.",
    'Headings inherit their color. Make sure it has enough contrast against the background.',
    "See Primer's [Heading accessibility guidance](https://primer.style/product/components/heading/accessibility/).",
  ],
};
