import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Documents a slot its template does not have.
 *
 * @slot [prMissing] - Never projected.
 */
@Component({
  selector: 'pr-bad-slot',
  template: `<ng-content />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrBadSlot {}
