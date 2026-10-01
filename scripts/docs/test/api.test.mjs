// @ts-check
// Seam 3: the API extraction behind the docs' API tables, run against a fixture library
// (`fixtures/library/<entry-point>/`) that uses every supported declaration form.

import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { extractApi } from '../api.mjs';

const LIBRARY = fileURLToPath(new URL('./fixtures/library/', import.meta.url));

/** @typedef {import('../api.mjs').ApiEntryPoint} ApiEntryPoint */

describe('extractApi', () => {
  /** @type {ApiEntryPoint} */
  let api;
  /** @param {string} name */
  const directive = (name) => {
    const found = api.directives.find((d) => d.name === name);
    assert.ok(found, `no directive ${name}`);
    return found;
  };
  /** @param {string} name */
  const input = (name) => {
    const found = directive('PrSample').inputs.find((i) => i.name === name);
    assert.ok(found, `no input ${name}`);
    return found;
  };

  before(() => {
    api = extractApi({
      libraryDir: LIBRARY,
      importPrefix: 'ngx-sample',
      entryPoints: ['sample'],
    }).sample;
  });

  it('lists the exported Components and Directives with selector and description', () => {
    assert.equal(api.importPath, 'ngx-sample/sample');
    assert.deepEqual(
      api.directives.map((d) => [d.name, d.kind, d.selector]),
      [
        ['PrSample', 'component', 'pr-sample'],
        ['PrSampleConst', 'component', 'pr-sample-const'],
        ['PrSampleFile', 'component', 'pr-sample-file'],
        ['PrSampleInput', 'directive', 'input[prSampleInput]'],
      ],
    );
    const sample = directive('PrSample');
    assert.equal(sample.exportAs, 'prSample');
    assert.deepEqual(sample.description, [
      'Shows a sample.',
      'Second paragraph with `code` across two lines.',
    ]);
  });

  it('reads input(), input.required(), and model() with types and defaults', () => {
    assert.deepEqual(input('tone'), {
      name: 'tone',
      type: 'PrSampleTone',
      default: "'neutral'",
      required: false,
      twoWay: false,
      description: ['The tone.'],
    });
    assert.deepEqual(input('label'), {
      name: 'label',
      type: 'string',
      required: true,
      twoWay: false,
      description: ['The label.'],
    });
    assert.equal(input('count').type, 'number');
    assert.equal(input('count').default, '0');
    assert.equal(input('hint').type, 'string | undefined');
    assert.equal(input('hint').default, 'undefined');
    assert.deepEqual(input('open'), {
      name: 'open',
      type: 'boolean',
      default: 'false',
      required: false,
      twoWay: true,
      description: ['Whether the sample is open.'],
    });
  });

  it('uses the alias as the binding name', () => {
    assert.equal(input('id').type, 'string | undefined');
    assert.equal(
      directive('PrSample').inputs.some((i) => i.name === 'sampleId'),
      false,
    );
  });

  it('shows the type a transform accepts, or the value type for attribute transforms', () => {
    assert.equal(input('compact').type, 'boolean');
    assert.equal(input('compact').transform, 'booleanAttribute');
    assert.equal(input('size').type, 'string | number');
  });

  it('marks deprecated inputs', () => {
    assert.equal(input('mood').deprecated, 'Use `tone` instead.');
    assert.deepEqual(input('mood').description, ['The mood.']);
  });

  it('reads output(), outputFromObservable(), and the Change output of model()', () => {
    assert.deepEqual(directive('PrSample').outputs, [
      {
        name: 'openChange',
        type: 'boolean',
        twoWay: true,
        description: ['Whether the sample is open.'],
      },
      {
        name: 'dismissed',
        type: 'void',
        twoWay: false,
        description: ['Emitted when the sample is dismissed.'],
      },
      { name: 'toned', type: 'PrSampleTone', twoWay: false, description: ['Emits the new tone.'] },
      { name: 'ticks', type: 'number', twoWay: false, description: ['Emits every tick.'] },
    ]);
  });

  it('includes inherited inputs and leaves out plain class members', () => {
    assert.deepEqual(
      directive('PrSampleInput').inputs.map((i) => i.name),
      ['variant', 'inherited'],
    );
    assert.equal(directive('PrSampleInput').inputs[0].type, "'a' | 'b'");
    assert.equal(
      directive('PrSample').inputs.some((i) => i.name === 'internal'),
      false,
    );
  });

  it('reads slots from inline templates, template constants, and template files', () => {
    assert.deepEqual(directive('PrSample').slots, [
      { selector: '[prSampleVisual]', description: ['A visual before the label.'] },
      { selector: '', description: ["The sample's label."] },
    ]);
    assert.deepEqual(directive('PrSampleConst').slots, [
      { selector: 'pr-sample-title', description: ['The title.'] },
    ]);
    assert.deepEqual(directive('PrSampleFile').slots, [{ selector: '', description: [] }]);
    assert.deepEqual(directive('PrSampleInput').slots, []);
  });

  it('lists exported types with their definitions', () => {
    assert.deepEqual(api.types, [
      {
        name: 'PrSampleOptions',
        kind: 'interface',
        description: ['Options of a Sample.'],
        definition:
          'interface PrSampleOptions {\n  /** Whether it is compact. */\n  readonly compact: boolean;\n}',
      },
      {
        name: 'PrSampleTone',
        kind: 'type',
        description: ['The tone of a Sample.'],
        definition: "type PrSampleTone = 'neutral' | 'loud';",
      },
    ]);
  });

  it('lists other exports with their signatures', () => {
    assert.deepEqual(api.other, [
      {
        name: 'DEFAULT_SAMPLE_OPTIONS',
        kind: 'const',
        description: ['The default options.'],
        signature: 'const DEFAULT_SAMPLE_OPTIONS: PrSampleOptions',
      },
      {
        name: 'provideSample',
        kind: 'function',
        description: ['Creates Sample options.'],
        signature: 'function provideSample(options: PrSampleOptions): PrSampleOptions',
      },
    ]);
  });

  it('leaves out exports tagged @ignore', () => {
    assert.ok(!api.other.some((other) => other.name === 'IGNORED_SAMPLE'));
  });

  it('fails when a documented slot is not in the template', () => {
    assert.throws(
      () =>
        extractApi({ libraryDir: LIBRARY, importPrefix: 'ngx-sample', entryPoints: ['bad-slot'] }),
      /PrBadSlot: @slot "\[prMissing\]" has no <ng-content select="\[prMissing\]"> in the template/,
    );
  });

  it('fails for an entry point without index.ts', () => {
    assert.throws(
      () =>
        extractApi({ libraryDir: LIBRARY, importPrefix: 'ngx-sample', entryPoints: ['missing'] }),
      /missing\/index\.ts does not exist/,
    );
  });
});
