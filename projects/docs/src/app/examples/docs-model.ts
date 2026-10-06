import { Type } from '@angular/core';
import { ApiEntryPoint } from './api-model';

/**
 * One self-contained example of a Component.
 *
 * Every example is prerendered on its own at `examples/<component slug>/<id>/`, where Seam 2
 * (Playwright) checks it with axe and a screenshot in every tested Theme.
 */
export interface DocsExample {
  /** URL segment and screenshot name: lowercase letters, digits, and dashes, unique per Component. */
  readonly id: string;
  /** Heading shown above the example on the Component page. */
  readonly title: string;
  /** Standalone component that renders the example. */
  readonly component: Type<unknown>;
  /** Source shown next to the example, usually the example's template. */
  readonly code: string;
  /**
   * Reference Story: id of the story in Primer React's Storybook that shows the same as this
   * example, e.g. `components-button-features--primary` (the key in Storybook's `index.json`).
   * The Reference Comparison renders it next to the example. Leave it out if no story matches;
   * the comparison report then lists the example as missing a Reference Story.
   */
  readonly referenceStory?: string;
  /**
   * Shows the example at the full width of its preview on the Component page instead of
   * centered: for Components that fill their container, such as a Banner or a `block` Button.
   * The example's own page is not affected.
   */
  readonly fullWidth?: boolean;
}

/**
 * An extra section of a Component page, shown after the examples, e.g. the Octicon page's
 * searchable overview of all Octicons. Keep the component small: load anything heavy inside it
 * with `@defer`, so it stays out of the docs' initial bundle.
 */
export interface DocsSection {
  /** Id of the section's heading: lowercase letters, digits, and dashes. */
  readonly id: string;
  /** Heading (`h2`) of the section. */
  readonly title: string;
  /** Standalone component that renders the section's content below the heading. */
  readonly component: Type<unknown>;
}

/**
 * The hand-written part of a Component page. One file per Component:
 * `component-docs/<entry point>/<entry point>.docs.ts`, exporting `docs`.
 *
 * Everything else on the page comes from the library: the title, Status, Primer status, and
 * Reference Implementation link from the Component's `port.json`, the API table from its code.
 */
export interface ComponentDocs {
  readonly examples: readonly DocsExample[];
  /** Extra sections after the examples. Most Components have none. */
  readonly sections?: readonly DocsSection[];
  /**
   * Accessibility notes, one paragraph each. Inline markup: `code`, [text](https://…) for
   * external links, [text](/components/<slug>) for links within the docs.
   */
  readonly accessibility: readonly [string, ...string[]];
}

/** Our Status of a Component (see CONTEXT.md). */
export type ComponentStatus = 'experimental' | 'stable';

/** A Component's Port Manifest entry (`port.json`), as far as its page shows it. */
export interface ComponentPort {
  /** Name in the Reference Implementation, e.g. `Button`. */
  readonly component: string;
  readonly status: ComponentStatus;
  /** The Component's page on primer.style. */
  readonly reference: string;
  readonly portBaseline: string;
  /** Primer's own status at the Port Baseline, from Primer React's Component metadata. */
  readonly primerStatus?: string;
  /** Ported CSS Modules, with their GitHub URL at the Port Baseline. */
  readonly cssModules: readonly { readonly source: string; readonly url: string }[];
}

/** A Component page in the navigation (`registry-index.generated.ts`). */
export interface ComponentPageLink {
  /** Entry point name, e.g. `button`. URL segment of the page. */
  readonly slug: string;
  /** Display name, as in the Reference Implementation (`Button`). */
  readonly title: string;
}

/** One entry of the generated registry (`scripts/docs/registry.mjs`). */
export interface ComponentPageSource {
  /** Entry point name, e.g. `button` for `ngx-primer/button`. URL segment of the page. */
  readonly slug: string;
  readonly docs: ComponentDocs;
  readonly port: ComponentPort;
  readonly api: ApiEntryPoint;
}

/** Everything the docs know about one Component. */
export interface DocsPage extends ComponentDocs {
  readonly slug: string;
  /** Display name, as in the Reference Implementation (`Button`). */
  readonly title: string;
  readonly port: ComponentPort;
  readonly api: ApiEntryPoint;
}
