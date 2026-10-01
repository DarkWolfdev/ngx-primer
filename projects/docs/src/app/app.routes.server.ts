import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { componentPages, examplePrerenderParams } from './examples/component-docs';

// The docs are fully prerendered (SSG, `outputMode: "static"`) for GitHub Pages.
export const serverRoutes: ServerRoute[] = [
  {
    path: 'examples/:component/:example',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.None,
    getPrerenderParams: () => examplePrerenderParams(),
  },
  {
    path: 'components/:component',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.None,
    getPrerenderParams: async () => componentPages.map((page) => ({ component: page.slug })),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
