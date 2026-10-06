import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PrButton } from 'ngx-primer/button';
import {
  ChevronRightIcon,
  CommentIcon,
  DownloadIcon,
  EyeIcon,
  GearIcon,
  HeartIcon,
  TriangleDownIcon,
} from 'ngx-primer/octicons';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs.

const defaultTemplate = `<button prButton>Default</button>`;
@Component({
  selector: 'app-button-default-example',
  imports: [PrButton],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonDefaultExample {}

const primaryTemplate = `<button prButton variant="primary">Primary</button>`;
@Component({
  selector: 'app-button-primary-example',
  imports: [PrButton],
  template: primaryTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonPrimaryExample {}

const dangerTemplate = `<button prButton variant="danger">Danger</button>`;
@Component({
  selector: 'app-button-danger-example',
  imports: [PrButton],
  template: dangerTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonDangerExample {}

const invisibleTemplate = `<button prButton variant="invisible">Invisible</button>`;
@Component({
  selector: 'app-button-invisible-example',
  imports: [PrButton],
  template: invisibleTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonInvisibleExample {}

const linkTemplate = `<button prButton variant="link">Link</button>`;
@Component({
  selector: 'app-button-link-example',
  imports: [PrButton],
  template: linkTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLinkExample {}

const smallTemplate = `<button prButton size="small">Small</button>`;
@Component({
  selector: 'app-button-small-example',
  imports: [PrButton],
  template: smallTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonSmallExample {}

const mediumTemplate = `<button prButton size="medium">Medium</button>`;
@Component({
  selector: 'app-button-medium-example',
  imports: [PrButton],
  template: mediumTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonMediumExample {}

const largeTemplate = `<button prButton size="large">Large</button>`;
@Component({
  selector: 'app-button-large-example',
  imports: [PrButton],
  template: largeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLargeExample {}

/** Spacing for examples with several Buttons in a row. */
const row = `style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--base-size-8)"`;

const leadingVisualTemplate = `<button prButton [leadingVisual]="HeartIcon">Leading visual</button>`;
@Component({
  selector: 'app-button-leading-visual-example',
  imports: [PrButton],
  template: leadingVisualTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLeadingVisualExample {
  protected readonly HeartIcon = HeartIcon;
}

const trailingVisualTemplate = `<button prButton [trailingVisual]="EyeIcon">Trailing visual</button>`;
@Component({
  selector: 'app-button-trailing-visual-example',
  imports: [PrButton],
  template: trailingVisualTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonTrailingVisualExample {
  protected readonly EyeIcon = EyeIcon;
}

const trailingActionTemplate = `<button prButton [trailingAction]="TriangleDownIcon">Trailing action</button>`;
@Component({
  selector: 'app-button-trailing-action-example',
  imports: [PrButton],
  template: trailingActionTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonTrailingActionExample {
  protected readonly TriangleDownIcon = TriangleDownIcon;
}

const counterTemplate = `<button prButton [count]="watchers()" (click)="watchers.set(watchers() + 1)">Watch</button>`;
@Component({
  selector: 'app-button-counter-example',
  imports: [PrButton],
  template: counterTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonCounterExample {
  protected readonly watchers = signal(0);
}

const counterVariantsTemplate = `<div ${row}>
  <button prButton [count]="0">Watch</button>
  <button prButton variant="primary" [count]="0">Watch</button>
  <button prButton variant="primary" disabled [count]="0">Watch</button>
  <button prButton variant="danger" [count]="0">Watch</button>
  <button prButton variant="danger" disabled [count]="0">Watch</button>
  <button prButton variant="invisible" [count]="0">Watch</button>
  <button prButton variant="invisible" disabled [count]="0">Watch</button>
</div>`;
@Component({
  selector: 'app-button-counter-variants-example',
  imports: [PrButton],
  template: counterVariantsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonCounterVariantsExample {}

const counterWithoutLabelTemplate = `<button prButton aria-label="Comments" [leadingVisual]="CommentIcon" [count]="3"></button>`;
@Component({
  selector: 'app-button-counter-without-label-example',
  imports: [PrButton],
  template: counterWithoutLabelTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonCounterWithoutLabelExample {
  protected readonly CommentIcon = CommentIcon;
}

const visualsTemplate = `<div ${row}>
  <button prButton [leadingVisual]="HeartIcon" [count]="4"
    [trailingAction]="TriangleDownIcon">Default</button>
  <button prButton variant="primary" [leadingVisual]="HeartIcon" [count]="4"
    [trailingAction]="TriangleDownIcon">Primary</button>
  <button prButton variant="danger" [leadingVisual]="HeartIcon" [count]="4"
    [trailingAction]="TriangleDownIcon">Danger</button>
  <button prButton variant="invisible" [leadingVisual]="HeartIcon" [count]="4"
    [trailingAction]="TriangleDownIcon">Invisible</button>
  <button prButton variant="link" [leadingVisual]="HeartIcon"
    [trailingVisual]="EyeIcon">Link</button>
</div>`;
@Component({
  selector: 'app-button-visuals-example',
  imports: [PrButton],
  template: visualsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonVisualsExample {
  protected readonly HeartIcon = HeartIcon;
  protected readonly EyeIcon = EyeIcon;
  protected readonly TriangleDownIcon = TriangleDownIcon;
}

const visualSizesTemplate = `<div ${row}>
  <button prButton size="small" [leadingVisual]="HeartIcon" [trailingVisual]="EyeIcon"
    [trailingAction]="TriangleDownIcon">Small</button>
  <button prButton size="medium" [leadingVisual]="HeartIcon" [trailingVisual]="EyeIcon"
    [trailingAction]="TriangleDownIcon">Medium</button>
  <button prButton size="large" [leadingVisual]="HeartIcon" [trailingVisual]="EyeIcon"
    [trailingAction]="TriangleDownIcon">Large</button>
  <button prButton size="small" [count]="12">Small</button>
  <button prButton size="large" [count]="12">Large</button>
</div>`;
@Component({
  selector: 'app-button-visual-sizes-example',
  imports: [PrButton],
  template: visualSizesTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonVisualSizesExample {
  protected readonly HeartIcon = HeartIcon;
  protected readonly EyeIcon = EyeIcon;
  protected readonly TriangleDownIcon = TriangleDownIcon;
}

const blockTemplate = `<button prButton block>Default</button>`;
@Component({
  selector: 'app-button-block-example',
  imports: [PrButton],
  template: blockTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonBlockExample {}

const alignContentTemplate = `<div style="display: grid; gap: var(--base-size-8)">
  <button prButton block [leadingVisual]="GearIcon"
    [trailingAction]="TriangleDownIcon">Centered</button>
  <button prButton block alignContent="start" [leadingVisual]="GearIcon"
    [trailingAction]="TriangleDownIcon">Aligned to the start</button>
</div>`;
@Component({
  selector: 'app-button-align-content-example',
  imports: [PrButton],
  template: alignContentTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonAlignContentExample {
  protected readonly GearIcon = GearIcon;
  protected readonly TriangleDownIcon = TriangleDownIcon;
}

const inactiveTemplate = `<div ${row}>
  <span id="inactive-state" hidden>Inactive</span>
  <button prButton inactive aria-describedby="inactive-state">Default</button>
  <button prButton variant="primary" inactive aria-describedby="inactive-state">Primary</button>
  <button prButton variant="danger" inactive aria-describedby="inactive-state">Danger</button>
  <button prButton variant="invisible" inactive aria-describedby="inactive-state">Invisible</button>
</div>`;
@Component({
  selector: 'app-button-inactive-example',
  imports: [PrButton],
  template: inactiveTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonInactiveExample {}

const labelWrapTemplate = `<div style="display: grid; gap: var(--base-size-8); width: 200px">
  <button prButton labelWrap>This button label will wrap if the label is too long</button>
  <button prButton size="small" labelWrap>
    This small button label will wrap if the label is too long
  </button>
  <button prButton size="large" labelWrap>
    This large button label will wrap if the label is too long
  </button>
  <button prButton labelWrap [leadingVisual]="HeartIcon" [trailingVisual]="EyeIcon">
    This button label will wrap if the label is too long
  </button>
</div>`;
@Component({
  selector: 'app-button-label-wrap-example',
  imports: [PrButton],
  template: labelWrapTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLabelWrapExample {
  protected readonly HeartIcon = HeartIcon;
  protected readonly EyeIcon = EyeIcon;
}

const notificationIndicatorTemplate = `<div ${row}>
  <span id="inbox-activity" hidden>New activity</span>
  <button prButton notificationIndicator="button" aria-describedby="inbox-activity">Inbox</button>
  <span id="view-update" hidden>Update available</span>
  <button prButton [leadingVisual]="GearIcon" notificationIndicator="leadingVisual"
    aria-describedby="view-update">View</button>
</div>`;
@Component({
  selector: 'app-button-notification-indicator-example',
  imports: [PrButton],
  template: notificationIndicatorTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonNotificationIndicatorExample {
  protected readonly GearIcon = GearIcon;
}

const loadingTemplate = `<button prButton loading>Default</button>`;
@Component({
  selector: 'app-button-loading-example',
  imports: [PrButton],
  template: loadingTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLoadingExample {}

const loadingCustomAnnouncementTemplate = `<button prButton loading loadingAnnouncement="This is a custom loading announcement">
  Default
</button>`;
@Component({
  selector: 'app-button-loading-custom-announcement-example',
  imports: [PrButton],
  template: loadingCustomAnnouncementTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLoadingCustomAnnouncementExample {}

const loadingLeadingVisualTemplate = `<button prButton loading [leadingVisual]="DownloadIcon">Export</button>`;
@Component({
  selector: 'app-button-loading-leading-visual-example',
  imports: [PrButton],
  template: loadingLeadingVisualTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLoadingLeadingVisualExample {
  protected readonly DownloadIcon = DownloadIcon;
}

const loadingTrailingVisualTemplate = `<button prButton loading [trailingVisual]="DownloadIcon">Export</button>`;
@Component({
  selector: 'app-button-loading-trailing-visual-example',
  imports: [PrButton],
  template: loadingTrailingVisualTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLoadingTrailingVisualExample {
  protected readonly DownloadIcon = DownloadIcon;
}

const loadingTrailingActionTemplate = `<button prButton loading [trailingAction]="TriangleDownIcon">Export dropdown</button>`;
@Component({
  selector: 'app-button-loading-trailing-action-example',
  imports: [PrButton],
  template: loadingTrailingActionTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLoadingTrailingActionExample {
  protected readonly TriangleDownIcon = TriangleDownIcon;
}

const loadingVariantsTemplate = `<div ${row}>
  <button prButton loading [count]="4">Default</button>
  <button prButton variant="primary" loading [leadingVisual]="DownloadIcon">Primary</button>
  <button prButton variant="danger" loading>Danger</button>
  <button prButton variant="invisible" loading [trailingVisual]="DownloadIcon">Invisible</button>
  <button prButton size="small" loading>Small</button>
  <button prButton size="large" loading [leadingVisual]="DownloadIcon">Large</button>
</div>`;
@Component({
  selector: 'app-button-loading-variants-example',
  imports: [PrButton],
  template: loadingVariantsTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLoadingVariantsExample {
  protected readonly DownloadIcon = DownloadIcon;
}

const loadingTriggerTemplate = `<button prButton [leadingVisual]="DownloadIcon" [loading]="exporting()" (click)="export()">Export</button>`;
@Component({
  selector: 'app-button-loading-trigger-example',
  imports: [PrButton],
  template: loadingTriggerTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLoadingTriggerExample {
  protected readonly DownloadIcon = DownloadIcon;
  protected readonly exporting = signal(false);

  /** Pretends to export for three seconds. */
  protected export(): void {
    this.exporting.set(true);
    setTimeout(() => this.exporting.set(false), 3000);
  }
}

const linkButtonTemplate = `<div ${row}>
  <a prButton href="#">Default</a>
  <a prButton href="#" variant="primary" [leadingVisual]="HeartIcon">Leading visual</a>
  <a prButton href="#" [trailingAction]="ChevronRightIcon">Trailing action</a>
  <a prButton href="#" variant="invisible" [count]="7">Invisible</a>
  <a prButton href="#" variant="link">Link</a>
</div>`;
@Component({
  selector: 'app-button-link-button-example',
  imports: [PrButton],
  template: linkButtonTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLinkButtonExample {
  protected readonly HeartIcon = HeartIcon;
  protected readonly ChevronRightIcon = ChevronRightIcon;
}

const linkButtonLoadingTemplate = `<a prButton href="#" loading [leadingVisual]="DownloadIcon">Export</a>`;
@Component({
  selector: 'app-button-link-button-loading-example',
  imports: [PrButton],
  template: linkButtonLoadingTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLinkButtonLoadingExample {
  protected readonly DownloadIcon = DownloadIcon;
}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: ButtonDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-button--default',
    },
    {
      id: 'primary',
      title: 'Primary',
      component: ButtonPrimaryExample,
      code: primaryTemplate,
      referenceStory: 'components-button-features--primary',
    },
    {
      id: 'danger',
      title: 'Danger',
      component: ButtonDangerExample,
      code: dangerTemplate,
      referenceStory: 'components-button-features--danger',
    },
    {
      id: 'invisible',
      title: 'Invisible',
      component: ButtonInvisibleExample,
      code: invisibleTemplate,
      referenceStory: 'components-button-features--invisible',
    },
    {
      id: 'link',
      title: 'Link',
      component: ButtonLinkExample,
      code: linkTemplate,
      referenceStory: 'components-button-features--link',
    },
    {
      id: 'small',
      title: 'Small',
      component: ButtonSmallExample,
      code: smallTemplate,
      referenceStory: 'components-button-features--small',
    },
    {
      id: 'medium',
      title: 'Medium',
      component: ButtonMediumExample,
      code: mediumTemplate,
      referenceStory: 'components-button-features--medium',
    },
    {
      id: 'large',
      title: 'Large',
      component: ButtonLargeExample,
      code: largeTemplate,
      referenceStory: 'components-button-features--large',
    },
    {
      id: 'leading-visual',
      title: 'Leading visual',
      component: ButtonLeadingVisualExample,
      code: leadingVisualTemplate,
      referenceStory: 'components-button-features--leading-visual',
    },
    {
      id: 'trailing-visual',
      title: 'Trailing visual',
      component: ButtonTrailingVisualExample,
      code: trailingVisualTemplate,
      referenceStory: 'components-button-features--trailing-visual',
    },
    {
      id: 'trailing-action',
      title: 'Trailing action',
      component: ButtonTrailingActionExample,
      code: trailingActionTemplate,
      referenceStory: 'components-button-features--trailing-action',
    },
    {
      id: 'visuals',
      title: 'Visuals in every Variant',
      component: ButtonVisualsExample,
      code: visualsTemplate,
    },
    {
      id: 'visual-sizes',
      title: 'Visuals in every Size',
      component: ButtonVisualSizesExample,
      code: visualSizesTemplate,
    },
    {
      id: 'counter',
      title: 'Counter',
      component: ButtonCounterExample,
      code: counterTemplate,
      referenceStory: 'components-button-features--trailing-counter',
    },
    {
      id: 'counter-variants',
      title: 'Counter in every Variant',
      component: ButtonCounterVariantsExample,
      code: counterVariantsTemplate,
      referenceStory: 'components-button-features--trailing-counter-all-variants',
    },
    {
      id: 'counter-without-label',
      title: 'Counter without a label',
      component: ButtonCounterWithoutLabelExample,
      code: counterWithoutLabelTemplate,
      referenceStory: 'components-button-features--trailing-counter-with-no-text',
    },
    {
      id: 'block',
      title: 'Block',
      component: ButtonBlockExample,
      fullWidth: true,
      code: blockTemplate,
      referenceStory: 'components-button-features--block',
    },
    {
      id: 'align-content',
      title: 'Content alignment',
      component: ButtonAlignContentExample,
      fullWidth: true,
      code: alignContentTemplate,
    },
    {
      id: 'inactive',
      title: 'Inactive',
      component: ButtonInactiveExample,
      code: inactiveTemplate,
      referenceStory: 'components-button-features--inactive',
    },
    {
      id: 'label-wrap',
      title: 'Label wrap',
      component: ButtonLabelWrapExample,
      code: labelWrapTemplate,
      referenceStory: 'components-button-features--label-wrap',
    },
    {
      id: 'notification-indicator',
      title: 'Notification indicator',
      component: ButtonNotificationIndicatorExample,
      code: notificationIndicatorTemplate,
    },
    {
      id: 'loading',
      title: 'Loading',
      component: ButtonLoadingExample,
      code: loadingTemplate,
      referenceStory: 'components-button-features--loading',
    },
    {
      id: 'loading-custom-announcement',
      title: 'Loading with a custom announcement',
      component: ButtonLoadingCustomAnnouncementExample,
      code: loadingCustomAnnouncementTemplate,
      referenceStory: 'components-button-features--loading-custom-announcement',
    },
    {
      id: 'loading-leading-visual',
      title: 'Loading with a Leading Visual',
      component: ButtonLoadingLeadingVisualExample,
      code: loadingLeadingVisualTemplate,
      referenceStory: 'components-button-features--loading-with-leading-visual',
    },
    {
      id: 'loading-trailing-visual',
      title: 'Loading with a Trailing Visual',
      component: ButtonLoadingTrailingVisualExample,
      code: loadingTrailingVisualTemplate,
      referenceStory: 'components-button-features--loading-with-trailing-visual',
    },
    {
      id: 'loading-trailing-action',
      title: 'Loading with a Trailing Action',
      component: ButtonLoadingTrailingActionExample,
      code: loadingTrailingActionTemplate,
      referenceStory: 'components-button-features--loading-with-trailing-action',
    },
    {
      id: 'loading-variants',
      title: 'Loading in other Variants and Sizes',
      component: ButtonLoadingVariantsExample,
      code: loadingVariantsTemplate,
    },
    {
      id: 'loading-trigger',
      title: 'Start loading on click',
      component: ButtonLoadingTriggerExample,
      code: loadingTriggerTemplate,
      referenceStory: 'components-button-features--loading-trigger',
    },
    {
      id: 'link-button',
      title: 'On a link',
      component: ButtonLinkButtonExample,
      code: linkButtonTemplate,
    },
    {
      id: 'link-button-loading',
      title: 'Loading on a link',
      component: ButtonLinkButtonLoadingExample,
      code: linkButtonLoadingTemplate,
      referenceStory: 'components-linkbutton-features--loading-with-leading-visual',
    },
  ],
  accessibility: [
    '`prButton` styles a native `<button>` and leaves its semantics alone: role, focus, keyboard activation with Enter and Space, `disabled`, and form submission work as on any button. Inside a form, set `type="button"` on Buttons that should not submit it.',
    "The label is the Button's accessible name. Name the action (“Save changes”, “Delete repository”): a Variant only changes the color, so the label has to carry the meaning on its own.",
    'A disabled Button cannot be focused and does not say why it is unavailable. Prefer keeping the Button enabled and explaining the problem when it is used.',
    'On `<a href>`, `prButton` keeps the link: use it for navigation and a `<button>` for actions. It looks the same as on a button.',
    'Leading Visual, Trailing Visual, and Trailing Action are decorative and hidden from screen readers, so the label must carry the meaning. A Trailing Action that opens something needs `aria-haspopup` and `aria-expanded` on the Button. A Button with only a Counter and a Leading Visual needs an `aria-label`.',
    'The Counter is read in parentheses after the label (“Watch (3)”). If the count changes while the user is on the page, announce the change yourself if it matters.',
    '`inactive` makes the Button look unavailable and sets `aria-disabled="true"`, as primer.style asks (Primer React sets no ARIA for it): screen readers say it is unavailable, but it stays focusable and clickable. Say why it is unavailable, e.g. with `aria-describedby` or by explaining on click.',
    'While `loading`, the Button keeps focus and its name, gets `aria-disabled="true"`, and ignores clicks (also form submission and link navigation). It is described by the loading announcement, and when `loading` turns on, the announcement is read in a polite live region that exists from the first render. The announcement defaults to “Loading”; set `loadingAnnouncement` (or `button.loadingAnnouncement` with `providePrimerI18n`) to say what is happening, e.g. “Saving profile”. When loading fails, move focus to the error message.',
    'Write `id`, `aria-describedby`, `aria-labelledby`, and `aria-disabled` as static attributes on a Button that uses `loading` or `inactive`: it extends them while loading or inactive.',
    "See Primer's [Button accessibility guidance](https://primer.style/product/components/button/accessibility/).",
  ],
};
