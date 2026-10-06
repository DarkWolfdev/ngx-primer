import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ApiEntryPoint } from '../examples/api-model';
import { CodeBlock } from './code-block';
import { PAGE_STYLES } from './page-styles';
import { Prose } from './prose';

/**
 * The API section of a Component page, generated from the library's code
 * (`scripts/docs/api.mjs`): per Component or Directive its selector, inputs, outputs, and
 * slots, then the entry point's types and other exports.
 */
@Component({
  selector: 'app-api-reference',
  imports: [CodeBlock, Prose],
  template: `
    <app-code-block class="code" [code]="importStatement()" label="import statement" />

    @for (directive of api().directives; track directive.name) {
      @let id = 'api-' + directive.name;
      <section class="directive" [attr.aria-labelledby]="id">
        <h3 [id]="id">
          <code>{{ directive.name }}</code>
        </h3>
        <dl class="facts">
          <div>
            <dt>Selector</dt>
            <dd>
              <code>{{ directive.selector }}</code>
            </dd>
          </div>
          @if (directive.exportAs) {
            <div>
              <dt>Exported as</dt>
              <dd>
                <code>{{ directive.exportAs }}</code>
              </dd>
            </div>
          }
        </dl>
        @if (directive.deprecated !== undefined) {
          <div class="deprecated">
            <strong>Deprecated.</strong>
            <app-prose [paragraphs]="[directive.deprecated]" />
          </div>
        }
        <app-prose [paragraphs]="directive.description" />

        <h4 [id]="id + '-inputs'">Inputs</h4>
        @if (directive.inputs.length > 0) {
          <div
            class="table-wrapper"
            role="region"
            [attr.aria-labelledby]="id + '-inputs'"
            tabindex="0"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Type</th>
                  <th scope="col">Default</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                @for (item of directive.inputs; track item.name) {
                  <tr>
                    <th scope="row">
                      <code>{{ item.name }}</code>
                    </th>
                    <td>
                      <code>{{ item.type }}</code>
                    </td>
                    <td>
                      @if (item.required) {
                        Required
                      } @else {
                        <code>{{ item.default }}</code>
                      }
                    </td>
                    <td>
                      <app-prose [paragraphs]="item.description" />
                      @if (item.twoWay) {
                        <p class="note">
                          Two-way: <code>[({{ item.name }})]</code>, emits
                          <code>{{ item.name }}Change</code>.
                        </p>
                      }
                      @if (item.transform) {
                        <p class="note">
                          Transform: <code>{{ item.transform }}</code>
                        </p>
                      }
                      @if (item.deprecated !== undefined) {
                        <div class="deprecated">
                          <strong>Deprecated.</strong>
                          <app-prose [paragraphs]="[item.deprecated]" />
                        </div>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <p class="none">None.</p>
        }

        <h4 [id]="id + '-outputs'">Outputs</h4>
        @if (directive.outputs.length > 0) {
          <div
            class="table-wrapper"
            role="region"
            [attr.aria-labelledby]="id + '-outputs'"
            tabindex="0"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Payload</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                @for (item of directive.outputs; track item.name) {
                  <tr>
                    <th scope="row">
                      <code>{{ item.name }}</code>
                    </th>
                    <td>
                      <code>{{ item.type }}</code>
                    </td>
                    <td>
                      <app-prose [paragraphs]="item.description" />
                      @if (item.twoWay) {
                        <p class="note">Change event of the two-way input.</p>
                      }
                      @if (item.deprecated !== undefined) {
                        <div class="deprecated">
                          <strong>Deprecated.</strong>
                          <app-prose [paragraphs]="[item.deprecated]" />
                        </div>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <p class="none">None.</p>
        }

        <h4 [id]="id + '-slots'">Slots</h4>
        @if (directive.slots.length > 0) {
          <div
            class="table-wrapper"
            role="region"
            [attr.aria-labelledby]="id + '-slots'"
            tabindex="0"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Selector</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                @for (slot of directive.slots; track slot.selector) {
                  <tr>
                    <th scope="row">
                      @if (slot.selector) {
                        <code>{{ slot.selector }}</code>
                      } @else {
                        Default
                      }
                    </th>
                    <td>
                      <app-prose [paragraphs]="slot.description" />
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <p class="none">None.</p>
        }
      </section>
    }

    @if (api().types.length > 0) {
      <section aria-labelledby="api-types">
        <h3 id="api-types">Types</h3>
        @for (type of api().types; track type.name) {
          <h4 [id]="'api-' + type.name">
            <code>{{ type.name }}</code>
          </h4>
          <app-prose [paragraphs]="type.description" />
          <app-code-block
            class="code"
            [code]="type.definition"
            [label]="'definition of ' + type.name"
            [collapseAfter]="12"
          />
        }
      </section>
    }

    @if (api().other.length > 0) {
      <section aria-labelledby="api-other">
        <h3 id="api-other">Other exports</h3>
        @for (item of api().other; track item.name) {
          <h4 [id]="'api-' + item.name">
            <code>{{ item.name }}</code>
          </h4>
          <app-prose [paragraphs]="item.description" />
          <app-code-block
            class="code"
            [code]="item.signature"
            [label]="'signature of ' + item.name"
          />
        }
      </section>
    }
  `,
  styles: [
    PAGE_STYLES,
    `
      h3 {
        margin-block-start: var(--base-size-48);
      }
      h3 code,
      h4 code {
        padding: 0;
        font-size: 0.9em;
        background-color: transparent;
      }
      .facts {
        display: flex;
        flex-wrap: wrap;
        gap: var(--base-size-4) var(--base-size-24);
        margin-block: 0 var(--base-size-16);
      }
      .facts div {
        display: flex;
        gap: var(--base-size-8);
        align-items: baseline;
      }
      .facts dt {
        color: var(--fgColor-muted);
      }
      .facts dd {
        margin: 0;
      }
      tbody th {
        white-space: nowrap;
      }
      .note,
      .deprecated {
        margin-block: var(--base-size-4) 0;
        color: var(--fgColor-muted);
      }
      .deprecated strong {
        color: var(--fgColor-attention);
      }
      .none {
        color: var(--fgColor-muted);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApiReference {
  readonly api = input.required<ApiEntryPoint>();

  protected readonly importStatement = computed(() => {
    const names = this.api().directives.map((directive) => directive.name);
    const from = `from '${this.api().importPath}';`;
    if (names.length === 0) return `import { … } ${from}`;
    const line = `import { ${names.join(', ')} } ${from}`;
    // One name per line once it gets long (as Prettier does), so the block doesn't scroll.
    return line.length <= 80
      ? line
      : ['import {', ...names.map((name) => `  ${name},`), `} ${from}`].join('\n');
  });
}
