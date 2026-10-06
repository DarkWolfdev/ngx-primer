import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  PLATFORM_ID,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  isActive,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs';
import { PrIconButton } from 'ngx-primer/icon-button';
import { MarkGithubIcon, PaintbrushIcon, PrOcticon, ThreeBarsIcon } from 'ngx-primer/octicons';
import { componentPages } from '../examples/component-docs';
import { ThemeSwitcher } from './theme-switcher';

/** The guides, in the order of the navigation. */
const GUIDES: readonly { readonly path: string; readonly title: string }[] = [
  { path: '/getting-started', title: 'Getting started' },
  { path: '/theming', title: 'Theming' },
  { path: '/localization', title: 'Localization' },
];

/**
 * The Docs Shell: the frame of every docs page except the bare example pages. A header with
 * the product name, the section links, and the Theme menu; the navigation of every guide and
 * Component; and the main area with the page, in a centered column.
 *
 * The docs text uses Mona Sans (`styles.css`). Examples on a Component page switch back to the
 * Components' own font stack (`component-page.ts`).
 */
@Component({
  selector: 'app-shell',
  imports: [PrIconButton, PrOcticon, RouterLink, RouterLinkActive, RouterOutlet, ThemeSwitcher],
  template: `
    <a class="skip-link" href="#docs-main" (click)="skipToMain($event)">Skip to content</a>
    <header class="header">
      <button
        prIconButton
        class="menu-button"
        type="button"
        variant="invisible"
        [icon]="ThreeBarsIcon"
        aria-label="Docs navigation"
        popovertarget="docs-nav"
      ></button>
      <a class="brand" routerLink="/">
        <pr-octicon [icon]="PaintbrushIcon" [size]="24" />
        <span>ngx-primer</span>
      </a>
      <nav class="sections" aria-label="Sections">
        <a
          routerLink="/getting-started"
          [attr.aria-current]="inGuides() ? 'true' : null"
          [class.active]="inGuides()"
          >Guides</a
        >
        <a
          routerLink="/"
          fragment="components"
          [attr.aria-current]="inComponents() ? 'true' : null"
          [class.active]="inComponents()"
          >Components</a
        >
      </nav>
      <div class="header-actions">
        <a
          prIconButton
          variant="invisible"
          [icon]="MarkGithubIcon"
          aria-label="ngx-primer on GitHub"
          href="https://github.com/DarkWolfdev/ngx-primer"
        ></a>
        <app-theme-switcher />
      </div>
    </header>
    <div class="layout">
      <nav #nav id="docs-nav" class="sidebar" aria-label="Docs" popover>
        <h2 class="nav-heading">Guides</h2>
        <ul>
          @for (guide of guides; track guide.path) {
            <li>
              <a
                [routerLink]="guide.path"
                routerLinkActive
                ariaCurrentWhenActive="page"
                (click)="closeDrawer()"
                >{{ guide.title }}</a
              >
            </li>
          }
        </ul>
        <h2 class="nav-heading">Components</h2>
        <ul>
          @for (docs of components; track docs.slug) {
            <li>
              <a
                [routerLink]="['/components', docs.slug]"
                routerLinkActive
                ariaCurrentWhenActive="page"
                (click)="closeDrawer()"
                >{{ docs.title }}</a
              >
            </li>
          }
        </ul>
      </nav>
      <main id="docs-main" class="main" tabindex="-1">
        <div class="content">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styles: `
    :host {
      --docs-header-height: var(--base-size-64);
      --docs-sidebar-width: calc(var(--base-size-128) * 2);

      display: block;
      min-height: 100vh;
      font-family: 'Mona Sans Variable', var(--fontStack-sansSerif);
      font-size: var(--text-body-size-large);
      line-height: var(--text-body-lineHeight-large);
      color: var(--fgColor-default);
      background-color: var(--bgColor-default);
    }
    .skip-link {
      position: absolute;
      top: var(--base-size-8);
      left: var(--base-size-8);
      z-index: var(--zIndex-skipLink);
      padding: var(--base-size-8) var(--base-size-16);
      color: var(--fgColor-onEmphasis);
      background-color: var(--bgColor-accent-emphasis);
      border-radius: var(--borderRadius-medium);
      transform: translateY(calc(-100% - var(--base-size-16)));
    }
    .skip-link:focus {
      transform: none;
    }
    .header {
      position: sticky;
      top: 0;
      z-index: var(--zIndex-sticky);
      display: flex;
      gap: var(--base-size-16);
      align-items: center;
      height: var(--docs-header-height);
      padding-inline: var(--base-size-24);
      background-color: var(--bgColor-default);
      border-bottom: var(--borderWidth-thin) solid var(--borderColor-default);
    }
    .brand {
      display: flex;
      gap: var(--base-size-8);
      align-items: center;
      font-size: var(--text-title-size-small);
      font-weight: var(--base-text-weight-semibold);
      color: var(--fgColor-default);
      text-decoration: none;
    }
    .sections {
      display: flex;
      gap: var(--base-size-4);
      margin-inline-start: auto;
    }
    .sections a {
      display: flex;
      align-items: center;
      height: var(--control-medium-size);
      padding-inline: var(--base-size-12);
      color: var(--fgColor-muted);
      text-decoration: none;
      border-radius: var(--borderRadius-medium);
    }
    .sections a:hover {
      color: var(--fgColor-default);
      background-color: var(--control-transparent-bgColor-hover);
    }
    .sections a.active {
      font-weight: var(--base-text-weight-semibold);
      color: var(--fgColor-default);
    }
    .header-actions {
      display: flex;
      gap: var(--base-size-4);
      align-items: center;
    }
    .menu-button {
      display: none;
    }
    .layout {
      display: flex;
    }
    .sidebar {
      position: sticky;
      inset: var(--docs-header-height) auto auto;
      flex: none;
      display: block;
      width: var(--docs-sidebar-width);
      height: calc(100vh - var(--docs-header-height));
      padding: var(--base-size-24) var(--base-size-16);
      margin: 0;
      overflow-y: auto;
      color: inherit;
      background-color: var(--bgColor-default);
      border: 0;
      border-right: var(--borderWidth-thin) solid var(--borderColor-muted);
    }
    .nav-heading {
      padding-inline: var(--base-size-8);
      margin: var(--base-size-24) 0 var(--base-size-8);
      font-size: var(--text-caption-size);
      font-weight: var(--base-text-weight-semibold);
      line-height: var(--text-caption-lineHeight);
      color: var(--fgColor-muted);
    }
    .nav-heading:first-child {
      margin-block-start: 0;
    }
    .sidebar ul {
      display: grid;
      gap: var(--base-size-2);
      padding: 0;
      margin: 0;
      list-style: none;
    }
    .sidebar a {
      position: relative;
      display: block;
      padding: var(--base-size-6) var(--base-size-8);
      font-size: var(--text-body-size-medium);
      line-height: var(--text-body-lineHeight-medium);
      color: var(--fgColor-default);
      text-decoration: none;
      border-radius: var(--borderRadius-medium);
    }
    .sidebar a:hover {
      background-color: var(--control-transparent-bgColor-hover);
    }
    .sidebar a[aria-current='page'] {
      font-weight: var(--base-text-weight-semibold);
      background-color: var(--control-transparent-bgColor-selected);
    }
    .sidebar a[aria-current='page']::after {
      position: absolute;
      top: calc(50% - var(--base-size-12));
      left: calc(-1 * var(--base-size-8));
      width: var(--base-size-4);
      height: var(--base-size-24);
      content: '';
      background-color: var(--borderColor-accent-emphasis);
      border-radius: var(--borderRadius-medium);
    }
    .header a:focus-visible,
    .sidebar a:focus-visible {
      outline: var(--focus-outline);
      outline-offset: calc(-1 * var(--base-size-2));
    }
    .main {
      flex: 1;
      min-width: 0;
      padding: var(--base-size-40) var(--base-size-32) var(--base-size-80);
    }
    .main:focus {
      outline: none;
    }
    .content {
      max-width: var(--breakpoint-medium);
      margin-inline: auto;
    }

    /* Narrow viewports: the navigation becomes a drawer behind the menu button. */
    @media (width < 768px) {
      .header {
        gap: var(--base-size-8);
        padding-inline: var(--base-size-16);
      }
      .menu-button {
        display: inline-grid;
      }
      .sections {
        display: none;
      }
      .header-actions {
        margin-inline-start: auto;
      }
      .sidebar:not(:popover-open) {
        display: none;
      }
      .sidebar:popover-open {
        position: fixed;
        inset: 0 auto 0 0;
        width: min(var(--overlay-width-small), 85vw);
        height: 100%;
        border-right-color: var(--borderColor-default);
        box-shadow: var(--shadow-floating-large);
      }
      .sidebar::backdrop {
        background-color: var(--overlay-backdrop-bgColor);
      }
      .main {
        padding: var(--base-size-24) var(--base-size-16) var(--base-size-64);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  protected readonly guides = GUIDES;
  protected readonly components = componentPages;

  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly nav = viewChild<ElementRef<HTMLElement>>('nav');
  private readonly guideActive = GUIDES.map((guide) => isActive(guide.path, this.router));
  protected readonly inGuides = computed(() => this.guideActive.some((active) => active()));
  protected readonly inComponents = isActive('/components', this.router);

  protected readonly MarkGithubIcon = MarkGithubIcon;
  protected readonly PaintbrushIcon = PaintbrushIcon;
  protected readonly ThreeBarsIcon = ThreeBarsIcon;

  constructor() {
    // Browser only: the server DOM knows no popovers.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Close the drawer after any navigation, including history navigation.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.closeDrawer());

    // The drawer exists only in the narrow layout: leaving it closes the drawer, so the
    // navigation turns back into the ordinary sidebar.
    const narrow = this.document.defaultView?.matchMedia('(width < 768px)');
    const onLayoutChange = (query: MediaQueryListEvent) => {
      if (!query.matches) {
        this.closeDrawer();
      }
    };
    narrow?.addEventListener('change', onLayoutChange);
    inject(DestroyRef).onDestroy(() => narrow?.removeEventListener('change', onLayoutChange));
  }

  /**
   * Closes the navigation drawer, if open. The links in it call this too: `NavigationEnd`
   * alone misses the link of the page already open, because the Router skips navigation to
   * the same URL.
   */
  protected closeDrawer(): void {
    const nav = this.nav()?.nativeElement;
    if (nav?.matches(':popover-open')) {
      nav.hidePopover();
    }
  }

  /** Moves focus to the page, without changing the URL (the docs use a `<base href>`). */
  protected skipToMain(event: Event): void {
    event.preventDefault();
    this.document.getElementById('docs-main')?.focus();
  }
}
