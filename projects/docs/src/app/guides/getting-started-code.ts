// The code of the Getting started guide. Plain strings without imports, so the smoke test
// (`npm run smoke`, scripts/smoke/smoke.mjs) can load this file with Node.js and build exactly
// this code in a freshly generated app against the packed package.

export const INSTALL_CODE = `npm install ngx-primer`;

export const STYLES_CODE = `// angular.json, in the build options of your app
"styles": [
  "ngx-primer/styles/all.css",
  "src/styles.css"
]`;

export const PROVIDER_CODE = `// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { providePrimerTheme } from 'ngx-primer/theme';

export const appConfig: ApplicationConfig = {
  providers: [
    // ...your other providers
    providePrimerTheme({ colorMode: 'auto', lightTheme: 'light', darkTheme: 'dark' }),
  ],
};`;

export const PROFILE_FORM_TEMPLATE = `<form [formRoot]="profile">
  <pr-form-control>
    <label prFormControlLabel>Name</label>
    <input prTextInput [formField]="profile.name" autocomplete="name" />
    @if (profile.name().touched() && profile.name().invalid()) {
      <pr-form-control-validation variant="error">Enter your name</pr-form-control-validation>
    }
    <pr-form-control-caption>Shown on your profile</pr-form-control-caption>
  </pr-form-control>
  <button prButton variant="primary" type="submit">Save</button>
</form>
<p role="status">{{ status() }}</p>`;

export const PROFILE_FORM_STYLES = `form {
  display: grid;
  gap: var(--stack-gap-normal);
  justify-items: start;
}`;

export const PROFILE_FORM_CODE = `// profile-form.ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { PrButton } from 'ngx-primer/button';
import {
  PrFormControl,
  PrFormControlCaption,
  PrFormControlLabel,
  PrFormControlValidation,
} from 'ngx-primer/form-control';
import { PrTextInput } from 'ngx-primer/text-input';

@Component({
  selector: 'app-profile-form',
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
  template: \`
${indent(PROFILE_FORM_TEMPLATE, 4)}
  \`,
  styles: \`
${indent(PROFILE_FORM_STYLES, 4)}
  \`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileForm {
  protected readonly status = signal('');
  protected readonly profile = form(
    signal({ name: '' }),
    (path) => {
      required(path.name);
    },
    {
      submission: {
        action: async (field) => {
          this.status.set(\`Saved \${field.name().value()}\`);
          return undefined;
        },
      },
    },
  );
}`;

function indent(code: string, spaces: number): string {
  return code
    .split('\n')
    .map((line) => (line ? ' '.repeat(spaces) + line : line))
    .join('\n');
}
