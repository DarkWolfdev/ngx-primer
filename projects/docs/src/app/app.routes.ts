import { ActivatedRouteSnapshot, Routes } from '@angular/router';
import { findComponentDocs, findExample } from './examples/component-docs';
import { ExamplePage } from './examples/example-page';
import { LocalizationPage } from './guides/localization';
import { ThemingPage } from './guides/theming';
import { ComponentPage } from './shell/component-page';
import { Home } from './shell/home';
import { NotFound } from './shell/not-found';
import { Shell } from './shell/shell';

const SITE = 'ngx-primer';

export const routes: Routes = [
  {
    // A single example without docs chrome, for Seam 2 and for linking.
    path: 'examples/:component/:example',
    component: ExamplePage,
    title: (route: ActivatedRouteSnapshot) => {
      const slug = route.paramMap.get('component');
      const example = findExample(slug, route.paramMap.get('example'));
      return example
        ? `${findComponentDocs(slug)?.title} ${example.title} example – ${SITE}`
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
        component: ComponentPage,
        title: (route: ActivatedRouteSnapshot) =>
          `${findComponentDocs(route.paramMap.get('component'))?.title ?? 'Not found'} – ${SITE}`,
      },
      { path: '**', component: NotFound, title: `Page not found – ${SITE}` },
    ],
  },
];
