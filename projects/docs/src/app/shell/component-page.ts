import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { findComponentDocs } from '../examples/component-docs';
import { ExampleFrame } from '../examples/example-frame';

/** The docs page of one Component: `components/<slug>/`. */
@Component({
  selector: 'app-component-page',
  imports: [ExampleFrame, RouterLink],
  template: `
    @if (docs(); as docs) {
      <h1>{{ docs.title }}</h1>
      <h2>Examples</h2>
      @for (example of docs.examples; track example.id) {
        <section class="example" [attr.aria-labelledby]="'example-' + example.id">
          <h3 [id]="'example-' + example.id">{{ example.title }}</h3>
          <app-example-frame class="preview" [slug]="docs.slug" [example]="example" />
          <pre class="code"><code>{{ example.code }}</code></pre>
          <a class="open" [routerLink]="['/examples', docs.slug, example.id]"
            >Open {{ example.title }} example on its own</a
          >
        </section>
      }
    } @else {
      <h1>Not found</h1>
      <p>There is no Component named “{{ component() }}”.</p>
    }
  `,
  styles: `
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
      color: var(--fgColor-accent);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentPage {
  /** Route param: Component slug. */
  readonly component = input.required<string>();

  protected readonly docs = computed(() => findComponentDocs(this.component()));
}
