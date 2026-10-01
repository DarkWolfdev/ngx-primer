import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PrLink } from 'ngx-primer/link';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs.

const defaultTemplate = `<a prLink href="#">Links are great</a>`;
@Component({
  selector: 'app-link-default-example',
  imports: [PrLink],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LinkDefaultExample {}

const mutedTemplate = `<a prLink href="#" muted>Link</a>`;
@Component({
  selector: 'app-link-muted-example',
  imports: [PrLink],
  template: mutedTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LinkMutedExample {}

const inlineTemplate = `<a prLink href="#" inline>Link</a>`;
@Component({
  selector: 'app-link-inline-example',
  imports: [PrLink],
  template: inlineTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LinkInlineExample {}

const inTextTemplate = `<p>
  Read the <a prLink href="#" inline>contributing guide</a> before you open a pull request.
</p>`;
@Component({
  selector: 'app-link-in-text-example',
  imports: [PrLink],
  template: inTextTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LinkInTextExample {}

const buttonTemplate = `<button prLink type="button">Show 12 more comments</button>`;
@Component({
  selector: 'app-link-button-example',
  imports: [PrLink],
  template: buttonTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LinkButtonExample {}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: LinkDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-link--default',
    },
    {
      id: 'muted',
      title: 'Muted',
      component: LinkMutedExample,
      code: mutedTemplate,
      referenceStory: 'components-link-features--muted',
    },
    {
      id: 'inline',
      title: 'Inline',
      component: LinkInlineExample,
      code: inlineTemplate,
      referenceStory: 'components-link-features--inline',
    },
    {
      id: 'in-text',
      title: 'Inline, in running text',
      component: LinkInTextExample,
      code: inTextTemplate,
    },
    {
      id: 'button',
      title: 'On a button',
      component: LinkButtonExample,
      code: buttonTemplate,
    },
  ],
  accessibility: [
    '`prLink` styles a native `<a>` and leaves its semantics alone: role, focus, activation with Enter, and every native attribute work as on any link. Use a link to navigate and a button to act. For an action that should look like a link, put `prLink` on a `<button type="button">` or use a [Button](/components/button) with the `link` Variant.',
    'Set `inline` on every link inside running text. Inline links are underlined, so they stand out from the surrounding text without relying on color ([WCAG 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)). This deviates from Primer React, which underlines inline links only inside an element with `data-a11y-link-underlines="true"` (GitHub’s “Link underlines” setting). An ancestor with `data-a11y-link-underlines="false"` turns the underline off; the link color then has to contrast 3:1 with the surrounding text.',
    '`muted` changes only the color. Screen readers announce a muted link like any other link.',
    'Give every link text that makes sense out of context, because screen reader users often move through a list of all links. Avoid “click here” or “read more”.',
    "See Primer's [Link accessibility guidance](https://primer.style/product/components/link/accessibility/).",
  ],
};
