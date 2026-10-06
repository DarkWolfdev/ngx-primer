import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Renderer2,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';

/**
 * An Avatar size per viewport range, in pixels. Matches the responsive form of `size` on
 * Primer React's `Avatar`. Ranges: `narrow` below 768px, `regular` from 768px, `wide` from 1400px.
 */
export interface PrAvatarResponsiveSize {
  readonly narrow?: number;
  readonly regular?: number;
  readonly wide?: number;
}

/** The width and height of an Avatar in pixels, or one per viewport range. */
export type PrAvatarSize = number | PrAvatarResponsiveSize;

/** The size Primer React's `Avatar` uses when none is set. */
const DEFAULT_AVATAR_SIZE = 20;

function toAvatarSize(value: PrAvatarSize | `${number}`): PrAvatarSize {
  return typeof value === 'string' ? Number(value) : value;
}

/**
 * An image that represents a person (round) or an organization, team, or bot (`square`).
 *
 * Wrap a native `<img>`, so every image attribute (`srcset`, `loading`, `ngSrc`, …) works as
 * usual. Its `alt` is the Avatar's accessible name. Without an `alt`, the Avatar gets `alt=""`
 * and is decorative, as in Primer React: leave it out when the person's name is next to the
 * Avatar, and describe the Avatar in `alt` when it stands alone.
 *
 * @slot img - The native `<img>`, as the only, direct child. It fills the Avatar.
 * @example
 * <pr-avatar [size]="32"><img src="mona.png" alt="Mona Lisa Octocat" /></pr-avatar>
 */
@Component({
  selector: 'pr-avatar',
  template: `<ng-content select="img" />`,
  styleUrl: './avatar.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-Avatar',
    'data-component': 'Avatar',
    '[attr.data-square]': "square() ? '' : null",
    '[attr.data-responsive]': "responsive() ? '' : null",
    '[style]': 'sizeVariables()',
  },
})
export class PrAvatar implements AfterContentInit {
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #renderer = inject(Renderer2);

  /**
   * The width and height in pixels. Pass an object to set a size per viewport range:
   * `{ narrow: 16, regular: 32, wide: 48 }`.
   */
  readonly size = input<PrAvatarSize, PrAvatarSize | `${number}`>(DEFAULT_AVATAR_SIZE, {
    transform: toAvatarSize,
  });

  /** Square corners, for organizations, teams, and bots. Round (`false`) is for people. */
  readonly square = input(false, { transform: booleanAttribute });

  protected readonly responsive = computed(() => typeof this.size() === 'object');

  protected readonly sizeVariables = computed(() => {
    const size = this.size();
    if (typeof size === 'number') {
      return { '--avatarSize-regular': `${size}px` };
    }
    return Object.fromEntries(
      Object.entries(size)
        .filter(([, value]) => value !== undefined)
        .map(([range, value]) => [`--avatarSize-${range}`, `${value}px`]),
    );
  });

  ngAfterContentInit(): void {
    // The projected <img> is in place and its bindings are applied. Runs on the server too, so
    // the prerendered markup already carries alt="".
    for (const child of Array.from(this.#host.nativeElement.children)) {
      if (child.tagName === 'IMG' && !child.hasAttribute('alt')) {
        this.#renderer.setAttribute(child, 'alt', '');
      }
    }
  }
}
