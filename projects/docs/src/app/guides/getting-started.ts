import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { PrButton } from 'ngx-primer/button';
import {
  PrFormControl,
  PrFormControlCaption,
  PrFormControlLabel,
  PrFormControlValidation,
} from 'ngx-primer/form-control';
import { PrLink } from 'ngx-primer/link';
import { PrTextInput } from 'ngx-primer/text-input';
import {
  INSTALL_CODE,
  PROFILE_FORM_CODE,
  PROFILE_FORM_STYLES,
  PROFILE_FORM_TEMPLATE,
  PROVIDER_CODE,
  STYLES_CODE,
} from './getting-started-code';

/**
 * The form of the guide, running live. Its template and styles are the constants the guide
 * shows; the class repeats the class of `PROFILE_FORM_CODE`.
 */
@Component({
  selector: 'app-getting-started-profile-form',
  imports: [
    FormRoot,
    FormField,
    PrButton,
    PrFormControl,
    PrFormControlCaption,
    PrFormControlLabel,
    PrFormControlValidation,
    PrTextInput,
  ],
  template: PROFILE_FORM_TEMPLATE,
  styles: PROFILE_FORM_STYLES,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ProfileForm {
  protected readonly status = signal('');
  protected readonly profile = form(
    signal({ name: '' }),
    (path) => {
      required(path.name);
    },
    {
      submission: {
        action: async (field) => {
          this.status.set(`Saved ${field.name().value()}`);
          return undefined;
        },
      },
    },
  );
}

/** Guide page: install ngx-primer, add the styles and the Theme, build a first form. */
@Component({
  selector: 'app-getting-started-page',
  imports: [ProfileForm, PrLink, RouterLink],
  template: `
    <h1>Getting started</h1>
    <p>
      ngx-primer brings GitHub's design system Primer to Angular. This guide adds it to an existing
      Angular 22 app and builds a first form. It works the same with and without server rendering,
      and with or without Zone.js.
    </p>

    <h2>Install the package</h2>
    <pre class="code" tabindex="0"><code>{{ installCode }}</code></pre>
    <p>
      The package needs <code>&#64;angular/core</code>, <code>&#64;angular/common</code>, and
      <code>&#64;angular/forms</code> version 22, which every Angular 22 app has. Primer's tokens
      and Octicons are built in; you don't install other packages.
    </p>

    <h2>Add the styles</h2>
    <p>
      <code>ngx-primer/styles/all.css</code> contains the Base Styles and the <code>light</code> and
      <code>dark</code> Themes. Add it before your own styles, so they can use Primer's variables,
      such as <code>var(--fgColor-muted)</code>:
    </p>
    <pre class="code" tabindex="0"><code>{{ stylesCode }}</code></pre>
    <p>
      Each Component brings its own styles; you add nothing else. To load other Themes or only the
      ones you use, see
      <a prLink inline routerLink="/theming">Theming</a>.
    </p>
    <p>
      <code>all.css</code> adds about 190 kB to your initial bundle, about 30 kB compressed. That is
      enough to exceed the 500 kB <code>initial</code> budget warning of an app made with
      <code>ng new</code>. Raise that warning in <code>angular.json</code>, or load
      <code>base.css</code> with a single Theme if your app needs only one.
    </p>

    <h2>Provide the Theme</h2>
    <p>
      <code>providePrimerTheme</code> writes the Color Mode and the light and dark Theme to the root
      element. Color Mode <code>auto</code> follows the system setting. With server rendering the
      attributes are already part of the server HTML.
    </p>
    <pre class="code" tabindex="0"><code>{{ providerCode }}</code></pre>

    <h2>Build a first form</h2>
    <p>
      Every Component has its own entry point, such as <code>ngx-primer/button</code>, so your app
      contains only what it imports. Components attach to native elements:
      <code>&lt;input prTextInput&gt;</code> stays an <code>&lt;input&gt;</code>, and
      <code>&lt;pr-form-control&gt;</code> connects it to its label, Caption, and Validation
      Message. This form uses Signal Forms; Reactive Forms and Template-driven Forms work the same
      way.
    </p>
    <pre class="code" tabindex="0"><code>{{ profileFormCode }}</code></pre>
    <p>Here it is, running. Save without a name to see the Validation Message:</p>
    <div class="demo" data-getting-started-demo>
      <app-getting-started-profile-form />
    </div>

    <h2>Next steps</h2>
    <ul>
      <li>
        <a prLink inline routerLink="/components/form-control">Form Control</a>: Caption, Validation
        Message, and required fields with all three kinds of forms
      </li>
      <li>
        <a prLink inline routerLink="/theming">Theming</a>: more Themes and switching the Color Mode
        at runtime
      </li>
      <li>
        <a prLink inline routerLink="/localization">Localization</a>: translate the texts the
        Components bring along
      </li>
    </ul>
  `,
  styles: `
    .code {
      padding: var(--stack-padding-normal);
      overflow: auto;
      font-family: var(--fontStack-monospace);
      font-size: var(--text-body-size-small);
      background-color: var(--bgColor-muted);
      border: var(--borderWidth-thin) solid var(--borderColor-default);
      border-radius: var(--borderRadius-medium);
    }
    .demo {
      padding: var(--stack-padding-normal);
      border: var(--borderWidth-thin) solid var(--borderColor-default);
      border-radius: var(--borderRadius-medium);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GettingStartedPage {
  protected readonly installCode = INSTALL_CODE;
  protected readonly stylesCode = STYLES_CODE;
  protected readonly providerCode = PROVIDER_CODE;
  protected readonly profileFormCode = PROFILE_FORM_CODE;
}
