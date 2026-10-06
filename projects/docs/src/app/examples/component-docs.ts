import { COMPONENT_PAGE_INDEX } from '../component-docs/registry-index.generated';
import { ComponentPageLink, DocsExample, DocsPage } from './docs-model';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Slug and title of every Component page, sorted by title, for the navigation. */
export const componentPages: readonly ComponentPageLink[] = COMPONENT_PAGE_INDEX;

/** The title of a Component page, without loading its content. */
export function componentTitle(slug: string | null | undefined): string | undefined {
  return componentPages.find((page) => page.slug === slug)?.title;
}

let allDocs: Promise<readonly DocsPage[]> | undefined;

/**
 * Every Component page with its content (examples, API, accessibility notes), sorted by title.
 * The content is a lazy chunk, so the docs' initial bundle holds only the navigation. The first
 * Component or example page loads it.
 */
export function loadComponentDocs(): Promise<readonly DocsPage[]> {
  allDocs ??= import('../component-docs/registry.generated').then(({ COMPONENT_PAGES }) =>
    COMPONENT_PAGES.map(({ slug, docs, port, api }): DocsPage => ({
      ...docs,
      slug,
      title: port.component,
      port,
      api,
    })).sort((a, b) => a.title.localeCompare(b.title)),
  );
  return allDocs;
}

export async function findComponentDocs(
  slug: string | null | undefined,
): Promise<DocsPage | undefined> {
  return (await loadComponentDocs()).find((docs) => docs.slug === slug);
}

export async function findExample(
  slug: string | null | undefined,
  id: string | null | undefined,
): Promise<DocsExample | undefined> {
  return (await findComponentDocs(slug))?.examples.find((example) => example.id === id);
}

/**
 * Route params of every example page. Fails the prerender when a slug or example id is not
 * URL- and file-name-safe or not unique, because both become paths and screenshot names.
 */
export async function examplePrerenderParams(): Promise<Record<'component' | 'example', string>[]> {
  const params: Record<'component' | 'example', string>[] = [];
  for (const docs of await loadComponentDocs()) {
    assertSlug(docs.slug, `Component slug "${docs.slug}"`);
    const ids = new Set<string>();
    for (const example of docs.examples) {
      assertSlug(example.id, `Example id "${docs.slug}/${example.id}"`);
      if (ids.has(example.id)) {
        throw new Error(`Example id "${docs.slug}/${example.id}" is used twice.`);
      }
      ids.add(example.id);
      params.push({ component: docs.slug, example: example.id });
    }
  }
  return params;
}

function assertSlug(value: string, what: string): void {
  if (!SLUG.test(value)) {
    throw new Error(`${what} must match ${SLUG} (lowercase letters, digits, dashes).`);
  }
}
