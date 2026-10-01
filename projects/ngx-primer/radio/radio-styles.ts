import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Style loader for Primer React's `Radio.module.css`, ported to `radio.css`. Not exported from
 * the entry point: only PrRadio loads it.
 */
@Component({
  // Every loader needs its own selector (see PrStyleLoader in ngx-primer/internal). Never rendered.
  selector: 'pr-radio-styles',
  template: '',
  styleUrl: './radio.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrRadioStyles {}
