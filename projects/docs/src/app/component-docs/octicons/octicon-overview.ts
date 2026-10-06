import { ChangeDetectionStrategy, Component } from '@angular/core';
import { OcticonGallery } from './octicon-gallery';

/**
 * The "All Octicons" section of the Octicon page. The gallery imports every Octicon (about
 * 400 kB of path data), so it is a `@defer` block: its code is a lazy chunk, fetched when the
 * browser is idle and rendered once the section scrolls into view. Prerendered HTML and the
 * docs' initial bundle contain only the placeholder.
 */
@Component({
  selector: 'app-octicon-overview',
  imports: [OcticonGallery],
  template: `
    @defer (on viewport; prefetch on idle) {
      <app-octicon-gallery />
    } @placeholder {
      <p>Loading the Octicons…</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OcticonOverview {}
