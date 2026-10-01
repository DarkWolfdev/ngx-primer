import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Style loader for Primer React's `Checkbox.module.css`, ported to `checkbox.css`. Not exported
 * from the entry point: only PrCheckbox loads it.
 */
@Component({
  // Every loader needs its own selector (see PrStyleLoader in ngx-primer/internal). Never rendered.
  selector: 'pr-checkbox-styles',
  template: '',
  styleUrl: './checkbox.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrCheckboxStyles {}
