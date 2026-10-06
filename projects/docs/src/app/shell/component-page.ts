import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrLink } from 'ngx-primer/link';
import { ComponentStatus, DocsPage } from '../examples/docs-model';
import { ExampleFrame } from '../examples/example-frame';
import { ApiReference } from './api-reference';
import { Prose } from './prose';

const STATUS_DESCRIPTIONS: Record<ComponentStatus, string> = {
  experimental: 'The API may still change in any release.',
  stable: 'The API is covered by semantic versioning.',
};

/**
 * The docs page of one Component, `components/<slug>/`. Every Component page has the same
 * sections: facts from the Component's `port.json` (Status, Reference Implementation, Primer
 * status, Port Baseline), examples with code, the API generated from the library's code, and
 * accessibility notes. A Component's docs can add sections after the examples (`sections`).
 */
@Component({
  selector: 'app-component-page',
  imports: [ApiReference, ExampleFrame, NgComponentOutlet, PrLink, Prose, RouterLink],
  template: `
    @if (docs(); as docs) {
      <h1>{{ docs.title }}</h1>
      <dl class="facts">
        <div>
          <dt>Status</dt>
          <dd>
            <span class="status" [attr.data-status]="docs.port.status">{{ docs.port.status }}</span>
            {{ statusDescription() }}
          </dd>
        </div>
        <div>
          <dt>Reference Implementation</dt>
          <dd>
            <a [href]="docs.port.reference">{{ docs.title }} in Primer</a>
          </dd>
        </div>
        @if (docs.port.primerStatus) {
          <div>
            <dt>Primer status</dt>
            <dd>
              {{ docs.port.primerStatus }}
              <span class="muted">(Primer React's own status at the Port Baseline)</span>
            </dd>
          </div>
        }
        <div>
          <dt>Port Baseline</dt>
          <dd>
            <code>&#64;primer/react&#64;{{ docs.port.portBaseline }}</code>
            @for (module of docs.port.cssModules; track module.source) {
              <span class="muted">
                · <a prLink inline [href]="module.url">{{ module.source }}</a>
              </span>
            }
          </dd>
        </div>
      </dl>

      <section aria-labelledby="examples">
        <h2 id="examples">Examples</h2>
        @for (example of docs.examples; track example.id) {
          <section class="example" [attr.aria-labelledby]="'example-' + example.id">
            <h3 [id]="'example-' + example.id">{{ example.title }}</h3>
            <app-example-frame class="preview" [slug]="docs.slug" [example]="example" />
            <pre class="code" tabindex="0"><code>{{ example.code }}</code></pre>
            <a class="open" [routerLink]="['/examples', docs.slug, example.id]"
              >Open {{ example.title }} example on its own</a
            >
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
  styles: `
    .facts {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: var(--base-size-8) var(--stack-gap-normal);
      margin-block: 0 var(--stack-gap-spacious);
    }
    .facts div {
      display: contents;
    }
    .facts dt {
      font-weight: var(--base-text-weight-semibold);
    }
    .facts dd {
      margin: 0;
    }
    .status {
      display: inline-block;
      padding: 0 var(--base-size-8);
      font-size: var(--text-body-size-small);
      font-weight: var(--base-text-weight-medium);
      border: var(--borderWidth-thin) solid;
      border-radius: var(--borderRadius-full);
    }
    .status[data-status='experimental'] {
      color: var(--fgColor-attention);
      border-color: var(--borderColor-attention-emphasis);
    }
    .status[data-status='stable'] {
      color: var(--fgColor-success);
      border-color: var(--borderColor-success-emphasis);
    }
    .muted {
      color: var(--fgColor-muted);
    }
    a {
      color: var(--fgColor-accent);
    }
    code {
      font-family: var(--fontStack-monospace);
      font-size: 0.9em;
    }
    h2 {
      margin-block: var(--stack-gap-spacious) var(--stack-gap-normal);
      padding-block-end: var(--base-size-8);
      border-bottom: var(--borderWidth-thin) solid var(--borderColor-muted);
    }
    .example {
      margin-block-end: var(--stack-gap-spacious);
    }
    .preview {
      display: block;
      border: var(--borderWidth-thin) solid var(--borderColor-default);
      border-start-start-radius: var(--borderRadius-medium);
      border-start-end-radius: var(--borderRadius-medium);
    }
    .code {
      padding: var(--stack-padding-normal);
      margin: 0;
      overflow: auto;
      font-family: var(--fontStack-monospace);
      font-size: var(--text-body-size-small);
      background-color: var(--bgColor-muted);
      border: var(--borderWidth-thin) solid var(--borderColor-default);
      border-top: 0;
      border-end-start-radius: var(--borderRadius-medium);
      border-end-end-radius: var(--borderRadius-medium);
    }
    .open {
      display: inline-block;
      margin-block-start: var(--base-size-8);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentPage {
  /** Route param: Component slug. */
  readonly component = input.required<string>();

  /** Resolved by the route (`app.routes.ts`): the Component's docs, `undefined` if unknown. */
  readonly docs = input<DocsPage | undefined>();

  protected readonly statusDescription = computed(() => {
    const docs = this.docs();
    return docs ? STATUS_DESCRIPTIONS[docs.port.status] : '';
  });
}
