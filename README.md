# ngx-primer

Angular components for [Primer](https://primer.style/), GitHub's design system: Primer's look, Themes, and accessibility guidance for Angular apps, ported from Primer React.

ngx-primer is an independent project. It is not affiliated with, endorsed by, or sponsored by GitHub.

> Status: `0.x`. Every Component is `experimental`; its API may still change.

**Docs:** [darkwolfdev.github.io/ngx-primer](https://darkwolfdev.github.io/ngx-primer/), with live examples of every Component in every Theme. Start with [Getting started](https://darkwolfdev.github.io/ngx-primer/getting-started/).

## What's inside

- Base Styles and all Themes of `@primer/primitives`, switchable at runtime, also with server rendering
- Octicons as typed, tree-shakeable constants
- Button, IconButton, Link, Text, Heading, Label, CounterLabel, Avatar, Spinner, and Banner
- Form Control, TextInput, Textarea, Select, Checkbox, Radio, CheckboxGroup, and RadioGroup, working with Reactive Forms, Template-driven Forms, and Signal Forms

Every Component is standalone, `OnPush`, zoneless, and safe for server rendering and hydration. Each one has its own entry point (`ngx-primer/button`, `ngx-primer/form-control`, …), so your app contains only what it imports.

## Install

ngx-primer needs Angular 22 (`@angular/core`, `@angular/common`, and `@angular/forms`).

```sh
npm install ngx-primer
```

Add the global styles (Base Styles plus the `light` and `dark` Themes) to your app in `angular.json`, before your own styles:

```json
"styles": ["ngx-primer/styles/all.css", "src/styles.css"]
```

Provide the Theme in your application config. It sets `data-color-mode`, `data-light-theme`, and `data-dark-theme` on the root element, also during server rendering:

```ts
import { ApplicationConfig } from '@angular/core';
import { providePrimerTheme } from 'ngx-primer/theme';

export const appConfig: ApplicationConfig = {
  providers: [providePrimerTheme({ colorMode: 'auto', lightTheme: 'light', darkTheme: 'dark' })],
};
```

Switch the Color Mode or a Theme at runtime through the signals of `PrThemeService` (`colorMode`, `lightTheme`, `darkTheme`, and the read-only `resolvedColorMode`). Every Theme other than `light` and `dark` needs its own stylesheet, e.g. `ngx-primer/styles/themes/dark-dimmed.css`. ngx-primer does not store the user's choice; save it in your app if you want to keep it.

## A first form

Components attach to native elements: `<input prTextInput>` stays an `<input>`, and `<pr-form-control>` connects it to its label and Validation Message.

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { PrButton } from 'ngx-primer/button';
import {
  PrFormControl,
  PrFormControlLabel,
  PrFormControlValidation,
} from 'ngx-primer/form-control';
import { PrTextInput } from 'ngx-primer/text-input';

@Component({
  selector: 'app-name-form',
  imports: [
    FormRoot,
    FormField,
    PrButton,
    PrFormControl,
    PrFormControlLabel,
    PrFormControlValidation,
    PrTextInput,
  ],
  template: `
    <form [formRoot]="profile">
      <pr-form-control>
        <label prFormControlLabel>Name</label>
        <input prTextInput [formField]="profile.name" />
        @if (profile.name().touched() && profile.name().invalid()) {
          <pr-form-control-validation variant="error">Enter your name</pr-form-control-validation>
        }
      </pr-form-control>
      <button prButton variant="primary" type="submit">Save</button>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NameForm {
  protected readonly profile = form(
    signal({ name: '' }),
    (path) => {
      required(path.name);
    },
    {
      submission: {
        action: async (field) => {
          console.log('Saved', field.name().value());
          return undefined;
        },
      },
    },
  );
}
```

The [Getting started](https://darkwolfdev.github.io/ngx-primer/getting-started/) guide walks through it step by step. Reactive Forms and Template-driven Forms work the same way.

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

## Contributing

Issues and pull requests are welcome on [GitHub](https://github.com/DarkWolfdev/ngx-primer). [`CONTRIBUTING.md`](https://github.com/DarkWolfdev/ngx-primer/blob/main/CONTRIBUTING.md) explains how the project is built, tested, and released.

## License

MIT. Styles ported from Primer React and the Octicons' path data keep GitHub's MIT notices, see [`THIRD_PARTY_LICENSES`](https://github.com/DarkWolfdev/ngx-primer/blob/main/THIRD_PARTY_LICENSES).
