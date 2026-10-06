import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Style loader for the Select's own styles (`select.css`). Not exported from the entry point:
 * only PrSelect loads it, after the shared text field styles, so its rules win over theirs.
 */
@Component({
  // Every loader needs its own selector (see PrStyleLoader in ngx-primer/internal). Never rendered.
  selector: 'pr-select-styles',
  template: '',
  styleUrl: './select.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrSelectStyles {}
