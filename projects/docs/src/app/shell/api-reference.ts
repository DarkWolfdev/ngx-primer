import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ApiEntryPoint } from '../examples/api-model';
import { Prose } from './prose';

/**
 * The API section of a Component page, generated from the library's code
 * (`scripts/docs/api.mjs`): per Component or Directive its selector, inputs, outputs, and
 * slots, then the entry point's types and other exports.
 */
@Component({
  selector: 'app-api-reference',
  imports: [Prose],
  template: `
    <pre class="code" tabindex="0"><code>{{ importStatement() }}</code></pre>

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
          <div class="table" role="region" [attr.aria-labelledby]="id + '-inputs'" tabindex="0">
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
          <p>None.</p>
        }

        <h4 [id]="id + '-outputs'">Outputs</h4>
        @if (directive.outputs.length > 0) {
          <div class="table" role="region" [attr.aria-labelledby]="id + '-outputs'" tabindex="0">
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
          <p>None.</p>
        }

        <h4 [id]="id + '-slots'">Slots</h4>
        @if (directive.slots.length > 0) {
          <div class="table" role="region" [attr.aria-labelledby]="id + '-slots'" tabindex="0">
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
          <p>None.</p>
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
          <pre class="code" tabindex="0"><code>{{ type.definition }}</code></pre>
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
          <pre class="code" tabindex="0"><code>{{ item.signature }}</code></pre>
        }
      </section>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    h3 {
      margin-block: var(--stack-gap-spacious) var(--base-size-8);
      font: var(--text-title-shorthand-medium);
    }
    h4 {
      margin-block: var(--stack-gap-normal) var(--base-size-8);
      font: var(--text-title-shorthand-small);
    }
    code {
      font-family: var(--fontStack-monospace);
      font-size: 0.9em;
    }
    .code {
      padding: var(--stack-padding-normal);
      margin-block: 0 var(--stack-gap-normal);
      overflow: auto;
      font-size: var(--text-body-size-small);
      background-color: var(--bgColor-muted);
      border: var(--borderWidth-thin) solid var(--borderColor-default);
      border-radius: var(--borderRadius-medium);
    }
    .facts {
      display: flex;
      flex-wrap: wrap;
      gap: var(--base-size-4) var(--stack-gap-normal);
      margin-block: 0 var(--base-size-8);
    }
    .facts div {
      display: flex;
      gap: var(--base-size-4);
    }
    .facts dt {
      color: var(--fgColor-muted);
    }
    .facts dt::after {
      content: ':';
    }
    .facts dd {
      margin: 0;
    }
    .table {
      overflow-x: auto;
      border: var(--borderWidth-thin) solid var(--borderColor-default);
      border-radius: var(--borderRadius-medium);
    }
    .table:focus-visible {
      outline: var(--focus-outline);
      outline-offset: var(--base-size-2);
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th,
    td {
      padding: var(--base-size-8) var(--base-size-12);
      text-align: start;
      vertical-align: top;
      border-top: var(--borderWidth-thin) solid var(--borderColor-default);
    }
    thead th {
      font-weight: var(--base-text-weight-semibold);
      background-color: var(--bgColor-muted);
      border-top: 0;
    }
    tbody th {
      font-weight: var(--base-text-weight-normal);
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
  `,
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
