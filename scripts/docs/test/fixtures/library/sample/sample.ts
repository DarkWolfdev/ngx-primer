import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  input,
  model,
  output,
} from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

/** The tone of a Sample. */
export type PrSampleTone = 'neutral' | 'loud';

/** Options of a Sample. */
export interface PrSampleOptions {
  /** Whether it is compact. */
  readonly compact: boolean;
}

/**
 * Shows a sample.
 *
 * Second paragraph with `code`
 * across two lines.
 *
 * @slot default - The sample's label.
 * @slot [prSampleVisual] - A visual before the label.
 * @example
 * <pr-sample label="Hi">Hi</pr-sample>
 */
@Component({
  selector: 'pr-sample',
  exportAs: 'prSample',
  template: `<span><ng-content select="[prSampleVisual]" /></span>
    <!-- <ng-content select="commented-out" /> -->
    <ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrSample {
  /** The tone. */
  readonly tone = input<PrSampleTone>('neutral');

  /** The label. */
  readonly label = input.required<string>();

  /** A count with an inferred type. */
  readonly count = input(0);

  /** A hint without default. */
  readonly hint = input<string>();

  /** Compact layout. */
  readonly compact = input(false, { transform: booleanAttribute });

  /** The id, bound as `id`. */
  readonly sampleId = input<string | undefined>(undefined, { alias: 'id' });

  /** A size that also accepts strings. */
  readonly size = input(1, { transform: (value: number | string) => Number(value) });

  /**
   * The mood.
   * @deprecated Use `tone` instead.
   */
  readonly mood = input<string>('calm');

  /** Whether the sample is open. */
  readonly open = model(false);

  /** Emitted when the sample is dismissed. */
  readonly dismissed = output<void>();

  /** Emits the new tone. */
  readonly toneSelected = output<PrSampleTone>({ alias: 'toned' });

  /** Emits every tick. */
  readonly ticks = outputFromObservable(new Subject<number>());

  /** Not part of the API. */
  protected readonly internal = 1;
}

/** Shared inputs. */
@Directive()
export abstract class PrSampleBase {
  /** Inherited input. */
  readonly inherited = input('base');
}

const fileTemplate = `<ng-content select="pr-sample-title" />`;

/** A directive on native inputs. */
@Directive({ selector: 'input[prSampleInput]' })
export class PrSampleInput extends PrSampleBase {
  /** The variant. */
  readonly variant = input<'a' | 'b'>('a');
}

/**
 * Uses a template constant.
 *
 * @slot pr-sample-title - The title.
 */
@Component({
  selector: 'pr-sample-const',
  template: fileTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrSampleConst {}

/** Uses a template file. */
@Component({
  selector: 'pr-sample-file',
  templateUrl: './sample-file.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrSampleFile {}

/** Creates Sample options. */
export function provideSample(options: PrSampleOptions): PrSampleOptions {
  return options;
}

/** The default options. */
export const DEFAULT_SAMPLE_OPTIONS: PrSampleOptions = { compact: false };
