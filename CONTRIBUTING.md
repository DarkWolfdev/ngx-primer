# Contributing to ngx-primer

ngx-primer is an Angular port of GitHub's design system [Primer](https://primer.style/). It is not affiliated with GitHub.

Before you start, read:

- [`CONTEXT.md`](CONTEXT.md): the project's vocabulary. Name things in code, docs, and issues with its terms.
- [`docs/adr/`](docs/adr/): the foundational decisions and why they were made.

Everything in the repo is written in English: code, comments, commit messages, docs, and issues.

## What we build and what we depend on

- We build the **styling** and the **component API** natively in Angular.
- We build on Primer's framework-agnostic packages, each pinned to a major version:
  - `@primer/primitives`: tokens and Themes. A devDependency of the workspace, not a dependency of the package: `scripts/build-styles.mjs` inlines its CSS into the package's stylesheets (`ngx-primer/styles/…`), so apps never install it, and a new Primitives release reaches apps with an ngx-primer release.
  - `@primer/octicons`: icon data. A devDependency too: the build generates typed constants from it (see [Octicons](#octicons)).
  - `@primer/behaviors`: interaction logic. Not used yet; the overlays will need it at runtime, as a dependency of the package.
- The **Reference Implementation** is Primer React. Where it conflicts with the guidelines on primer.style, the guidelines win. → [ADR 0001](docs/adr/0001-primer-react-as-reference-port-styles.md)
- Primer's patterns appear only as documentation examples.

## Technical foundation

- **Angular v22.** Standalone only, signals (`input()`, `output()`, `model()`), `OnPush`, zoneless-compatible, no NgModules.
- **SSR- and hydration-safe** is a hard requirement: access browser APIs only inside `afterNextRender` / `afterRenderEffect`, and render the same markup on server and client.
- **Workspace:** Angular CLI with `projects/ngx-primer` (library, `ng-packagr`) and `projects/docs` (docs app).
- **One secondary entry point per Component** (`ngx-primer/button`, `ngx-primer/form-control`, …).
  - In `0.x`, every Component lives under its final path. Its Status is only documented, so moving to `stable` never changes an import path.
  - From `1.0` on, newly added Components with Status `experimental` live under `ngx-primer/experimental/…` until they become `stable`. → [ADR 0004](docs/adr/0004-entry-points-in-0x.md)

## Development

Requires Node.js 22.12 or later. Run `npm ci` once, then:

| Command             | What it does                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| `npm start`         | Serves the docs app.                                                                                          |
| `npm test`          | Runs the unit and component tests (Vitest, jsdom). `npm run test:watch` keeps them running.                   |
| `npm run lint`      | ESLint, Stylelint, and Prettier (check only). `npm run format` fixes formatting.                              |
| `npm run typecheck` | Type-checks library, tests, and docs app (including templates), the Seam 2 specs, and the Port Drift scripts. |
| `npm run build:lib` | Builds the package into `dist/ngx-primer`, including the self-contained stylesheets.                          |
| `npm run octicons`  | Generates the Octicon constants from `@primer/octicons` (runs on its own, see [Octicons](#octicons)).         |
| `npm run build`     | Builds the library and the docs app.                                                                          |
| `npm run smoke`     | Smoke-tests the packed package in a new Angular app, see [Smoke test](#smoke-test).                           |
| `npx changeset`     | Adds a changeset for your change, see [Releasing](#releasing).                                                |

Layout of the library (`projects/ngx-primer`):

- `<entry-point>/`: one folder per secondary entry point, e.g. `button/` for `ngx-primer/button`. It holds `ng-package.json`, the public API in `index.ts`, the Component, its ported styles, and its tests.
- `internal/`: the entry point `ngx-primer/internal`, with building blocks that several entry points share: the style loader, ported styles used by more than one Component (Button's look, VisuallyHidden, the text field look, the Validation Message, the box of Checkbox and Radio, the look of CheckboxGroup and RadioGroup), the Button base class and live region, the base classes of CheckboxGroup and RadioGroup and of every Validation Message, and the contract between the Form Control and its Field. It is not public API: no docs page, no SemVer guarantee, and apps must not import it. Entry points import it as `ngx-primer/internal`, never with a relative path (ng-packagr does not allow relative imports across entry points).
- `styles/`: Base Styles (`base.css`), one file per Theme (`themes/`), and `all.css`. In the repo they `@import` `@primer/primitives`; the build inlines those imports.
- `index.ts`: the primary entry point. It exports nothing on purpose.

The package's README on npm is the repo's `README.md`: `npm run build:lib` copies it, `LICENSE`, and `THIRD_PARTY_LICENSES` into `dist/ngx-primer`.

Inside the workspace, `ngx-primer/<entry-point>` resolves to the sources (see `paths` in `tsconfig.json`), so tests and the docs app import the library exactly like an app does.

## API conventions

- **Primer's vocabulary, Angular idioms.** Use Primer's Component names, Variants, Sizes, and input names (`variant`, `size`, `leadingVisual`, …).
- **Native elements with attribute selectors**, e.g. `<button prButton>`, `<input prTextInput>`. Use element selectors (`<pr-banner>`) only where no native counterpart exists. On form elements (`<input>`, `<textarea>`, `<select>`) they are Directives, not Components, except Select, whose placeholder option needs a template. → [ADR 0002](docs/adr/0002-native-elements-with-attribute-selectors.md)
- **Prefixes:** selectors use `pr` (`pr-form-control`, `prButton`), classes use `Pr` (`PrFormControl`, `PrButton`).
- **Octicons:** pass the generated, tree-shakeable icon constants as objects, e.g. `[leadingVisual]="CheckIcon"`. Render them with `<pr-octicon>`. See [Octicons](#octicons).
- **Forms:**
  - Form Directives (`prTextInput`, …) add no `ControlValueAccessor` and no `value` or `checked` model: Reactive Forms, Template-driven Forms, and Signal Forms bind the native element through Angular's own value accessors and field binding. Components with a value of their own (RadioGroup) implement Signal Forms' `FormValueControl` (a `value` model, `touch` output, and `disabled`/`required` inputs), which all three kinds of forms bind without a `ControlValueAccessor`.
  - `<pr-form-control>` wires its field to the label (`for`/`id`), the Caption and Validation Message (`aria-describedby`), and an error Validation Message (`aria-invalid`). It has no `required` and `disabled` inputs: it reads both from the field and its form binding, so the form model is the single source of truth. → [ADR 0005](docs/adr/0005-form-control-reads-required-and-disabled-from-the-field.md)
  - A new form Directive joins the Form Control through the Field contract in `ngx-primer/internal` (`internal/field.ts`: `providePrField()`, the host directive `PrFieldHost`, and `PrFieldState`), without changes to the Form Control. The state is a `protected` member, so it stays out of the Directive's public API. `projects/ngx-primer/textarea/textarea.ts` is the reference.
  - `<pr-checkbox-group>` and `<pr-radio-group>` reach their Fields through the same contract (`PR_FIELD_GROUP`): a disabled group disables every Field in it, and an error Validation Message marks its Checkboxes invalid. A text Field inside a group keeps its own validation state.
- **Built-in strings:** English defaults, overridable globally via `providePrimerI18n({...})` and per instance via an input.
- **Overlays:** use `@primer/behaviors` with native `<dialog>` and `popover`. → [ADR 0003](docs/adr/0003-overlays-with-primer-behaviors-not-cdk.md)
- **Status:** every Component is `experimental` or `stable`. A `stable` Component's API is covered by SemVer.

## Styling and theming

- **Port, don't invent.** Component styles are ported from Primer React's CSS Modules. Every ported file starts with a header comment naming its source path and `@primer/react` version (its **Port Baseline**).
- **Mechanics:**
  - styles ship with the Component, using `ViewEncapsulation.None`. Directives, which cannot carry styles, add theirs through the internal style loader (`loadStyles(...)` from `ngx-primer/internal`): once per application, also in the server-rendered HTML. → [ADR 0002](docs/adr/0002-native-elements-with-attribute-selectors.md)
  - styles that several Components share (Button's styles, which IconButton reuses; VisuallyHidden for screen-reader-only text; the Validation Message; the box that Checkbox and Radio share) live in `internal/` and are added to the document once through the style loader. Every Component that uses such a file lists it in its `port.json`, except VisuallyHidden, which has its own manifest in `internal/visually-hidden/`
  - classes are stable and prefixed (`.pr-Button`). A CSS Module's root class becomes `.pr-<Component>`, every other class `.X` becomes `.pr-<Component>-X` with the local name kept verbatim (`.ButtonContent` → `.pr-Button-ButtonContent`)
  - Variant and Size are data attributes (`data-variant`, `data-size`), as in Primer React
- **Primer variables only.** Every color, spacing, size, radius, shadow, and font value is a Primer variable. Stylelint rejects hard-coded values.
- **Global styles:** Base Styles ship as `ngx-primer/styles/base.css`. Each Theme ships as an individually importable CSS file. `ngx-primer/styles/all.css` bundles Base Styles with the light and dark Themes.
- **Runtime theming:** `providePrimerTheme({ colorMode, lightTheme, darkTheme })` and its signal-based service set `data-color-mode`, `data-light-theme`, and `data-dark-theme` on the root element. Persisting the choice is the app's job.
- **Tailwind:** the library itself uses plain CSS. Tailwind support is an optional, separate entry point (`ngx-primer/tailwind`) that maps Primer variables into Tailwind's theme.

## Accessibility

The target is **WCAG 2.2 AA**. A Component is done when:

- axe reports zero findings in every Theme (Seam 2 checks every docs example in all 14 Themes; see the exceptions below)
- it is fully keyboard-operable
- its behavior follows the accessibility section of its primer.style page

Before a Component moves to `stable`, it gets a manual screen reader pass with NVDA.

An axe finding that comes from Primer's own Primitives, not from our CSS, is recorded as a narrow exception in `AXE_EXCEPTIONS` (`e2e/docs-examples.ts`): one rule, one Theme, and the Primitives it concerns; every other finding of that rule in that Theme still fails. Each exception shows as an annotation in the Playwright report. Current exceptions:

| Rule             | Theme         | Primitives (foreground)                                                                                                            | Why                                                                                                                                         |
| ---------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `color-contrast` | `dark_dimmed` | `--fgColor-accent`, `--fgColor-danger`, `--fgColor-done`, `--fgColor-severe`, `--fgColor-sponsors`, `--button-danger-fgColor-rest` | They reach only 3.5–4.3:1 on `dark_dimmed`'s backgrounds (e.g. `#478be6` on `#212830`: 4.32:1). The same CSS passes in the other 13 Themes. |

## Testing and quality

- **Unit and component tests (Seam 1):** Vitest with `@testing-library/angular`, through the public entry points only. Query by role and label, the way a user would.
- **Test-first for behavior:** keyboard interaction, ARIA, and form integration. CSS is covered by visual tests instead.
- **Compile checks:** an API that must reject a template at build time (an IconButton without `icon` or `aria-label`) is proven with a fixture in `scripts/compile-checks/fixtures/<entry-point>.ts`. Put the template that must not compile below a marker, `<!-- @expect-error NG8008 Required input 'icon' -->` (the error code, then optionally part of the message), next to the usages that must compile. `npm run test:compile-checks` compiles the fixtures with the workspace's settings and fails on every error without a marker and on every marker without an error. The fixtures are not part of `npm run typecheck`.
- **End-to-end (Seam 2):** Playwright against the prerendered docs app:
  - axe checks in every Theme
  - visual regression in light, dark, and high contrast
- **Script tests (Seam 3):** `node:test` for the repo's Node scripts (`npm run test:port-drift`, `test:docs-registry`, `test:reference`, `test:octicons`, `test:compile-checks`).
- **Visual comparison with Primer React:** a semi-automated side-by-side screenshot check. It informs reviews and does not fail the build. See [Reference Comparison](#reference-comparison).
- **Lint:** angular-eslint, Prettier, and Stylelint.

## Docs

The docs app is statically prerendered and hosted on GitHub Pages. It uses only the library itself, no other UI framework. Every Component page, `components/<entry-point>/`, has the same sections:

- facts: Status, a link to the Component's page in the Reference Implementation, Primer's own status, and the Port Baseline
- examples with code
- the API: inputs, outputs, and slots with types and defaults, the exported types, and other exports
- accessibility notes

Guides (Getting started, Theming, Localization) are pages in `projects/docs/src/app/guides/`, each with a route in `app.routes.ts` and an entry in the Docs Shell's `GUIDES` list (`shell/shell.ts`). Seam 2 checks each one with axe in `e2e/<guide>.e2e.ts`. The code of the Getting started guide lives in `guides/getting-started-code.ts`, which the [smoke test](#smoke-test) builds in a new app, so keep it free of imports.

The Docs Shell (`shell/shell.ts`) gives every page the same frame: a header with the product name, the section links, and the Theme menu; the navigation; and a centered content column. Pages build on it like this:

- **Typography:** add `PAGE_STYLES` (`shell/page-styles.ts`) to the page component's `styles`. It styles headings, paragraphs, inline code, tables (`.table-wrapper`), and live demos (`.demo`) in that component's own template only, so the examples inside a page keep their look.
- **Code:** show code with `<app-code-block class="code" [code]="…" />` (`shell/code-block.ts`), never a bare `<pre>`. It has a Copy button and keeps long lines scrollable by keyboard; with `collapseAfter` long code starts collapsed.
- **Font:** the docs text is Mona Sans, self-hosted from `@fontsource-variable/mona-sans` (OFL-1.1, see `THIRD_PARTY_LICENSES`) under the family name `Mona Sans Variable`. Only the Docs Shell uses it. Components keep Primer's font stack: previews on Component pages and `.demo` boxes switch back to it, and example pages never load the font, so their screenshots do not depend on it.

The docs also offer a Theme menu with every Theme. Only `light` and `dark` are in the docs' initial stylesheet; every other Theme is a separate, non-injected style bundle (`theme-<file name>.css`, see `styles` in `angular.json`) that the docs load before switching to it.

### Where a Component page comes from

Each section has exactly one source, and every source lives in the Component's own folders, so parallel branches never edit a shared file:

| Section                                                                    | Source                                                                                      |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Title, Status, Reference Implementation link, Primer status, Port Baseline | `projects/ngx-primer/<entry-point>/port.json` (see [The Port Manifest](#the-port-manifest)) |
| API                                                                        | the code exported from `projects/ngx-primer/<entry-point>/index.ts`                         |
| Examples, accessibility notes                                              | `projects/docs/src/app/component-docs/<entry-point>/<entry-point>.docs.ts`                  |

`scripts/docs/registry.mjs` combines them into the git-ignored `component-docs/registry.generated.ts`, and writes the slug and title of every page to `component-docs/registry-index.generated.ts` for the navigation. Only the index is in the docs' initial bundle: Component and example pages are lazy routes whose resolvers load the pages' content as one lazy chunk, so the initial bundle does not grow with every Component (budget: 800 kB warning, 1 MB error in `angular.json`). It runs before `npm start`, `npm run build:docs`, and `npm run typecheck`. While `npm start` runs, rerun `npm run docs:registry` after changing an input or a `port.json`; the dev server then picks up the change.

The API is read from the code with the TypeScript compiler (`scripts/docs/api.mjs`), so a new or changed input shows up without further work:

- every Component and Directive the entry point exports, with its selector and `exportAs`
- inputs declared with `input()`, `input.required()`, or `model()`: binding name (the alias, if any), type, default (the initial value as written), required, two-way, transform
- outputs declared with `output()`, `outputFromObservable()`, and the `<name>Change` output of each `model()`
- slots: every `<ng-content>` in the template (inline, a template constant, or `templateUrl`)
- exported types with their definitions, and other exports (functions, constants, classes) with their signatures

Descriptions come from JSDoc, so document every public class, input, output, and type. Text in backticks is shown as code, and `@deprecated` is shown too. Describe slots with `@slot` tags on the class. The build fails if a `@slot` names a selector that the template does not project:

```ts
/**
 * Turns a native `<button>` into a Primer Button.
 *
 * @slot default - The Button's label. It is also the Button's accessible name.
 * @slot [prLeadingVisual] - A visual before the label.
 */
```

Exports tagged `@ignore` in their JSDoc are left out of the API table. Only the generated Octicon constants use it; the Octicon page lists them in its own overview.

The script's own tests run offline against a fixture library: `npm run test:docs-registry`.

### Adding a Component page

1. Make sure the Component's `port.json` has `status` and `reference` (its primer.style page, e.g. `https://primer.style/product/components/button/`).
2. Create `projects/docs/src/app/component-docs/<entry-point>/<entry-point>.docs.ts`; the folder name is the entry point name. Export `docs: ComponentDocs` with `examples` (see below) and `accessibility`: at least one paragraph, based on the accessibility section of the Component's primer.style page. Paragraphs support `` `code` ``, `[text](https://…)`, and `[text](/components/<entry-point>)`.
3. Optional: a page that needs more than examples (the Octicon page's overview of all Octicons) adds `sections: [{ id, title, component }]`. Each is rendered as its own `h2` section after the examples. Load anything heavy inside the section's component with `@defer`, so it stays out of the docs' initial bundle.
4. Run `npm start` and open `components/<entry-point>/`. There is nothing else to register: the page, its route, its navigation entry, and its prerendered example pages appear on their own.

`projects/docs/src/app/component-docs/button/button.docs.ts` is the reference page.

### Docs examples and Seam 2

An example is one standalone component that shows one aspect of a Component. Every example is prerendered on its own page, `examples/<entry-point>/<example-id>/`, without docs chrome. `?theme=<Theme>` renders it in any Theme. Seam 2 opens every example in all 14 Themes and fails on any axe finding (WCAG 2.2 AA) that is not a documented exception (see [Accessibility](#accessibility)). In `light`, `dark`, and `light_high_contrast` it also compares a screenshot and fails when it differs from the committed one. Component-specific specs (`e2e/<entry-point>.e2e.ts`) and the Component pages use these three Themes.

To add an example:

1. Open (or create, see [Adding a Component page](#adding-a-component-page)) `projects/docs/src/app/component-docs/<entry-point>/<entry-point>.docs.ts`.
2. Add a standalone component that renders the example. Keep its template in a constant and pass the same constant as the example's `code`, so the docs show exactly what runs.
3. Add `{ id, title, component, code }` to `examples`. The `id` (lowercase letters, digits, dashes) is the URL segment and the screenshot name. If Primer React's Storybook has a matching story, add its id as `referenceStory` (see [Reference Comparison](#reference-comparison)). The Component page centers the example in its preview; for a Component that fills its container (a Banner, a `block` Button or field), add `fullWidth: true`.
4. Run `npm run e2e:update` (needs Docker) and commit the new screenshots in `e2e/snapshots/<entry-point>/`. Without Docker, run the "Update screenshots" workflow on your branch in GitHub Actions.

Commands:

- `npm run e2e`: builds the docs app and runs Seam 2 with Playwright.
- `npm run e2e:docker`: the same with a Linux browser in Docker, so screenshots are compared exactly as in CI.
- `npm run e2e:update`: the same, and rewrites every screenshot in `e2e/snapshots/` that differs or is missing. Review the diff before committing.

Screenshots exist for Linux only, rendered in the official Playwright image (CI uses the same image). Run `npx playwright install chromium` once before the first local `npm run e2e`. On Windows and macOS, `npm run e2e` checks axe and skips screenshots; `npm run e2e:docker` compares them too. To remove screenshots of deleted examples, delete `e2e/snapshots/` and run `npm run e2e:update`: unchanged files come back byte-identical.

For states that need interaction (focus, hover), add `e2e/<entry-point>.e2e.ts` and use the helpers from `e2e/docs-examples.ts`, e.g. `snapshotName(example, theme, 'focus')`.

Seam 2 also opens every Component page in every tested Theme (`e2e/component-pages.e2e.ts`): it checks the page's sections and runs axe on the whole page. Component pages have no screenshots.

### Reference Comparison

The Reference Comparison renders every docs example next to its **Reference Story**, the story in Primer React's Storybook that shows the same thing. Both sides render in the same browser, Theme (`light`, `dark`, `light_high_contrast`), and viewport (1012×768). The HTML report shows per example and Theme our screenshot, Primer React's, the differing pixels, and their share. Both screenshots are cropped to their content plus a small margin, so the same content lines up pixel for pixel. The value informs reviews; it is not a pass/fail criterion.

To give an example a Reference Story, set `referenceStory` to the story id in the Component's docs file. The id is the key in the Storybook's `index.json` and the `id` in a story URL, e.g. `components-button-features--primary`:

```ts
{ id: 'primary', title: 'Primary', component: ButtonPrimaryExample, code: primaryTemplate,
  referenceStory: 'components-button-features--primary' },
```

The value is most useful when the example has the same content as the story (the same label, for example). Examples without a Reference Story, and ids the Storybook does not know, are listed in the report.

Commands:

- `npm run reference`: builds the docs app and writes the report to `reference-report/index.html`. `npm run reference -- --component button --theme dark` narrows the run; `-- --help` lists all options. The local docs and Storybook servers use ports 4331 and 4332; set `REFERENCE_DOCS_PORT` and `REFERENCE_STORYBOOK_PORT` when several checkouts compare at the same time.
- `npm run reference:storybook`: builds Primer React's Storybook from the git tag of the Port Baseline (`@primer/react@<version>`) into `.cache/reference-storybook/<version>/`. `npm run reference` does this itself when the folder is missing. It takes about two minutes once per Port Baseline. On Linux it needs git and Node.js; on Windows and macOS it runs in the Playwright Docker image, because Primer React's repository does not check out on Windows.
- In GitHub Actions: the "Reference Comparison" workflow (`workflow_dispatch`) runs the same and uploads the report as the artifact `reference-report`. It is not part of CI and never fails.

Why a local Storybook build: the hosted Storybook on primer.style is built from Primer React's `main` branch, so it drifts away from the Port Baseline with every release, and a difference in the report could be Port Drift instead of a porting mistake. The local build matches the Port Baseline exactly. To compare against the hosted one anyway (no Docker, no build), pass `--storybook https://primer.style/react/storybook/`; the report then says it is not pinned. Examples of a Component whose Port Baseline differs from the built version are listed as skipped; run again with `--version <its Port Baseline>`.

Primer's Storybook renders every story inside `data-a11y-link-underlines="true"`, so the comparison sets the same attribute on the docs page.

## Octicons

`ngx-primer/octicons` exports `PrOcticon` (`<pr-octicon>`) and one constant per Octicon, named as in `@primer/octicons-react` (`check` → `CheckIcon`, `x-circle-fill` → `XCircleFillIcon`). Each constant (`PrOcticonData`) holds the Octicon's name and, per natural height (12, 16, 24, …), its width and path data.

- `scripts/octicons/generate.mjs` (`npm run octicons`) generates the constants from `@primer/octicons` into `projects/ngx-primer/octicons/icons.generated.ts`, and a copy with keywords for the docs overview into `projects/docs/src/app/component-docs/octicons/octicon-catalog.generated.ts`. Both are git-ignored. The script runs on `npm ci` and `npm install` (`prepare`) and before every build, test, typecheck, and `npm start`. It fails on data it does not understand (an element other than `<path>`, an unknown attribute), so a new `@primer/octicons` release cannot generate broken icons unnoticed.
- `@primer/octicons` is a devDependency of the workspace, pinned to a major version. The published package contains the generated constants, so apps never install it. Updating Octicons means updating that devDependency.
- The constants are plain object literals, so a bundler keeps only those an app imports. `npm run test:octicons-bundle` checks this against the built package (after `npm run build:lib`): an app importing two Octicons contains exactly those two. CI runs it after the library build.
- Generator tests: `npm run test:octicons`.

## Releasing

- SemVer, `0.x` until the API is stable. Every user-facing change comes with a changeset.
- Peer dependency `@angular/core ^22`. A new Angular major means a new ngx-primer major.
- Each Component records its Port Baseline. A script reports **Port Drift**, meaning CSS and API changes in the Reference Implementation since then. See [Port Drift](#port-drift).

### Changesets

Releases are made with [Changesets](https://changesets.dev). The published package is `projects/ngx-primer` (an npm workspace of the repo); its `publishConfig.directory` points Changesets at the build output, `dist/ngx-primer`.

1. With every user-facing change, run `npx changeset`: pick `ngx-primer`, the bump (`patch`, `minor`, or `major`; in `0.x` a breaking change is a `minor`), and write a summary for the changelog. Commit the new file in `.changeset/` with your change.
2. When changesets reach `main`, the "Release" workflow (`.github/workflows/release.yml`) opens or updates the pull request "chore(release): version packages". It runs `npm run version-packages`: `changeset version` raises the version in `projects/ngx-primer/package.json`, writes `projects/ngx-primer/CHANGELOG.md`, and deletes the changesets; the lockfile follows.
3. Merging that pull request releases. The workflow builds the library, runs the [smoke test](#smoke-test), packs `dist/ngx-primer`, publishes it to npm with provenance, and creates the git tag (`ngx-primer@<version>`) and a GitHub Release with the changelog.

npm authenticates the workflow through Trusted Publishing (OIDC), so no npm token is stored in the repo; the publish job runs in the GitHub environment `npm`. The very first release was the exception: npm sets up a trusted publisher only for a package that exists, so `0.1.0` was published with a short-lived token in the `npm` environment's secret `NPM_TOKEN`, which was deleted (and the token revoked) right after; then the trusted publisher was set up and tokens that bypass 2FA were disallowed for the package.

npm validates a new trusted publisher only through a publish within two days of creating it, and an unvalidated one expires. So `0.1.1`, a release without changes to the package, was published through the trusted publisher created on 2026-12-05, right after it. If the trusted publisher is ever recreated (npmjs.com → `ngx-primer` → Settings → Trusted Publisher: GitHub Actions, `DarkWolfdev` / `ngx-primer`, workflow `release.yml`, environment `npm`, allow `npm publish`), merge a version pull request within two days. Before a release, check that it does not show as expired or pending. (For the first publish, npm showed a public placeholder `0.0.0-stage` for a few minutes while it reviewed `0.1.0`; the placeholder stays in the version list.)

The version pull request also needs the repository setting "Allow GitHub Actions to create and approve pull requests". Nobody publishes from a local machine: the package's `publishConfig.provenance` makes npm refuse a publish without CI's provenance.

Pull requests opened by the workflow do not trigger other workflows (a limit of the built-in `GITHUB_TOKEN`), so CI does not run on the version pull request. It only changes the version, the changelog, and the lockfile; CI runs again on `main` after the merge.

### Docs deploy

The "Deploy docs" workflow (`.github/workflows/deploy-docs.yml`) builds the docs app on every push to `main` and deploys it to GitHub Pages: [darkwolfdev.github.io/ngx-primer](https://darkwolfdev.github.io/ngx-primer/). The production build prerenders every page with the base href `/ngx-primer/`. `npm run build:docs` also writes `404.html` (a copy of the client-side `index.csr.html`), which GitHub Pages serves for unknown paths; the app then shows its "Page not found" page.

### Smoke test

`npm run smoke` proves that the package works in an app that is not this workspace:

1. It builds the library and packs `dist/ngx-primer` with `npm pack`.
2. It generates a new Angular app with server rendering (`ng new --ssr`, the workspace's Angular major) in the OS temp folder, outside the repo.
3. It sets the app up as the [Getting started](https://darkwolfdev.github.io/ngx-primer/getting-started/) guide says: `all.css` in `angular.json`, `providePrimerTheme` in `app.config.ts`, and the guide's form component, read from `projects/docs/src/app/guides/getting-started-code.ts`. It adds the form from the README's "A first form" too, so both code samples are compiled against the package.
4. It installs the tarball, builds and prerenders the app, starts its Node.js server, and checks the prerendered page and a server-rendered page: Theme attributes, the Form Control's wiring, the Components' classes, styles, and hydration annotations.

Options: `--skip-build` uses the existing `dist/ngx-primer`, `--browser` also opens the server-rendered page in Chromium (Playwright) and checks that it hydrates without console errors and that the form validates and submits, `--keep` keeps the generated app, `--dir <path>` generates it there. It needs network access to the npm registry and takes a few minutes. CI runs it with `--browser` in the Playwright image; the release workflow runs it before every publish.

## Port Drift

### The Port Manifest

Every Component records its Status and what it was ported from in a `port.json` next to its sources, e.g. `projects/ngx-primer/button/port.json`. It is the single source for these facts; the Component's docs page shows them.

```json
{
  "component": "Button",
  "status": "experimental",
  "reference": "https://primer.style/product/components/button/",
  "portBaseline": "38.40.0",
  "primerStatus": "alpha",
  "cssModules": [{ "source": "Button/ButtonBase.module.css", "port": "button.css" }],
  "metadata": ["button"]
}
```

- `component`: the Component's name in the Reference Implementation. It is also the title of its docs page.
- `status`: the Component's Status, `experimental` or `stable`.
- `reference`: the Component's page on primer.style. Required for every Component with a docs page.
- `portBaseline`: the `@primer/react` version the Component was last ported from.
- `primerStatus`: Primer's own status for the Component, which is the `status` of the first `metadata` id in `generated/components.json` at the Port Baseline (e.g. `alpha`). It can differ from the label primer.style shows. Required exactly when `metadata` is not empty. `npm run port:drift` reports it if it does not match the Port Baseline.
- `cssModules`: each ported CSS Module, as its path below `packages/react/src/` in Primer React, and the file it was ported to, relative to `port.json`. A Component that reuses another Component's styles lists that module and file too (IconButton lists `Button/ButtonBase.module.css` and `../internal/button.css`). Use `[]` if the Component has no styles.
- `metadata`: the Component's ids in `@primer/react/generated/components.json`, Primer React's metadata file that documents the props. Use `[]` if it has none.

`npm run lint` checks that the Port Manifest and the header comments of the ported CSS files agree: every listed CSS Module has a header in its ported file with the same source and Port Baseline, and every header is listed in a `port.json`.

### Checking for Port Drift

```sh
npm run port:drift                                        # against the latest @primer/react
npm run port:drift -- --target 38.41.0 --component Button # one version, one Component
npm run port:drift -- --json                              # machine-readable report
```

The script downloads each Port Baseline and the target version of `@primer/react` from npm and reports, per Component:

- changed or removed CSS Modules, as a diff of the source, including changes to the postcss mixins the module uses
- new CSS Modules in the folder of a listed one
- added, removed, and changed props (type, default value, required, deprecated), also for subcomponents, and changes to Primer's own status

Components without changes are reported as "no drift". The script only reports; it never changes a file.

### Bringing a Component up to date

1. Run `npm run port:drift -- --component <Name> --target <version>`.
2. Port every CSS change into the ported file with the same mechanical changes the file's header lists (prefixed classes, inlined mixins, …). Add a line to the header's "Port changes" if a change needs a new kind of adaptation.
3. Port prop changes to the Component's inputs: names, Variants, Sizes, and default values. Behavior changes are built test-first, and user-facing changes get a changeset.
4. Raise the Port Baseline to the target version in `port.json` (update `primerStatus` if the report shows a change) and in every header of the Component's ported files (the `Port Baseline:` line and the URL). `npm run lint` fails until both agree.
5. Run the script again. The Component now reports "no drift" for the target version.

Raise the Port Baseline only once all drift up to that version is ported. A Component ported halfway keeps its old Port Baseline, so the rest of the drift stays visible.

The script's own tests run offline against two small fixture packages: `npm run test:port-drift`.

## License

ngx-primer is MIT-licensed. Ported Primer code keeps GitHub's MIT copyright notice in `THIRD_PARTY_LICENSES`.
