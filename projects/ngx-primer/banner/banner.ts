import {
  afterNextRender,
  type AfterContentInit,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  type ElementRef,
  inject,
  input,
  isDevMode,
  output,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { injectPrimerI18n } from 'ngx-primer/i18n';
import { PrIconButton } from 'ngx-primer/icon-button';
import {
  loadStyles,
  PrButtonStyles,
  PrLiveRegion,
  PrVisuallyHiddenStyles,
} from 'ngx-primer/internal';
import {
  AlertIcon,
  CheckCircleIcon,
  InfoIcon,
  PrOcticon,
  type PrOcticonData,
  StopIcon,
  XIcon,
} from 'ngx-primer/octicons';
import { PR_BANNER_CONTEXT } from './banner-context';
import { PrBannerPrimaryAction, PrBannerSecondaryAction, PrBannerTitle } from './banner-parts';

/** The kind of message a Banner shows. Matches `variant` on Primer React's `Banner`. */
export type PrBannerVariant = 'critical' | 'info' | 'success' | 'upsell' | 'warning';

/** The padding of a Banner: `compact` halves it. Matches `layout` on Primer React's `Banner`. */
export type PrBannerLayout = 'default' | 'compact';

/**
 * How a Banner arranges its actions. `default` puts them next to the text when the Banner is at
 * least 500px wide and below it otherwise, `inline` keeps them next to the text (below it on
 * narrow viewports), `stacked` always puts them below the text. Matches `actionsLayout` on
 * Primer React's `Banner`.
 */
export type PrBannerActionsLayout = 'default' | 'inline' | 'stacked';

const VARIANT_ICONS: Record<PrBannerVariant, PrOcticonData> = {
  critical: StopIcon,
  info: InfoIcon,
  success: CheckCircleIcon,
  upsell: InfoIcon,
  warning: AlertIcon,
};

let nextId = 0;

/**
 * Style loader for Primer React's `Banner.module.css`, ported to `banner.css`. The Banner loads
 * it after Button's styles, so its rules for the dismiss IconButton win as in Primer React.
 * Not exported from the entry point.
 */
@Component({
  // Every loader needs its own selector (see PrStyleLoader). Never rendered.
  selector: 'pr-banner-styles',
  template: '',
  styleUrl: './banner.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrBannerStyles {}

/**
 * Shows a message at the top of a page or section: an Octicon and colors for the `variant`, a
 * title, a description, and up to two actions.
 *
 * The Banner is a region landmark (`role="region"`) named by its title, which is an `h2`. For
 * another heading level, project `<h3 prBannerTitle>` (up to `h6`) instead of setting `title`.
 * `hideTitle` hides the title visually; screen readers still read it. The Octicon is
 * decorative: say what kind of message it is in the title.
 *
 * With `dismissible`, the Banner shows a dismiss IconButton (`Dismiss banner`, translatable with
 * `providePrimerI18n` and `dismissLabel`) and emits `dismiss` when it is activated. The Banner
 * does not hide itself: remove it in your app and move focus to a sensible place.
 *
 * For a Banner that appears while the user works, either move focus to it (it has
 * `tabindex="-1"`) when the message is essential, or set `announce` so screen readers read its
 * title and description without moving focus.
 *
 * @slot default - Content after the description: `<h3 prBannerTitle>` and
 * `<pr-banner-description>` for a custom heading level or a rich description.
 * @slot [prBannerPrimaryAction] - The primary action, e.g. `<button prButton prBannerPrimaryAction>`.
 * @slot [prBannerSecondaryAction] - The secondary action, e.g.
 * `<button prButton variant="invisible" prBannerSecondaryAction>`.
 *
 * @example
 * <pr-banner variant="warning" title="Billing" description="Your trial ends in 3 days." dismissible
 *   (dismiss)="hideBanner()">
 *   <button prButton prBannerPrimaryAction>Upgrade</button>
 *   <button prButton variant="invisible" prBannerSecondaryAction>Remind me later</button>
 * </pr-banner>
 */
@Component({
  selector: 'pr-banner',
  imports: [PrIconButton, PrOcticon],
  template: `
    <div data-component="Banner.Icon" class="pr-Banner-BannerIcon">
      <pr-octicon [icon]="icon()" />
    </div>
    <div class="pr-Banner-BannerContainer">
      <div #content data-component="Banner.Content" class="pr-Banner-BannerContent">
        @if (title(); as title) {
          <h2
            class="pr-Banner-BannerTitle"
            [class.pr-VisuallyHidden]="hideTitle()"
            [id]="titleId"
            data-component="Banner.Title"
            data-banner-title=""
          >
            {{ title }}
          </h2>
        }
        @if (description(); as description) {
          <div class="pr-Banner-BannerDescription" data-component="Banner.Description">
            {{ description }}
          </div>
        }
        <ng-content />
      </div>
      @if (hasActions()) {
        <div class="pr-Banner-BannerActions" data-component="Banner.Actions">
          <div class="pr-Banner-BannerActionsContainer">
            <ng-content select="[prBannerPrimaryAction]" />
            <ng-content select="[prBannerSecondaryAction]" />
          </div>
        </div>
      }
    </div>
    @if (dismissible()) {
      <button
        prIconButton
        type="button"
        variant="invisible"
        class="pr-Banner-BannerDismiss"
        [icon]="XIcon"
        [aria-label]="dismissText()"
        (click)="dismiss.emit()"
      ></button>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: PR_BANNER_CONTEXT, useFactory: () => inject(PrBanner) }],
  host: {
    class: 'pr-Banner',
    'data-component': 'Banner',
    role: 'region',
    tabindex: '-1',
    // `title` is an input; without this, a static `title="…"` would also stay on the element as
    // a native tooltip.
    '[attr.title]': 'null',
    '[attr.aria-labelledby]': 'labelledBy()',
    '[attr.aria-label]': 'ariaLabelledby() ? null : ariaLabel()',
    '[attr.data-variant]': 'variant()',
    '[attr.data-layout]': 'layout()',
    '[attr.data-actions-layout]': 'actionsLayout()',
    '[attr.data-dismissible]': "dismissible() ? '' : null",
    '[attr.data-has-actions]': "hasActions() ? '' : null",
    '[attr.data-title-hidden]': "hideTitle() ? '' : null",
    '[attr.data-flush]': "flush() ? '' : null",
  },
})
export class PrBanner implements AfterContentInit {
  /** The kind of message. Sets the colors and the Octicon. */
  readonly variant = input<PrBannerVariant>('info');

  /**
   * The title, rendered as an `h2`. It names the Banner's region. Required, unless you project
   * an `<h3 prBannerTitle>` (any level from `h2` to `h6`) instead.
   */
  readonly title = input<string>();

  /**
   * Supplemental text below the title. For rich content such as links, project
   * `<pr-banner-description>` instead.
   */
  readonly description = input<string>();

  /** Hides the title visually. Screen readers still read it, and it still names the region. */
  readonly hideTitle = input(false, { transform: booleanAttribute });

  /**
   * An Octicon that replaces the Variant's Octicon, e.g. `CopilotIcon` from `ngx-primer/octicons`.
   * Only for the `info` and `upsell` Variants; the others always show their own Octicon.
   */
  readonly leadingVisual = input<PrOcticonData>();

  /** `compact` reduces the padding. */
  readonly layout = input<PrBannerLayout>('default');

  /** Where the actions go relative to the text. */
  readonly actionsLayout = input<PrBannerActionsLayout>('default');

  /**
   * Removes the side borders and the rounded corners, for a Banner that spans a confined space
   * such as a dialog, card, or table.
   */
  readonly flush = input(false, { transform: booleanAttribute });

  /** Shows a dismiss IconButton that emits `dismiss`. The Banner does not hide itself. */
  readonly dismissible = input(false, { transform: booleanAttribute });

  /**
   * The accessible name of the dismiss IconButton. Leave it unset to use the app's text
   * (`banner.dismissLabel` of `providePrimerI18n`, `Dismiss banner` by default).
   */
  readonly dismissLabel = input<string | undefined>(undefined);

  /**
   * Announces the title and description through a polite live region when the Banner appears in
   * the browser, without moving focus. Use it for a Banner that appears while the user works and
   * whose message is not essential; for an essential message, move focus to the Banner instead.
   */
  readonly announce = input(false, { transform: booleanAttribute });

  /** Names the region instead of the title. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  /** Ids of the elements that name the region instead of the title. Wins over `aria-label`. */
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });

  /** Emits when the dismiss IconButton is activated. Remove the Banner in response. */
  readonly dismiss = output<void>();

  /** Id of the `h2` rendered for `title`, also given to a projected `prBannerTitle`. */
  readonly titleId = `pr-banner-${nextId++}-title`;

  protected readonly XIcon = XIcon;

  private readonly i18n = injectPrimerI18n();
  private readonly titleChild = contentChild(PrBannerTitle);
  private readonly primaryAction = contentChild(PrBannerPrimaryAction);
  private readonly secondaryAction = contentChild(PrBannerSecondaryAction);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  protected readonly icon = computed(() => {
    const variant = this.variant();
    const visual = this.leadingVisual();
    const custom = variant === 'info' || variant === 'upsell';
    return visual && custom ? visual : VARIANT_ICONS[variant];
  });

  protected readonly hasActions = computed(
    () => this.primaryAction() !== undefined || this.secondaryAction() !== undefined,
  );

  protected readonly labelledBy = computed(() => {
    const labelledBy = this.ariaLabelledby();
    if (labelledBy) return labelledBy;
    if (this.ariaLabel()) return null;
    return this.titleChild()?.resolvedId() ?? this.titleId;
  });

  protected readonly dismissText = computed(
    () => this.dismissLabel() ?? this.i18n().banner.dismissLabel,
  );

  constructor() {
    // Button's styles first, so the Banner's rules for its dismiss IconButton come later and win
    // at equal specificity, as in Primer React.
    loadStyles(PrButtonStyles);
    loadStyles(PrBannerStyles);
    loadStyles(PrVisuallyHiddenStyles);
    this.announceOnAppear();
  }

  ngAfterContentInit(): void {
    if (isDevMode() && !this.title() && !this.titleChild()) {
      throw new Error(
        'PrBanner: a Banner needs a title. Set `title`, or project an `<h2 prBannerTitle>` ' +
          '(any level from h2 to h6).',
      );
    }
  }

  private announceOnAppear(): void {
    const region = inject(PrLiveRegion);
    let announced: string | undefined;
    afterNextRender(() => {
      if (!this.announce()) return;
      const message = announcementOf(this.content().nativeElement);
      if (!message) return;
      region.announce(message);
      announced = message;
    });
    inject(DestroyRef).onDestroy(() => {
      if (announced !== undefined) region.clear(announced);
    });
  }
}

/**
 * The text of the Banner's content (title, description, projected content), one sentence per
 * element so screen readers pause between title and description.
 */
function announcementOf(content: HTMLElement): string {
  return Array.from(content.children)
    .map((child) => (child.textContent ?? '').replace(/\s+/g, ' ').trim())
    .filter((text) => text !== '')
    .map((text) => (/[.!?:;]$/.test(text) ? text : `${text}.`))
    .join(' ');
}
