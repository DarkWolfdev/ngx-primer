import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  HostAttributeToken,
  inject,
  input,
  Renderer2,
  untracked,
} from '@angular/core';
import { injectPrimerI18n } from 'ngx-primer/i18n';
import { PrButtonStyles } from './button-styles';
import { idList } from './id-list';
import { PrLiveRegion } from './live-region';
import { loadStyles } from './style-loader';
import { PrVisuallyHiddenStyles } from './visually-hidden/visually-hidden';

/** The semantic flavor of a Button. Matches `variant` on Primer React's `Button`. */
export type PrButtonVariant = 'default' | 'primary' | 'danger' | 'invisible' | 'link';

/** The size step of a Button. Matches `size` on Primer React's `Button`. */
export type PrButtonSize = 'small' | 'medium' | 'large';

let nextId = 0;

/**
 * What Button and IconButton share, as Primer React's `ButtonBase` and its `ButtonBaseProps`:
 * the inputs `variant`, `size`, `block`, `inactive`, `labelWrap`, `loading`, and
 * `loadingAnnouncement`, the host's class and data attributes, Button's styles
 * (`button.css`, loaded once per application), and the loading state.
 *
 * While inactive, the host gets `aria-disabled="true"` and keeps every interaction.
 *
 * While loading, the host
 * - gets `aria-disabled="true"` instead of `disabled`, so it keeps focus (an `aria-disabled`
 *   attribute written in the template applies only while neither loading nor inactive, as in
 *   Primer React);
 * - swallows clicks: a capturing click listener on the host runs before every listener added
 *   in the template or by other directives, stops the event, and prevents its default action
 *   (form submission, link navigation);
 * - is described by the announcement text (`aria-describedby` = `loadingDescriptionId`, then
 *   any `aria-describedby` written in the template). The subclass renders that text in its
 *   template, visually hidden, while `loading()` is true:
 *   `<span class="pr-VisuallyHidden" [id]="loadingDescriptionId">{{ loadingText() }}</span>`;
 * - keeps its accessible name when `labelledWhileLoading` is true: `aria-labelledby` =
 *   `labelId` (put it on the label element while loading), then any template `aria-labelledby`.
 *
 * When `loading` turns on in the browser, the announcement goes to the shared polite live
 * region (`PrLiveRegion`); when it turns off, the region is emptied. A Button that is already
 * loading when it first renders is not announced.
 *
 * Ids are based on the host's static `id` attribute, else generated (`pr-button-<n>`).
 * `aria-describedby`, `aria-labelledby`, `aria-disabled`, and `id` are read once, as static
 * attributes; do not bind them while using `loading`.
 *
 * Subclasses add `data-component` and their own inputs and template.
 *
 * Internal: the base class of ngx-primer's Button and IconButton only.
 */
@Directive({
  host: {
    class: 'pr-Button',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[attr.data-block]': "block() ? 'block' : null",
    '[attr.data-inactive]': "inactive() ? 'true' : null",
    '[attr.data-label-wrap]': "labelWrap() ? 'true' : null",
    '[attr.data-loading]': "loading() ? 'true' : 'false'",
    '[attr.aria-disabled]': 'ariaDisabled()',
    '[attr.aria-describedby]': 'ariaDescribedBy()',
    '[attr.aria-labelledby]': 'ariaLabelledBy()',
  },
})
export abstract class PrButtonBase {
  /** The semantic flavor of the Button. */
  readonly variant = input<PrButtonVariant>('default');

  /** The size step of the Button. */
  readonly size = input<PrButtonSize>('medium');

  /** Fills the width of its container. */
  readonly block = input(false, { transform: booleanAttribute });

  /**
   * Looks disabled, but stays focusable and keeps every interaction, e.g. to explain on click
   * why the action is unavailable. Screen readers hear that it is unavailable: the host gets
   * `aria-disabled="true"`, as primer.style asks (Primer React sets no ARIA for it). Native
   * `disabled` wins if both are set.
   */
  readonly inactive = input(false, { transform: booleanAttribute });

