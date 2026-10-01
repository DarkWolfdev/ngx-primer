import { ActivatedRouteSnapshot, Routes } from '@angular/router';
import { componentTitle, findComponentDocs, findExample } from './examples/component-docs';
import { LocalizationPage } from './guides/localization';
import { ThemingPage } from './guides/theming';
import { Home } from './shell/home';
import { NotFound } from './shell/not-found';
import { Shell } from './shell/shell';

const SITE = 'ngx-primer';

export const routes: Routes = [
  {
    // A single example without docs chrome, for Seam 2 and for linking.
    path: 'examples/:component/:example',
    // The pages and the docs' content are lazy chunks: the initial bundle holds the Docs Shell
    // and the navigation only.
    loadComponent: () => import('./examples/example-page').then((m) => m.ExamplePage),
    resolve: {
      found: (route: ActivatedRouteSnapshot) =>
        findExample(route.paramMap.get('component'), route.paramMap.get('example')),
    },
    title: async (route: ActivatedRouteSnapshot) => {
      const slug = route.paramMap.get('component');
      const example = await findExample(slug, route.paramMap.get('example'));
      return example
        ? `${componentTitle(slug)} ${example.title} example – ${SITE}`
        : `Example not found – ${SITE}`;
    },
  },
  {
    path: '',
    component: Shell,
    children: [
      { path: '', component: Home, title: SITE },
      {
        path: 'getting-started',
        loadComponent: () => import('./guides/getting-started').then((m) => m.GettingStartedPage),
        title: `Getting started – ${SITE}`,
      },
      { path: 'theming', component: ThemingPage, title: `Theming – ${SITE}` },
      { path: 'localization', component: LocalizationPage, title: `Localization – ${SITE}` },
      {
        path: 'components/:component',
        loadComponent: () => import('./shell/component-page').then((m) => m.ComponentPage),
        resolve: {
          docs: (route: ActivatedRouteSnapshot) =>
            findComponentDocs(route.paramMap.get('component')),
        },
        title: (route: ActivatedRouteSnapshot) =>
          `${componentTitle(route.paramMap.get('component')) ?? 'Not found'} – ${SITE}`,
      },
      { path: '**', component: NotFound, title: `Page not found – ${SITE}` },
    ],
  },
];
