import { COMPONENT_PAGES } from '../component-docs/registry.generated';
import { DocsExample, DocsPage } from './docs-model';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** All Component pages, sorted by title. */
export const componentDocs: readonly DocsPage[] = COMPONENT_PAGES.map(
  ({ slug, docs, port, api }): DocsPage => ({ ...docs, slug, title: port.component, port, api }),
).sort((a, b) => a.title.localeCompare(b.title));

export function findComponentDocs(slug: string | null | undefined): DocsPage | undefined {
  return componentDocs.find((docs) => docs.slug === slug);
}

export function findExample(
  slug: string | null | undefined,
  id: string | null | undefined,
): DocsExample | undefined {
  return findComponentDocs(slug)?.examples.find((example) => example.id === id);
}

/**
 * Route params of every example page. Fails the prerender when a slug or example id is not
 * URL- and file-name-safe or not unique, because both become paths and screenshot names.
 */
export function examplePrerenderParams(): Record<'component' | 'example', string>[] {
  const params: Record<'component' | 'example', string>[] = [];
  for (const docs of componentDocs) {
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
