// @ts-check
// The deviation value of the Reference Comparison.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PNG } from 'pngjs';

import { diffPngs } from '../diff.mjs';

/** @typedef {[number, number, number]} Rgb */

/**
 * A PNG of one color, optionally with a differently colored rectangle in it.
 *
 * @param {number} width
 * @param {number} height
 * @param {Rgb} color
 * @param {{ x: number, y: number, width: number, height: number, color: Rgb }} [patch]
 */
function png(width, height, color, patch) {
  const image = new PNG({ width, height });
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const inPatch =
        patch &&
        x >= patch.x &&
        x < patch.x + patch.width &&
        y >= patch.y &&
        y < patch.y + patch.height;
      image.data.set([...(inPatch ? patch.color : color), 255], (y * width + x) * 4);
    }
  }
  return PNG.sync.write(image);
}

/** @type {Rgb} */
const WHITE = [255, 255, 255];
/** @type {Rgb} */
const BLACK = [0, 0, 0];

describe('diffPngs', () => {
  it('reports no deviation for identical screenshots', () => {
    const diff = diffPngs(png(10, 10, WHITE), png(10, 10, WHITE));
    assert.equal(diff.mismatched, 0);
    assert.equal(diff.ratio, 0);
    assert.equal(diff.sizeMatch, true);
  });

  it('reports the share of differing pixels', () => {
    const patch = { x: 0, y: 0, width: 5, height: 2, color: BLACK };
    const diff = diffPngs(png(10, 10, WHITE), png(10, 10, WHITE, patch));
    assert.equal(diff.mismatched, 10);
    assert.equal(diff.ratio, 0.1);
    assert.equal(PNG.sync.read(diff.diffPng).width, 10);
  });

  it('counts the area only one screenshot covers as different, whatever its color', () => {
    // 12x10 vs 10x10: the 2x10 strip only ours covers differs; nothing else does.
    for (const color of [WHITE, BLACK]) {
      const diff = diffPngs(png(12, 10, color), png(10, 10, color));
      assert.equal(diff.sizeMatch, false);
      assert.deepEqual(diff.ours, { width: 12, height: 10 });
      assert.deepEqual(diff.reference, { width: 10, height: 10 });
      assert.equal(diff.mismatched, 20);
      assert.equal(diff.ratio, 20 / 120);
    }
  });

  it('does not count the corner neither screenshot covers', () => {
    // 12x10 vs 10x12: the covered area is 120 + 120 - 100 = 140; the 2x2 corner is not covered.
    const diff = diffPngs(png(12, 10, WHITE), png(10, 12, WHITE));
    assert.equal(diff.mismatched, 40);
    assert.equal(diff.ratio, 40 / 140);
  });
});
