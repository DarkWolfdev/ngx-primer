import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  inject,
  input,
  signal,
} from '@angular/core';
import { PrButton } from 'ngx-primer/button';
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, CopyIcon } from 'ngx-primer/octicons';

let nextId = 0;

/** How long the Copy button shows its check mark. */
const COPIED_MS = 2000;

/**
 * A block of code with a toolbar: a Copy button on the right and, projected on the left, the
 * page's own actions (a Component page puts the "Open example" link there). Code longer than
 * `collapseAfter` lines starts collapsed behind a "Show full code" button.
 */
@Component({
  selector: 'app-code-block',
  imports: [PrButton],
  template: `
    <div class="toolbar">
      <div class="actions"><ng-content /></div>
      <button
        prButton
        type="button"
        size="small"
        variant="invisible"
        [leadingVisual]="copied() ? CheckIcon : CopyIcon"
        (click)="copy()"
      >
        Copy<span class="sr-only"> {{ label() }}</span>
      </button>
    </div>
    <pre
      [id]="id"
      [class.collapsed]="collapsed()"
      [style.--docs-code-lines]="collapseAfter()"
      tabindex="0"
    ><code>{{ code() }}</code></pre>
    @if (collapsible()) {
      <div class="expand">
        <button
          prButton
          type="button"
          size="small"
          variant="invisible"
          [trailingVisual]="expanded() ? ChevronUpIcon : ChevronDownIcon"
          [attr.aria-expanded]="expanded()"
          [attr.aria-controls]="id"
          (click)="expanded.set(!expanded())"
        >
          {{ expanded() ? 'Show less code' : 'Show full code' }}
        </button>
      </div>
    }
    <span class="sr-only" role="status">{{ copied() ? 'Copied ' + label() : '' }}</span>
  `,
  styles: `
    :host {
      position: relative;
      display: block;
      background-color: var(--bgColor-muted);
    }
    .toolbar {
      display: flex;
      gap: var(--base-size-8);
      align-items: center;
      justify-content: space-between;
      padding: var(--base-size-8);
    }
    .actions {
      display: flex;
      gap: var(--base-size-8);
      align-items: center;
    }
    /* Without actions of the page, the Copy button sits in the corner of the code. */
    .toolbar:has(> .actions:empty) {
      position: absolute;
      top: var(--base-size-8);
      right: var(--base-size-8);
      padding: 0;
      background-color: var(--bgColor-muted);
      border-radius: var(--borderRadius-medium);
    }
    .toolbar:has(> .actions:empty) + pre {
      padding-block-start: var(--base-size-16);
      padding-inline-end: var(--base-size-80);
    }
    pre {
      padding: var(--base-size-4) var(--base-size-16) var(--base-size-16);
      margin: 0;
      overflow: auto;
      font: var(--text-codeBlock-shorthand);
      color: var(--fgColor-default);
    }
    pre:focus-visible {
      outline: var(--focus-outline);
      outline-offset: calc(-1 * var(--base-size-2));
    }
    pre.collapsed {
      max-height: calc(
        var(--docs-code-lines) * var(--text-codeBlock-size) * var(--text-codeBlock-lineHeight) +
          var(--base-size-16) + var(--base-size-16)
      );
      overflow-y: hidden;
    }
    .expand {
      display: flex;
      justify-content: center;
      padding: var(--base-size-4);
      border-top: var(--borderWidth-thin) solid var(--borderColor-muted);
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeBlock {
  readonly code = input.required<string>();
  /** What the Copy button copies, for its accessible name: "Copy <label>". */
  readonly label = input('code');
  /** Longer code starts collapsed to this many lines. `0` never collapses. */
  readonly collapseAfter = input(0);

  protected readonly id = `docs-code-${nextId++}`;
  protected readonly copied = signal(false);
  protected readonly expanded = signal(false);
  protected readonly collapsible = computed(
    () => this.collapseAfter() > 0 && this.code().split('\n').length > this.collapseAfter() + 2,
  );
  protected readonly collapsed = computed(() => this.collapsible() && !this.expanded());

  protected readonly CopyIcon = CopyIcon;
  protected readonly CheckIcon = CheckIcon;
  protected readonly ChevronDownIcon = ChevronDownIcon;
  protected readonly ChevronUpIcon = ChevronUpIcon;

  private readonly window = inject(DOCUMENT).defaultView;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected async copy(): Promise<void> {
    try {
      await this.window?.navigator.clipboard.writeText(this.code());
    } catch {
      // Clipboard blocked: the code stays selectable by hand.
      return;
    }
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), COPIED_MS);
  }
}
