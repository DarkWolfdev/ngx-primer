import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { PR_BANNER_CONTEXT } from './banner-context';

/**
 * The title of a Banner as a heading of your choice, for a Banner that should not use an `h2`
 * (Primer React's `Banner.Title` with `as`). Project it into `<pr-banner>` instead of setting
 * `title`; the Banner's region is named by it.
 *
 * It takes the Banner's generated id unless you give it an `id`.
 *
 * @example
 * <pr-banner>
 *   <h3 prBannerTitle>Billing</h3>
 *   <pr-banner-description>Your trial ends in 3 days.</pr-banner-description>
 * </pr-banner>
 */
@Directive({
  selector:
    'h2[prBannerTitle], h3[prBannerTitle], h4[prBannerTitle], h5[prBannerTitle], h6[prBannerTitle]',
  host: {
    class: 'pr-Banner-BannerTitle',
    'data-component': 'Banner.Title',
    'data-banner-title': '',
    '[attr.id]': 'resolvedId()',
  },
})
export class PrBannerTitle {
  /** The heading's id. Leave it unset to use the id the Banner generates. */
  readonly id = input<string>();

  private readonly context = inject(PR_BANNER_CONTEXT, { optional: true });

  /** The id the heading has: `id`, else the Banner's generated title id. Internal. */
  readonly resolvedId = computed(() => this.id() ?? this.context?.titleId ?? null);
}

/**
 * The description of a Banner with rich content, e.g. a link (Primer React's
 * `Banner.Description`). Project it into `<pr-banner>`; for plain text, set `description`
 * instead. Write links in it as `<a prLink inline>`, so they are underlined in running text.
 *
 * @slot default - The description content.
 *
 * @example
 * <pr-banner title="Info">
 *   <pr-banner-description>
 *     GitHub users are <a prLink inline href="/docs">now required</a> to enable two-factor
 *     authentication.
 *   </pr-banner-description>
 * </pr-banner>
 */
@Component({
  selector: 'pr-banner-description',
  template: '<ng-content />',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-Banner-BannerDescription',
    'data-component': 'Banner.Description',
  },
})
export class PrBannerDescription {}

/**
 * Marks the Banner's primary action, e.g. `<button prButton prBannerPrimaryAction>`. The Banner
 * projects it into its actions area. Primer uses the `default` Button Variant for it.
 *
 * Import it together with `PrBanner`: the Banner shows its actions area only when it finds an
 * element with this Directive (or `prBannerSecondaryAction`).
 */
@Directive({ selector: '[prBannerPrimaryAction]' })
export class PrBannerPrimaryAction {}

/**
 * Marks the Banner's secondary action, e.g.
 * `<button prButton variant="invisible" prBannerSecondaryAction>`. The Banner projects it into its
 * actions area next to the primary action. Primer uses the `invisible` Button Variant for it.
 *
 * Import it together with `PrBanner`: the Banner shows its actions area only when it finds an
 * element with this Directive (or `prBannerPrimaryAction`).
 */
@Directive({ selector: '[prBannerSecondaryAction]' })
export class PrBannerSecondaryAction {}
