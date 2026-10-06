import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { PrOcticon } from 'ngx-primer/octicons';
import {
  OCTICON_CATALOG,
  OCTICONS_VERSION,
  OcticonCatalogEntry,
} from './octicon-catalog.generated';

/** Lowercased text an Octicon is found by: name, constant, and keywords. */
const SEARCH_TEXT = new Map<OcticonCatalogEntry, string>(
  OCTICON_CATALOG.map((entry) => [
    entry,
    [entry.icon.name, entry.constant, ...entry.keywords].join(' ').toLowerCase(),
  ]),
);

/**
 * Searchable list of every Octicon with the constant to import. Only ever loaded lazily, by
 * the `@defer` block in `OcticonOverview`: it pulls in all Octicons.
 */
@Component({
  selector: 'app-octicon-gallery',
  imports: [PrOcticon],
  template: `
    <p>
      {{ total }} Octicons from <code>&#64;primer/octicons</code> {{ version }}. Import the constant
      shown under each one from <code>ngx-primer/octicons</code>.
    </p>
    <div class="search">
      <label for="octicon-search">Search Octicons</label>
      <input
        id="octicon-search"
        type="search"
        autocomplete="off"
        spellcheck="false"
        [value]="query()"
        (input)="search($event)"
      />
    </div>
    <p class="count" role="status">
      @if (query().trim()) {
        {{ results().length }} of {{ total }} Octicons match “{{ query().trim() }}”.
      } @else {
        Showing all {{ total }} Octicons.
      }
    </p>
    <ul class="grid" aria-label="Octicons">
      @for (entry of results(); track entry.constant) {
        <li>
          <pr-octicon [icon]="entry.icon" [size]="24" />
          <span class="name">{{ entry.icon.name }}</span>
          <code>{{ entry.constant }}</code>
          <span class="heights">{{ heights(entry) }}</span>
        </li>
      }
    </ul>
  `,
  styles: `
    .search {
      display: flex;
      flex-direction: column;
      gap: var(--base-size-4);
      max-width: 24rem;
    }
    label {
      font-weight: var(--base-text-weight-semibold);
    }
    input {
      padding: var(--base-size-4) var(--base-size-8);
      font: inherit;
      color: var(--fgColor-default);
      background-color: var(--bgColor-default);
      border: var(--borderWidth-thin) solid var(--borderColor-default);
      border-radius: var(--borderRadius-medium);
    }
    input:focus-visible {
      outline: var(--focus-outline);
      outline-offset: -1px;
    }
    .count {
      color: var(--fgColor-muted);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
      gap: var(--base-size-8);
      padding: 0;
      margin: 0;
      list-style: none;
    }
    li {
      display: flex;
      flex-direction: column;
      gap: var(--base-size-4);
      align-items: center;
      padding: var(--base-size-16) var(--base-size-8);
      text-align: center;
      overflow-wrap: anywhere;
      border: var(--borderWidth-thin) solid var(--borderColor-muted);
      border-radius: var(--borderRadius-medium);
    }
    code {
      font-family: var(--fontStack-monospace);
      font-size: var(--text-body-size-small);
    }
    .heights {
      font-size: var(--text-body-size-small);
      color: var(--fgColor-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OcticonGallery {
  protected readonly total = OCTICON_CATALOG.length;
  protected readonly version = OCTICONS_VERSION;
  protected readonly query = signal('');

  protected readonly results = computed(() => {
    const words = this.query().toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return OCTICON_CATALOG;
    return OCTICON_CATALOG.filter((entry) => {
      const text = SEARCH_TEXT.get(entry) ?? '';
      return words.every((word) => text.includes(word));
    });
  });

  protected search(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected heights(entry: OcticonCatalogEntry): string {
    return `${Object.keys(entry.icon.heights).join(', ')} px`;
  }
}
