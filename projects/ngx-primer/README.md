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

Set the Color Mode and Themes on the root element:

```html
<html data-color-mode="auto" data-light-theme="light" data-dark-theme="dark"></html>
```

Import a Component from its own entry point and apply it to a native element:

```ts
import { PrButton } from 'ngx-primer/button';
```

```html
<button prButton variant="primary" size="small">Save</button>
```

## License

MIT. Styles ported from Primer React keep GitHub's MIT notice, see `THIRD_PARTY_LICENSES`.
