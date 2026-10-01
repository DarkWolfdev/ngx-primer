import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Style loader for the Textarea's own styles (`textarea.css`). Not exported from the entry point:
 * only PrTextarea loads it, after the shared text field styles.
 */
@Component({
  // Every loader needs its own selector (see PrStyleLoader in ngx-primer/internal). Never rendered.
  selector: 'pr-textarea-styles',
  template: '',
  styleUrl: './textarea.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrTextareaStyles {}
