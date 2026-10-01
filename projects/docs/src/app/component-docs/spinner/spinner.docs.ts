import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PrSpinner } from 'ngx-primer/spinner';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs.

const defaultTemplate = `<pr-spinner />`;
@Component({
  selector: 'app-spinner-default-example',
  imports: [PrSpinner],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SpinnerDefaultExample {}

const smallTemplate = `<pr-spinner size="small" />`;
@Component({
  selector: 'app-spinner-small-example',
  imports: [PrSpinner],
  template: smallTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SpinnerSmallExample {}

const largeTemplate = `<pr-spinner size="large" />`;
@Component({
  selector: 'app-spinner-large-example',
  imports: [PrSpinner],
  template: largeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SpinnerLargeExample {}

const screenReaderTextTemplate = `<pr-spinner srText="Loading comments" />`;
@Component({
  selector: 'app-spinner-screen-reader-text-example',
  imports: [PrSpinner],
  template: screenReaderTextTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SpinnerScreenReaderTextExample {}

const suppressScreenReaderTextTemplate = `<div style="display: flex; align-items: center; gap: var(--base-size-4)">
  <pr-spinner size="small" [srText]="null" />
  <span role="status">Loading...</span>
</div>`;
@Component({
  selector: 'app-spinner-suppress-screen-reader-text-example',
  imports: [PrSpinner],
  template: suppressScreenReaderTextTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SpinnerSuppressScreenReaderTextExample {}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: SpinnerDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-spinner--default',
    },
    {
      id: 'small',
      title: 'Small',
      component: SpinnerSmallExample,
      code: smallTemplate,
      referenceStory: 'components-spinner-features--small',
    },
    {
      id: 'large',
      title: 'Large',
      component: SpinnerLargeExample,
      code: largeTemplate,
      referenceStory: 'components-spinner-features--large',
    },
    {
      id: 'screen-reader-text',
      title: 'Custom screen reader text',
      component: SpinnerScreenReaderTextExample,
      code: screenReaderTextTemplate,
    },
    {
      id: 'suppress-screen-reader-text',
      title: 'Loading text shown on the page',
      component: SpinnerSuppressScreenReaderTextExample,
      code: suppressScreenReaderTextTemplate,
      referenceStory: 'components-spinner-features--suppress-screen-reader-text',
    },
  ],
  accessibility: [
    'The rotating graphic is hidden from assistive technology. Screen readers read a visually hidden text instead, `Loading` by default. Name what is loading with `srText` (“Loading comments”), or translate the text for the whole app with `providePrimerI18n` (see [Localization](/localization)).',
    'A Spinner does not announce itself: screen readers only read its text when they reach it. When content starts or finishes loading, tell screen reader users in a live region that is on the page before the change, e.g. an element with `role="status"`. If that region, or other text on the page, already says that something is loading, set `[srText]="null"` so the state is not read twice.',
    'Use a Spinner for waits of about one to three seconds. `delay` keeps it hidden for quick loads, so the page does not flash a Spinner that disappears right away.',
    "See Primer's [Spinner accessibility guidance](https://primer.style/product/components/spinner/accessibility/) and its [loading pattern](https://primer.style/product/ui-patterns/loading/).",
  ],
};
