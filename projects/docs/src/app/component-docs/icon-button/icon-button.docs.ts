import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PrIconButton } from 'ngx-primer/icon-button';
import { BellIcon, DownloadIcon, GearIcon, HeartIcon, SearchIcon } from 'ngx-primer/octicons';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs.

const defaultTemplate = `<button prIconButton [icon]="HeartIcon" aria-label="Favorite"></button>`;
@Component({
  selector: 'app-icon-button-default-example',
  imports: [PrIconButton],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class IconButtonDefaultExample {
  protected readonly HeartIcon = HeartIcon;
}

const primaryTemplate = `<button prIconButton variant="primary" [icon]="HeartIcon" aria-label="Favorite"></button>`;
@Component({
  selector: 'app-icon-button-primary-example',
  imports: [PrIconButton],
  template: primaryTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class IconButtonPrimaryExample {
  protected readonly HeartIcon = HeartIcon;
}

const dangerTemplate = `<button prIconButton variant="danger" [icon]="HeartIcon" aria-label="Favorite"></button>`;
@Component({
  selector: 'app-icon-button-danger-example',
  imports: [PrIconButton],
  template: dangerTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class IconButtonDangerExample {
  protected readonly HeartIcon = HeartIcon;
}

const invisibleTemplate = `<button prIconButton variant="invisible" [icon]="HeartIcon" aria-label="Favorite"></button>`;
@Component({
  selector: 'app-icon-button-invisible-example',
  imports: [PrIconButton],
  template: invisibleTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class IconButtonInvisibleExample {
  protected readonly HeartIcon = HeartIcon;
}

const smallTemplate = `<button prIconButton size="small" [icon]="HeartIcon" aria-label="Favorite"></button>`;
@Component({
  selector: 'app-icon-button-small-example',
  imports: [PrIconButton],
  template: smallTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class IconButtonSmallExample {
  protected readonly HeartIcon = HeartIcon;
}

const mediumTemplate = `<button prIconButton size="medium" [icon]="HeartIcon" aria-label="Favorite"></button>`;
@Component({
  selector: 'app-icon-button-medium-example',
  imports: [PrIconButton],
  template: mediumTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class IconButtonMediumExample {
  protected readonly HeartIcon = HeartIcon;
}

const largeTemplate = `<button prIconButton size="large" [icon]="HeartIcon" aria-label="Favorite"></button>`;
@Component({
  selector: 'app-icon-button-large-example',
  imports: [PrIconButton],
  template: largeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class IconButtonLargeExample {
  protected readonly HeartIcon = HeartIcon;
}

const disabledTemplate = `<button prIconButton disabled [icon]="HeartIcon" aria-label="Favorite"></button>`;
@Component({
  selector: 'app-icon-button-disabled-example',
  imports: [PrIconButton],
  template: disabledTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class IconButtonDisabledExample {
  protected readonly HeartIcon = HeartIcon;
}

/** Spacing for examples with several IconButtons in a row. */
const row = `style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--base-size-8)"`;

const notificationIndicatorTemplate = `<div ${row}>
  <button prIconButton [icon]="BellIcon" aria-label="Notifications (new activity)"
    notificationIndicator="icon"></button>
  <button prIconButton [icon]="GearIcon" aria-label="Settings (update available)"
    notificationIndicator="button"></button>
</div>`;
@Component({
  selector: 'app-icon-button-notification-indicator-example',
  imports: [PrIconButton],
  template: notificationIndicatorTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class IconButtonNotificationIndicatorExample {
  protected readonly BellIcon = BellIcon;
  protected readonly GearIcon = GearIcon;
}

const loadingTemplate = `<button prIconButton loading variant="primary" [icon]="HeartIcon" aria-label="Primary"></button>`;
@Component({
  selector: 'app-icon-button-loading-example',
  imports: [PrIconButton],
  template: loadingTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class IconButtonLoadingExample {
  protected readonly HeartIcon = HeartIcon;
}

const loadingTriggerTemplate = `<button prIconButton [icon]="DownloadIcon" aria-label="Download"
  [loading]="downloading()" (click)="download()"></button>`;
@Component({
  selector: 'app-icon-button-loading-trigger-example',
  imports: [PrIconButton],
  template: loadingTriggerTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class IconButtonLoadingTriggerExample {
  protected readonly DownloadIcon = DownloadIcon;
  protected readonly downloading = signal(false);

  /** Pretends to download for three seconds. */
  protected download(): void {
    this.downloading.set(true);
    setTimeout(() => this.downloading.set(false), 3000);
  }
}

const linkTemplate = `<div ${row}>
  <a prIconButton href="#" [icon]="SearchIcon" aria-label="Search"></a>
  <a prIconButton href="#" variant="invisible" [icon]="GearIcon" aria-label="Settings"></a>
</div>`;
@Component({
  selector: 'app-icon-button-link-example',
  imports: [PrIconButton],
  template: linkTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class IconButtonLinkExample {
  protected readonly SearchIcon = SearchIcon;
  protected readonly GearIcon = GearIcon;
}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: IconButtonDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-iconbutton--default',
    },
    {
      id: 'primary',
      title: 'Primary',
      component: IconButtonPrimaryExample,
      code: primaryTemplate,
      referenceStory: 'components-iconbutton-features--primary',
    },
    {
      id: 'danger',
      title: 'Danger',
      component: IconButtonDangerExample,
      code: dangerTemplate,
      referenceStory: 'components-iconbutton-features--danger',
    },
    {
      id: 'invisible',
      title: 'Invisible',
      component: IconButtonInvisibleExample,
      code: invisibleTemplate,
      referenceStory: 'components-iconbutton-features--invisible',
    },
    {
      id: 'small',
      title: 'Small',
      component: IconButtonSmallExample,
      code: smallTemplate,
      referenceStory: 'components-iconbutton-features--small',
    },
    {
      id: 'medium',
      title: 'Medium',
      component: IconButtonMediumExample,
      code: mediumTemplate,
      referenceStory: 'components-iconbutton-features--medium',
    },
    {
      id: 'large',
      title: 'Large',
      component: IconButtonLargeExample,
      code: largeTemplate,
      referenceStory: 'components-iconbutton-features--large',
    },
    {
      id: 'disabled',
      title: 'Disabled',
      component: IconButtonDisabledExample,
      code: disabledTemplate,
      referenceStory: 'components-iconbutton-features--disabled',
    },
    {
      id: 'notification-indicator',
      title: 'Notification indicator',
      component: IconButtonNotificationIndicatorExample,
      code: notificationIndicatorTemplate,
    },
    {
      id: 'loading',
      title: 'Loading',
      component: IconButtonLoadingExample,
      code: loadingTemplate,
      referenceStory: 'components-iconbutton-features--loading',
    },
    {
      id: 'loading-trigger',
      title: 'Loading trigger',
      component: IconButtonLoadingTriggerExample,
      code: loadingTriggerTemplate,
      referenceStory: 'components-iconbutton-features--loading-trigger',
    },
    {
      id: 'link',
      title: 'On a link',
      component: IconButtonLinkExample,
      code: linkTemplate,
    },
  ],
  accessibility: [
    '`prIconButton` styles a native `<button>` or `<a href>` and leaves its semantics alone: role, focus, keyboard activation, `disabled`, and form submission work as on any button or link. Inside a form, set `type="button"` on IconButtons that should not submit it.',
    '`aria-label` is the IconButton’s accessible name, and it is required together with `icon`: a template without either does not compile (error `NG8008`), so no IconButton can end up without a name. Write it as a static attribute or bind it with `[aria-label]`; `[attr.aria-label]` does not satisfy the input. Name the action (“Search”, “Dismiss banner”), not the Octicon (“Magnifying glass”).',
    'The Octicon is decorative and hidden from screen readers. Pick one that clearly stands for its `aria-label`, so that voice control users can say “click search” and everyone else can guess its purpose.',
    'A Variant only changes colors. Tell IconButtons apart by their Octicons, not by their Variant.',
    'Every Size meets the 24×24 CSS pixel minimum target size: small is 28, medium 32, and large 40 pixels square.',
    'Primer React shows the `aria-label` as a tooltip on hover and keyboard focus. ngx-primer adds that tooltip in milestone 2 as an addition: templates written today keep working without changes.',
    'A disabled IconButton cannot be focused and does not say why it is unavailable. Prefer keeping it enabled and explaining the problem when it is used, or make it `inactive`: it then looks unavailable and has `aria-disabled="true"`, as primer.style asks, but stays focusable and clickable.',
    'While `loading`, the IconButton keeps focus and its `aria-label`, gets `aria-disabled="true"`, and ignores clicks. It is described by the loading announcement, which is also read in a polite live region when `loading` turns on. Set `loadingAnnouncement` (or `button.loadingAnnouncement` with `providePrimerI18n`) to say what is happening, e.g. “Downloading”.',
    'The notification dot is not announced: say what it means in the `aria-label`, e.g. “Notifications (new activity)”.',
    "See Primer's [IconButton accessibility guidance](https://primer.style/product/components/icon-button/accessibility/).",
  ],
};
