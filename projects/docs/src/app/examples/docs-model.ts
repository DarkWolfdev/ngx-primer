import { Type } from '@angular/core';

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
}

/** Everything the docs know about one Component. One file per Component: `component-docs/<slug>/<slug>.docs.ts`. */
export interface ComponentDocs {
  /** URL segment, equal to the entry point name (`button` for `ngx-primer/button`). */
  readonly slug: string;
  /** Display name, as in the Reference Implementation (`Button`). */
  readonly title: string;
  readonly examples: readonly DocsExample[];
}
