# ngx-primer

Angular components for [Primer](https://primer.style/), GitHub's design system.

ngx-primer is an independent project. It is not affiliated with, endorsed by, or sponsored by GitHub.

> Status: `0.x`. Every Component is `experimental`; its API may still change.

## Getting started

```sh
npm install ngx-primer
```

Add the global styles (Base Styles plus the `light` and `dark` Themes) to your app, for example in `angular.json`:

```json
"styles": ["ngx-primer/styles/all.css", "src/styles.css"]
```

Provide the Theme in your application config. It sets `data-color-mode`, `data-light-theme`, and `data-dark-theme` on the root element, also during server rendering:

```ts
import { providePrimerTheme } from 'ngx-primer/theme';

export const appConfig: ApplicationConfig = {
  providers: [providePrimerTheme({ colorMode: 'auto', lightTheme: 'light', darkTheme: 'dark' })],
};
```

Switch the Color Mode or a Theme at runtime through the signals of `PrThemeService` (`colorMode`, `lightTheme`, `darkTheme`, and the read-only `resolvedColorMode`). Every Theme other than `light` and `dark` needs its own stylesheet, e.g. `ngx-primer/styles/themes/dark-dimmed.css`. ngx-primer does not store the user's choice; save it in your app if you want to keep it.

Import a Component from its own entry point and apply it to a native element:

```ts
import { PrButton } from 'ngx-primer/button';
```

```html
<button prButton variant="primary" size="small">Save</button>
```

### Octicons

Every Octicon is a typed constant in `ngx-primer/octicons`, named as in `@primer/octicons-react` (`check` → `CheckIcon`). Render it with `<pr-octicon>`; only the Octicons you import end up in your bundle. You don't install `@primer/octicons` yourself.

```ts
import { AlertIcon, CheckIcon, PrOcticon } from 'ngx-primer/octicons';
```

```html
<pr-octicon [icon]="CheckIcon" />
<pr-octicon [icon]="AlertIcon" size="medium" aria-label="Warning" />
```

Without `aria-label` an Octicon is decorative and hidden from screen readers. It takes the text color.

## License

MIT. Styles ported from Primer React and the Octicons' path data keep GitHub's MIT notices, see `THIRD_PARTY_LICENSES`.
