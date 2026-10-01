import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { componentDocs, examplePrerenderParams } from './examples/component-docs';

// The docs are fully prerendered (SSG, `outputMode: "static"`) for GitHub Pages.
export const serverRoutes: ServerRoute[] = [
  {
    path: 'examples/:component/:example',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.None,
    getPrerenderParams: async () => examplePrerenderParams(),
  },
  {
    path: 'components/:component',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.None,
    getPrerenderParams: async () => componentDocs.map((docs) => ({ component: docs.slug })),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
