import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import {
  PrBanner,
  PrBannerDescription,
  PrBannerPrimaryAction,
  PrBannerSecondaryAction,
  PrBannerTitle,
} from 'ngx-primer/banner';
import { PrButton } from 'ngx-primer/button';
import { PrHeading } from 'ngx-primer/heading';
import { PrLink } from 'ngx-primer/link';
import { CopilotIcon } from 'ngx-primer/octicons';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs; examples with state add the relevant class members below it.
// The texts follow the Reference Stories, so the Reference Comparison lines up.

const BANNER = [PrBanner, PrBannerDescription, PrLink];
const ACTIONS = [PrButton, PrBannerPrimaryAction, PrBannerSecondaryAction];

/** Appends the class members an example needs to its template, for the code shown in the docs. */
function withClass(template: string, members: string): string {
  return `${template}\n\n// In the component class:\n${members}`;
}

/** The description of most Reference Stories, with an inline link. */
const description = `<pr-banner-description>
    GitHub users are <a prLink inline href="#">now required</a> to enable two-factor
    authentication as an additional security measure.
  </pr-banner-description>`;

const actions = `<button prButton prBannerPrimaryAction>Button</button>
  <button prButton variant="invisible" prBannerSecondaryAction>Button</button>`;

const defaultTemplate = `<pr-banner title="Info" dismissible>
  ${description}
  ${actions}
</pr-banner>`;
@Component({
  selector: 'app-banner-default-example',
  imports: [BANNER, ACTIONS],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerDefaultExample {}

const criticalTemplate = `<pr-banner variant="critical" title="Critical">
  ${description}
</pr-banner>`;
@Component({
  selector: 'app-banner-critical-example',
  imports: [BANNER],
  template: criticalTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerCriticalExample {}

const infoTemplate = `<pr-banner variant="info" title="Info" dismissible>
  ${description}
</pr-banner>`;
@Component({
  selector: 'app-banner-info-example',
  imports: [BANNER],
  template: infoTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerInfoExample {}

const successTemplate = `<pr-banner variant="success" title="Success" dismissible>
  ${description}
</pr-banner>`;
@Component({
  selector: 'app-banner-success-example',
  imports: [BANNER],
  template: successTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerSuccessExample {}

const upsellTemplate = `<pr-banner variant="upsell" title="Upsell" dismissible>
  ${description}
</pr-banner>`;
@Component({
  selector: 'app-banner-upsell-example',
  imports: [BANNER],
  template: upsellTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerUpsellExample {}

const warningTemplate = `<pr-banner variant="warning" title="Warning" dismissible>
  ${description}
</pr-banner>`;
@Component({
  selector: 'app-banner-warning-example',
  imports: [BANNER],
  template: warningTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerWarningExample {}

const dismissTemplate = `@if (shown()) {
  <pr-banner title="Info" dismissible (dismiss)="dismiss()">
    <pr-banner-description>
      GitHub users are <a prLink inline href="#">now required</a> to enable two-factor
      authentication as an additional security measure.
    </pr-banner-description>
  </pr-banner>
}
<h2 #pageTitle tabindex="-1">Example page title</h2>
<p>Example page content</p>`;
const dismissClass = `readonly shown = signal(true);
private readonly pageTitle = viewChild.required<ElementRef<HTMLElement>>('pageTitle');

/** Removes the Banner and moves focus to the page title, so focus is not lost. */
dismiss(): void {
  this.shown.set(false);
  this.pageTitle().nativeElement.focus();
}`;
@Component({
  selector: 'app-banner-dismiss-example',
  imports: [BANNER],
  template: dismissTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerDismissExample {
  readonly shown = signal(true);
  private readonly pageTitle = viewChild.required<ElementRef<HTMLElement>>('pageTitle');

  /** Removes the Banner and moves focus to the page title, so focus is not lost. */
  dismiss(): void {
    this.shown.set(false);
    this.pageTitle().nativeElement.focus();
  }
}

const withActionsTemplate = `<pr-banner variant="warning" title="Warning">
  ${description}
  ${actions}
</pr-banner>`;
@Component({
  selector: 'app-banner-with-actions-example',
  imports: [BANNER, ACTIONS],
  template: withActionsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerWithActionsExample {}

const dismissWithActionsTemplate = `<pr-banner title="Notice" dismissible>
  ${description}
  ${actions}
</pr-banner>`;
@Component({
  selector: 'app-banner-dismiss-with-actions-example',
  imports: [BANNER, ACTIONS],
  template: dismissWithActionsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerDismissWithActionsExample {}

const hiddenTitleTemplate = `<pr-banner variant="warning" title="Warning" hideTitle>
  ${description}
</pr-banner>`;
@Component({
  selector: 'app-banner-hidden-title-example',
  imports: [BANNER],
  template: hiddenTitleTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerHiddenTitleExample {}

const hiddenTitleActionsTemplate = `<pr-banner variant="warning" title="Warning" hideTitle>
  ${description}
  ${actions}
</pr-banner>`;
@Component({
  selector: 'app-banner-hidden-title-actions-example',
  imports: [BANNER, ACTIONS],
  template: hiddenTitleActionsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerHiddenTitleActionsExample {}

const customIconTemplate = `<pr-banner variant="upsell" title="Upsell" dismissible
  description="An example banner with a custom icon" [leadingVisual]="CopilotIcon" />`;
@Component({
  selector: 'app-banner-custom-icon-example',
  imports: [PrBanner],
  template: customIconTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerCustomIconExample {
  protected readonly CopilotIcon = CopilotIcon;
}

const customHeadingTemplate = `<pr-banner dismissible>
  <h3 prBannerTitle>Info</h3>
  ${description}
  ${actions}
</pr-banner>`;
@Component({
  selector: 'app-banner-custom-heading-example',
  imports: [BANNER, ACTIONS, PrBannerTitle],
  template: customHeadingTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerCustomHeadingExample {}

/** Column layout of the actions layout examples, as Primer's `Stack` in the Reference Stories. */
const actionsLayoutStackedTemplate = `<div style="display: flex; flex-direction: column; gap: var(--stack-gap-spacious)">
  <div style="display: flex; flex-direction: column; gap: var(--stack-gap-spacious); max-width: 320px">
    <h3 prHeading variant="small">Mobile (320px)</h3>
    <pr-banner title="Actions Layout: Stacked" aria-label="Actions Layout Stacked Mobile"
      description="Actions are displayed in a vertical stack on both mobile and desktop."
      actionsLayout="stacked">
      <button prButton prBannerPrimaryAction>Primary Action</button>
      <button prButton variant="invisible" prBannerSecondaryAction>Secondary Action</button>
    </pr-banner>
    <pr-banner title="Actions Layout: Stacked" aria-label="Actions Layout Stacked Mobile Dismissible"
      description="Actions are displayed in a vertical stack on both mobile and desktop."
      actionsLayout="stacked" dismissible>
      <button prButton prBannerPrimaryAction>Primary Action</button>
      <button prButton variant="invisible" prBannerSecondaryAction>Secondary Action</button>
    </pr-banner>
  </div>
  <div style="display: flex; flex-direction: column; gap: var(--stack-gap-spacious); max-width: 768px">
    <h3 prHeading variant="small">Desktop (768px)</h3>
    <pr-banner title="Actions Layout: Stacked" aria-label="Actions Layout Stacked Desktop"
      description="Actions are displayed in a vertical stack on both mobile and desktop."
      actionsLayout="stacked">
      <button prButton prBannerPrimaryAction>Primary Action</button>
      <button prButton variant="invisible" prBannerSecondaryAction>Secondary Action</button>
    </pr-banner>
    <pr-banner title="Actions Layout: Stacked" aria-label="Actions Layout Stacked Desktop Dismissible"
      description="Actions are displayed in a vertical stack on both mobile and desktop."
      actionsLayout="stacked" dismissible>
      <button prButton prBannerPrimaryAction>Primary Action</button>
      <button prButton variant="invisible" prBannerSecondaryAction>Secondary Action</button>
    </pr-banner>
  </div>
</div>`;
@Component({
  selector: 'app-banner-actions-layout-stacked-example',
  imports: [PrBanner, ACTIONS, PrHeading],
  template: actionsLayoutStackedTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerActionsLayoutStackedExample {}

const actionsLayoutInlineTemplate = `<div style="display: flex; flex-direction: column; gap: var(--stack-gap-spacious)">
  <div style="display: flex; flex-direction: column; gap: var(--stack-gap-spacious); max-width: 320px">
    <h3 prHeading variant="small">Mobile (320px)</h3>
    <pr-banner variant="warning" title="A short title" aria-label="Actions Layout Inline Mobile"
      description="A very short message." actionsLayout="inline">
      <button prButton prBannerPrimaryAction>Primary</button>
    </pr-banner>
    <pr-banner variant="warning" title="A short title" aria-label="Actions Layout Inline Mobile Dismissible"
      description="A very short message." actionsLayout="inline" dismissible>
      <button prButton prBannerPrimaryAction>Primary</button>
    </pr-banner>
  </div>
  <div style="display: flex; flex-direction: column; gap: var(--stack-gap-spacious); max-width: 768px">
    <h3 prHeading variant="small">Desktop (768px)</h3>
    <pr-banner variant="warning" title="A short title" aria-label="Actions Layout Inline Desktop"
      description="A very short message." actionsLayout="inline">
      <button prButton prBannerPrimaryAction>Primary</button>
      <button prButton variant="invisible" prBannerSecondaryAction>Secondary</button>
    </pr-banner>
    <pr-banner variant="warning" title="A short title" aria-label="Actions Layout Inline Desktop Dismissible"
      description="A very short message." actionsLayout="inline" dismissible>
      <button prButton prBannerPrimaryAction>Primary</button>
      <button prButton variant="invisible" prBannerSecondaryAction>Secondary</button>
    </pr-banner>
  </div>
</div>`;
@Component({
  selector: 'app-banner-actions-layout-inline-example',
  imports: [PrBanner, ACTIONS, PrHeading],
  template: actionsLayoutInlineTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerActionsLayoutInlineExample {}

const compactTemplate = `<pr-banner title="Info" layout="compact"
  description="Compact banners use less padding." />`;
@Component({
  selector: 'app-banner-compact-example',
  imports: [PrBanner],
  template: compactTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerCompactExample {}

const flushTemplate = `<div style="border: var(--borderWidth-thin) solid var(--borderColor-default);
  border-radius: var(--borderRadius-medium); overflow: hidden">
  <pr-banner variant="critical" title="Something went wrong loading custom fields."
    description="Please try again." actionsLayout="inline" flush>
    <button prButton prBannerPrimaryAction>Try again</button>
  </pr-banner>
  <p style="margin: 0; padding: var(--base-size-16)">Rest of the dialog content goes here</p>
</div>`;
@Component({
  selector: 'app-banner-flush-example',
  imports: [PrBanner, PrButton, PrBannerPrimaryAction],
  template: flushTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerFlushExample {}

const focusTemplate = `@if (hasError()) {
  <pr-banner #banner variant="critical" title="Error"
    description="Something went wrong. Please try again later." />
}
<button prButton type="button" (click)="update()">Update profile</button>`;
const focusClass = `readonly hasError = signal(false);
private readonly banner = viewChild('banner', { read: ElementRef });
private readonly injector = inject(Injector);

/** Shows the Banner and moves focus to it: the message is essential. */
update(): void {
  this.hasError.set(true);
  afterNextRender(() => this.banner()?.nativeElement.focus(), { injector: this.injector });
}`;
@Component({
  selector: 'app-banner-focus-example',
  imports: [PrBanner, PrButton],
  template: focusTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerFocusExample {
  readonly hasError = signal(false);
  private readonly banner = viewChild('banner', { read: ElementRef });
  private readonly injector = inject(Injector);

  /** Shows the Banner and moves focus to it: the message is essential. */
  update(): void {
    this.hasError.set(true);
    afterNextRender(() => this.banner()?.nativeElement.focus(), { injector: this.injector });
  }
}

const announceTemplate = `@if (saved()) {
  <pr-banner variant="success" title="Profile saved" announce dismissible
    description="Your changes are visible to everyone." (dismiss)="saved.set(false)" />
}
<button prButton type="button" (click)="saved.set(true)">Save profile</button>`;
const announceClass = `readonly saved = signal(false);`;
@Component({
  selector: 'app-banner-announce-example',
  imports: [PrBanner, PrButton],
  template: announceTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BannerAnnounceExample {
  readonly saved = signal(false);
}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: BannerDefaultExample,
      fullWidth: true,
      code: defaultTemplate,
      referenceStory: 'components-banner--default',
    },
    {
      id: 'critical',
      title: 'Critical',
      component: BannerCriticalExample,
      fullWidth: true,
      code: criticalTemplate,
      referenceStory: 'components-banner-features--critical',
    },
    {
      id: 'info',
      title: 'Info',
      component: BannerInfoExample,
      fullWidth: true,
      code: infoTemplate,
      referenceStory: 'components-banner-features--info',
    },
    {
      id: 'success',
      title: 'Success',
      component: BannerSuccessExample,
      fullWidth: true,
      code: successTemplate,
      referenceStory: 'components-banner-features--success',
    },
    {
      id: 'upsell',
      title: 'Upsell',
      component: BannerUpsellExample,
      fullWidth: true,
      code: upsellTemplate,
      referenceStory: 'components-banner-features--upsell',
    },
    {
      id: 'warning',
      title: 'Warning',
      component: BannerWarningExample,
      fullWidth: true,
      code: warningTemplate,
      referenceStory: 'components-banner-features--warning',
    },
    {
      id: 'dismiss',
      title: 'Dismiss',
      component: BannerDismissExample,
      fullWidth: true,
      code: withClass(dismissTemplate, dismissClass),
      referenceStory: 'components-banner-examples--dismiss-banner',
    },
    {
      id: 'with-actions',
      title: 'With actions',
      component: BannerWithActionsExample,
      fullWidth: true,
      code: withActionsTemplate,
      referenceStory: 'components-banner-features--with-actions',
    },
    {
      id: 'dismiss-with-actions',
      title: 'Dismissible with actions',
      component: BannerDismissWithActionsExample,
      fullWidth: true,
      code: dismissWithActionsTemplate,
      referenceStory: 'components-banner-features--dismiss-with-actions',
    },
    {
      id: 'hidden-title',
      title: 'Visually hidden title',
      component: BannerHiddenTitleExample,
      fullWidth: true,
      code: hiddenTitleTemplate,
      referenceStory: 'components-banner-features--with-hidden-title',
    },
    {
      id: 'hidden-title-actions',
      title: 'Visually hidden title with actions',
      component: BannerHiddenTitleActionsExample,
      fullWidth: true,
      code: hiddenTitleActionsTemplate,
      referenceStory: 'components-banner-features--with-hidden-title-and-actions',
    },
    {
      id: 'custom-icon',
      title: 'Custom Octicon',
      component: BannerCustomIconExample,
      fullWidth: true,
      code: customIconTemplate,
      referenceStory: 'components-banner-features--custom-icon',
    },
    {
      id: 'custom-heading',
      title: 'Custom heading level',
      component: BannerCustomHeadingExample,
      fullWidth: true,
      code: customHeadingTemplate,
      referenceStory: 'components-banner-examples--with-custom-heading',
    },
    {
      id: 'actions-layout-stacked',
      title: 'Actions layout: stacked',
      component: BannerActionsLayoutStackedExample,
      fullWidth: true,
      code: actionsLayoutStackedTemplate,
      referenceStory: 'components-banner-features--actions-layout-stacked',
    },
    {
      id: 'actions-layout-inline',
      title: 'Actions layout: inline',
      component: BannerActionsLayoutInlineExample,
      fullWidth: true,
      code: actionsLayoutInlineTemplate,
      referenceStory: 'components-banner-features--actions-layout-inline',
    },
    {
      id: 'compact',
      title: 'Compact',
      component: BannerCompactExample,
      fullWidth: true,
      code: compactTemplate,
    },
    {
      id: 'flush',
      title: 'Flush',
      component: BannerFlushExample,
      fullWidth: true,
      code: flushTemplate,
    },
    {
      id: 'focus',
      title: 'Move focus to an essential message',
      component: BannerFocusExample,
      fullWidth: true,
      code: withClass(focusTemplate, focusClass),
      referenceStory: 'components-banner-examples--with-user-action',
    },
    {
      id: 'announce',
      title: 'Announce a message',
      component: BannerAnnounceExample,
      fullWidth: true,
      code: withClass(announceTemplate, announceClass),
    },
  ],
  accessibility: [
    'A Banner is a region landmark (`role="region"`) named by its title, which is an `h2`. Keep the title short and say what kind of message it is (“Error”, “Billing”): the Octicon and the colors that show the Variant are decorative and not announced. If an `h2` does not fit the page’s heading structure, project `<h3 prBannerTitle>` (any level from `h2` to `h6`) instead of setting `title`. `aria-label` or `aria-labelledby` replace the title as the region’s name.',
    '`hideTitle` hides the title visually only: screen readers still read it, and it still names the region. Use it only when the description makes the kind of message clear on its own.',
    'Links in a rich description (`<pr-banner-description>`) are written as `<a prLink inline>`, so they are underlined and not told apart by color alone.',
    'A Banner that appears while the user works must reach screen reader users. If the message is essential (an error that blocks the task), move focus to the Banner: it has `tabindex="-1"`, so it can take focus without entering the tab order. Otherwise set `announce`: the Banner’s title and description are read in a polite live region when it appears, and focus stays where it is.',
    'With `dismissible`, the Banner shows an IconButton with a close Octicon, named “Dismiss banner” (translatable with `providePrimerI18n` and per Banner with `dismissLabel`). It emits `dismiss` on click, Enter, and Space; the Banner does not remove itself. When you remove it, move focus to a sensible place, e.g. the page title, so keyboard and screen reader users are not left on a removed element.',
    'Actions are native Buttons or links (`<button prButton prBannerPrimaryAction>`), so they keep their own semantics and keyboard behavior. Their visible label must be part of their accessible name. When the Banner is wide, the secondary action is shown before the primary one; the browser follows that visual order for keyboard focus where it supports `reading-flow`, as Primer React does.',
    'The dismiss IconButton and Buttons meet the 24×24 CSS pixel minimum target size. The text and Octicon colors of every Variant meet the contrast minimums in every Theme.',
    "See Primer's [Banner accessibility guidance](https://primer.style/product/components/banner/accessibility/).",
  ],
};
