import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrButton } from 'ngx-primer/button';
import { PrLabel, type PrLabelVariant } from 'ngx-primer/label';
import { PrLink } from 'ngx-primer/link';
import { ScreenFullIcon } from 'ngx-primer/octicons';
import { ComponentStatus, DocsPage } from '../examples/docs-model';
import { ExampleFrame } from '../examples/example-frame';
import { ApiReference } from './api-reference';
import { CodeBlock } from './code-block';
import { PAGE_STYLES } from './page-styles';
import { Prose } from './prose';

const STATUS_DESCRIPTIONS: Record<ComponentStatus, string> = {
  experimental: 'The API may still change in any release.',
  stable: 'The API is covered by semantic versioning.',
};

const STATUS_VARIANTS: Record<ComponentStatus, PrLabelVariant> = {
  experimental: 'attention',
  stable: 'success',
};

/** Example code longer than this many lines starts collapsed. */
const CODE_LINES = 12;

/**
 * The docs page of one Component, `components/<slug>/`. Every Component page has the same
 * sections: facts from the Component's `port.json` (Status, Reference Implementation, Primer
 * status, Port Baseline), examples with code, the API generated from the library's code, and
 * accessibility notes. A Component's docs can add sections after the examples (`sections`).
 */
@Component({
  selector: 'app-component-page',
  imports: [
    ApiReference,
    CodeBlock,
    ExampleFrame,
    NgComponentOutlet,
    PrButton,
    PrLabel,
    PrLink,
    Prose,
    RouterLink,
  ],
  template: `
    @if (docs(); as docs) {
      <h1>{{ docs.title }}</h1>
      @if (lead(); as lead) {
        <app-prose class="lead" [paragraphs]="[lead]" />
      }
      <dl class="facts">
        <div class="fact">
          <dt>Status</dt>
          <dd>
            <pr-label [variant]="statusVariant()">{{ docs.port.status }}</pr-label>
            <span class="note">{{ statusDescription() }}</span>
          </dd>
        </div>
        @if (docs.port.primerStatus) {
          <div class="fact">
            <dt>Primer status</dt>
            <dd>
              <pr-label>{{ docs.port.primerStatus }}</pr-label>
              <span class="note">Primer React's own status at the Port Baseline</span>
            </dd>
          </div>
        }
        <div class="fact">
          <dt>Reference Implementation</dt>
          <dd>
            <a prLink [href]="docs.port.reference">{{ docs.title }} in Primer</a>
          </dd>
        </div>
        <div class="fact port-baseline">
          <dt>Port Baseline</dt>
          <dd>
            <code>&#64;primer/react&#64;{{ docs.port.portBaseline }}</code>
            @for (module of docs.port.cssModules; track module.source) {
              <a class="module" prLink inline [href]="module.url">{{ module.source }}</a>
            }
          </dd>
        </div>
      </dl>

      <section aria-labelledby="examples">
        <h2 id="examples">Examples</h2>
        @for (example of docs.examples; track example.id) {
          <section class="example" [attr.aria-labelledby]="'example-' + example.id">
            <h3 [id]="'example-' + example.id">{{ example.title }}</h3>
            <div class="example-box">
              <div class="preview" [class.full-width]="example.fullWidth">
                <app-example-frame [slug]="docs.slug" [example]="example" />
              </div>
              <app-code-block
                [code]="example.code"
                [label]="example.title + ' example code'"
                [collapseAfter]="codeLines"
              >
                <a
                  prButton
                  size="small"
                  variant="invisible"
                  [leadingVisual]="ScreenFullIcon"
                  [routerLink]="['/examples', docs.slug, example.id]"
                  >Open<span class="sr-only"> {{ example.title }} example on its own</span></a
                >
              </app-code-block>
            </div>
          </section>
        }
      </section>

      @for (section of docs.sections ?? []; track section.id) {
        <section [attr.aria-labelledby]="section.id">
          <h2 [id]="section.id">{{ section.title }}</h2>
          <ng-container *ngComponentOutlet="section.component" />
        </section>
      }

      <section aria-labelledby="api">
        <h2 id="api">API</h2>
        <app-api-reference [api]="docs.api" />
      </section>

      <section aria-labelledby="accessibility">
        <h2 id="accessibility">Accessibility</h2>
        <app-prose [paragraphs]="docs.accessibility" />
      </section>
    } @else {
      <h1>Not found</h1>
      <p>There is no Component named “{{ component() }}”.</p>
    }
  `,
  styles: [
    PAGE_STYLES,
    `
      .facts {
        display: grid;
        grid-template-columns: repeat(
          auto-fit,
          minmax(calc(var(--base-size-128) + var(--base-size-80)), 1fr)
        );
        gap: var(--base-size-16);
        margin: 0;
      }
      .port-baseline {
        grid-column: 1 / -1;
      }
      .fact {
        display: grid;
        gap: var(--base-size-8);
        align-content: start;
        padding: var(--base-size-16);
        border: var(--borderWidth-thin) solid var(--borderColor-default);
        border-radius: var(--borderRadius-large);
      }
      .fact dt {
        font-size: var(--text-body-size-medium);
        font-weight: var(--base-text-weight-semibold);
        color: var(--fgColor-muted);
      }
      .fact dd {
        display: flex;
        flex-wrap: wrap;
        gap: var(--base-size-4) var(--base-size-8);
        align-items: center;
        margin: 0;
      }
      .note {
        font-size: var(--text-body-size-medium);
        color: var(--fgColor-muted);
      }
      .module {
        font-size: var(--text-body-size-medium);
        overflow-wrap: anywhere;
      }
      .example + .example {
        margin-block-start: var(--base-size-48);
      }
      .example h3 {
        margin-block-start: 0;
      }
      .example-box {
        overflow: hidden;
        border: var(--borderWidth-thin) solid var(--borderColor-default);
        border-radius: var(--borderRadius-large);
      }
      /* The example in the Components' own type, as on its example page (Base Styles on body). */
      .preview {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: calc(var(--base-size-128) + var(--base-size-32));
        padding: var(--base-size-24);
        font-family: var(--BaseStyles-fontFamily, var(--fontStack-system));
        font-size: var(--text-body-size-medium);
        line-height: var(--BaseStyles-lineHeight, var(--base-text-lineHeight-normal));
        background-color: var(--bgColor-default);
        border-bottom: var(--borderWidth-thin) solid var(--borderColor-default);
      }
      .preview.full-width {
        align-items: stretch;
      }
      .preview > app-example-frame {
        max-width: 100%;
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
        border: 0;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentPage {
  /** Route param: Component slug. */
  readonly component = input.required<string>();

  /** Resolved by the route (`app.routes.ts`): the Component's docs, `undefined` if unknown. */
  readonly docs = input<DocsPage | undefined>();

  /** First paragraph of the main Component's description, shown under the title. */
  protected readonly lead = computed(() => this.docs()?.api.directives[0]?.description[0]);

  protected readonly statusDescription = computed(() => {
    const docs = this.docs();
    return docs ? STATUS_DESCRIPTIONS[docs.port.status] : '';
  });

  protected readonly statusVariant = computed(() => {
    const docs = this.docs();
    return docs ? STATUS_VARIANTS[docs.port.status] : 'default';
  });

  protected readonly codeLines = CODE_LINES;
  protected readonly ScreenFullIcon = ScreenFullIcon;
}
