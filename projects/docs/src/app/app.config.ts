import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { providePrimerTheme } from 'ngx-primer/theme';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideClientHydration(withEventReplay()),
    // Also during prerendering, so every page's HTML carries the Theme attributes.
    providePrimerTheme({ colorMode: 'auto', lightTheme: 'light', darkTheme: 'dark' }),
  ],
};