  /** Wraps a label that is longer than the Button's width onto several lines. */
  readonly labelWrap = input(false, { transform: booleanAttribute });

  /**
   * Shows a Spinner and announces the loading state to screen readers. The Button stays
   * focusable (`aria-disabled="true"` instead of `disabled`) and ignores clicks until
   * `loading` is false again.
   */
  readonly loading = input(false, { transform: booleanAttribute });

  /**
   * What screen readers announce when `loading` turns on, e.g. `Saving profile`. Leave it
   * unset to use the app's text (`button.loadingAnnouncement` of `providePrimerI18n`,
   * `Loading` by default).
   */
  readonly loadingAnnouncement = input<string | undefined>(undefined);

  /**
   * Whether the host keeps its accessible name from the element with `labelId` while loading
   * (Button: its label). IconButton has no label element and keeps its `aria-label`.
   */
  protected abstract readonly labelledWhileLoading: boolean;

  private readonly hostId =
    inject(new HostAttributeToken('id'), { optional: true }) ?? `pr-button-${nextId++}`;

  /** Id of the label element while loading (see `labelledWhileLoading`). */
  protected readonly labelId = `${this.hostId}-label`;

  /** Id of the visually hidden announcement text the subclass renders while loading. */
  protected readonly loadingDescriptionId = `${this.hostId}-loading-announcement`;

  private readonly i18n = injectPrimerI18n();

  /** The announcement in effect: the input, else the app's text. */
  protected readonly loadingText = computed(
    () => this.loadingAnnouncement() ?? this.i18n().button.loadingAnnouncement,
  );

  private readonly staticAriaDisabled = inject(new HostAttributeToken('aria-disabled'), {
    optional: true,
  });
  private readonly staticDescribedBy = inject(new HostAttributeToken('aria-describedby'), {
    optional: true,
  });
  private readonly staticLabelledBy = inject(new HostAttributeToken('aria-labelledby'), {
    optional: true,
  });

  protected readonly ariaDisabled = computed(() =>
    this.loading() || this.inactive() ? 'true' : this.staticAriaDisabled,
  );

  protected readonly ariaDescribedBy = computed(() =>
    idList(this.loading() ? this.loadingDescriptionId : null, this.staticDescribedBy),
  );

  protected readonly ariaLabelledBy = computed(() =>
    idList(
      this.loading() && this.labelledWhileLoading ? this.labelId : null,
      this.staticLabelledBy,
    ),
  );

  constructor() {
    loadStyles(PrButtonStyles);
    loadStyles(PrVisuallyHiddenStyles);
    // Capturing: the host's own capturing listeners run before its bubbling ones (Angular adds
    // template and host listeners as bubbling), also for clicks on the label inside.
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const stopListening = inject(Renderer2).listen(
      host,
      'click',
      (event: Event) => this.swallowClickWhileLoading(event),
      { capture: true },
    );
    inject(DestroyRef).onDestroy(stopListening);
    this.announceLoading();
  }

  private swallowClickWhileLoading(event: Event): void {
    if (!this.loading()) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  /**
   * Browser only: the render hooks below never run on the server, so the live region (a DOM node
   * and a timer) is only touched in the browser.
   */
  private announceLoading(): void {
    const region = inject(PrLiveRegion);
    afterNextRender(() => region.prepare());
    let wasLoading: boolean | undefined;
    let announced: string | undefined;
    afterRenderEffect(() => {
      const loading = this.loading();
      const text = this.loadingText();
      untracked(() => {
        if (loading && wasLoading === false) {
          region.announce(text);
          announced = text;
        } else if (!loading && announced !== undefined) {
          region.clear(announced);
          announced = undefined;
        }
        wasLoading = loading;
      });
    });
    inject(DestroyRef).onDestroy(() => {
      if (announced !== undefined) region.clear(announced);
    });
  }
}
