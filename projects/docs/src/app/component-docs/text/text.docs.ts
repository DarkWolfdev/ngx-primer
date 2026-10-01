import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PrText } from 'ngx-primer/text';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs.

const defaultTemplate = `<span prText>Default Text</span>`;
@Component({
  selector: 'app-text-default-example',
  imports: [PrText],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextDefaultExample {}

const paragraphTemplate = `<p prText size="small">Last updated 2 days ago by octocat.</p>`;
@Component({
  selector: 'app-text-paragraph-example',
  imports: [PrText],
  template: paragraphTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextParagraphExample {}

const sizeSmallTemplate = `<span prText size="small">Stylized text</span>`;
@Component({
  selector: 'app-text-size-small-example',
  imports: [PrText],
  template: sizeSmallTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextSizeSmallExample {}

const sizeMediumTemplate = `<span prText size="medium">Stylized text</span>`;
@Component({
  selector: 'app-text-size-medium-example',
  imports: [PrText],
  template: sizeMediumTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextSizeMediumExample {}

const sizeLargeTemplate = `<span prText size="large">Stylized text</span>`;
@Component({
  selector: 'app-text-size-large-example',
  imports: [PrText],
  template: sizeLargeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextSizeLargeExample {}

const weightLightTemplate = `<span prText weight="light">Stylized text</span>`;
@Component({
  selector: 'app-text-weight-light-example',
  imports: [PrText],
  template: weightLightTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextWeightLightExample {}

const weightNormalTemplate = `<span prText weight="normal">Stylized text</span>`;
@Component({
  selector: 'app-text-weight-normal-example',
  imports: [PrText],
  template: weightNormalTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextWeightNormalExample {}

const weightMediumTemplate = `<span prText weight="medium">Stylized text</span>`;
@Component({
  selector: 'app-text-weight-medium-example',
  imports: [PrText],
  template: weightMediumTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextWeightMediumExample {}

const weightSemiboldTemplate = `<span prText weight="semibold">Stylized text</span>`;
@Component({
  selector: 'app-text-weight-semibold-example',
  imports: [PrText],
  template: weightSemiboldTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TextWeightSemiboldExample {}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: TextDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-text--default',
    },
    {
      id: 'paragraph',
      title: 'Paragraph',
      component: TextParagraphExample,
      code: paragraphTemplate,
    },
    {
      id: 'size-small',
      title: 'Small',
      component: TextSizeSmallExample,
      code: sizeSmallTemplate,
      referenceStory: 'components-text-features--size-small',
    },
    {
      id: 'size-medium',
      title: 'Medium',
      component: TextSizeMediumExample,
      code: sizeMediumTemplate,
      referenceStory: 'components-text-features--size-medium',
    },
    {
      id: 'size-large',
      title: 'Large',
      component: TextSizeLargeExample,
      code: sizeLargeTemplate,
      referenceStory: 'components-text-features--size-large',
    },
    {
      id: 'weight-light',
      title: 'Light weight',
      component: TextWeightLightExample,
      code: weightLightTemplate,
      referenceStory: 'components-text-features--light-weight',
    },
    {
      id: 'weight-normal',
      title: 'Normal weight',
      component: TextWeightNormalExample,
      code: weightNormalTemplate,
      referenceStory: 'components-text-features--normal-weight',
    },
    {
      id: 'weight-medium',
      title: 'Medium weight',
      component: TextWeightMediumExample,
      code: weightMediumTemplate,
      referenceStory: 'components-text-features--medium-weight',
    },
    {
      id: 'weight-semibold',
      title: 'Semibold weight',
      component: TextWeightSemiboldExample,
      code: weightSemiboldTemplate,
      referenceStory: 'components-text-features--semibold-weight',
    },
  ],
  accessibility: [
    '`prText` changes only the look of the element it is on and adds no semantics. Pick the element for its meaning: `<p>` for a paragraph, `<strong>` or `<em>` for emphasis, `<span>` when there is none. A Size or weight alone means nothing to assistive technology.',
    'Text inherits its color. Make sure that color has enough contrast against the background, for example by using Primer’s foreground colors such as `--fgColor-default` or `--fgColor-muted`.',
    'For a heading, use a heading element with [Heading](/components/heading) instead of large Text, so the document outline stays intact.',
    "See Primer's [Text accessibility guidance](https://primer.style/product/components/text/accessibility/).",
  ],
};
