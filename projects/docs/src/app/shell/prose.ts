import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrLink } from 'ngx-primer/link';

/** A piece of a paragraph: plain text, inline code, or a link. */
export type InlineSegment =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'code'; readonly text: string }
  | { readonly kind: 'link'; readonly text: string; readonly href: string }
  | { readonly kind: 'route'; readonly text: string; readonly path: string };

const INLINE = /`([^`]+)`|\[([^\]]+)\]\(((?:https:\/\/|\/)[^)\s]+)\)/g;

/**
 * Splits text with minimal inline markup into segments: `code`, [text](https://…), and
 * [text](/path) for links within the docs. Everything else stays text, so nothing is ever
 * interpreted as HTML.
 */
export function parseInline(text: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    if (match.index > last) segments.push({ kind: 'text', text: text.slice(last, match.index) });
    const [, code, label, href] = match;
    if (code !== undefined) {
      segments.push({ kind: 'code', text: code });
    } else if (href.startsWith('/')) {
      segments.push({ kind: 'route', text: label, path: href });
    } else {
      segments.push({ kind: 'link', text: label, href });
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) segments.push({ kind: 'text', text: text.slice(last) });
  return segments;
}

/** Renders paragraphs of text with inline markup (see `parseInline`). */
@Component({
  selector: 'app-prose',
  imports: [PrLink, RouterLink],
  template: `
    @for (paragraph of parsed(); track $index) {
      <p>
        @for (segment of paragraph; track $index) {
          @switch (segment.kind) {
            @case ('code') {
              <code>{{ segment.text }}</code>
            }
            @case ('link') {
              <a prLink inline [href]="segment.href">{{ segment.text }}</a>
            }
            @case ('route') {
              <a prLink inline [routerLink]="segment.path">{{ segment.text }}</a>
            }
            @default {
              <!-- A span, so template whitespace never adds spaces between segments. -->
              <span>{{ segment.text }}</span>
            }
          }
        }
      </p>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    p {
      margin-block: 0 var(--base-size-8);
    }
    p:last-child {
      margin-block-end: 0;
    }
    /* Links inside running text are underlined, not told apart by color alone (WCAG 1.4.1). */
    a {
      text-decoration: underline;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Prose {
  readonly paragraphs = input.required<readonly string[]>();

  protected readonly parsed = computed(() => this.paragraphs().map(parseInline));
}
