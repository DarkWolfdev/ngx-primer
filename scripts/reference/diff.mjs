// @ts-check
// Deviation value of the Reference Comparison: the share of pixels that differ between our
// screenshot of an example and the screenshot of its Reference Story.

import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

/**
 * Per-pixel color tolerance (0 to 1). pixelmatch's default: ignores anti-aliasing noise, catches
 * any visible color or position change.
 */
export const THRESHOLD = 0.1;

/**
 * @typedef {object} ImageDiff
 * @property {number} mismatched Pixels that differ.
 * @property {number} ratio `mismatched` divided by the pixels covered by either screenshot (0 to 1).
 * @property {{ width: number, height: number }} ours
 * @property {{ width: number, height: number }} reference
 * @property {boolean} sizeMatch Whether both screenshots have the same size.
 * @property {Buffer} diffPng Differing pixels in red over a faded copy of ours.
 */

/** Opaque magenta: fills the canvas outside a screenshot, so it never matches real content. */
const PADDING = [255, 0, 255, 255];

/**
 * Copies `png` into the top-left corner of a `width` x `height` canvas filled with `PADDING`.
 *
 * @param {PNG} png
 * @param {number} width
 * @param {number} height
 */
function pad(png, width, height) {
  if (png.width === width && png.height === height) return png;
  const out = new PNG({ width, height });
  for (let i = 0; i < out.data.length; i += 4) out.data.set(PADDING, i);
  PNG.bitblt(png, out, 0, 0, png.width, png.height, 0, 0);
  return out;
}

/**
 * Compares two PNG screenshots. Screenshots of different sizes are compared top-left aligned
 * on a canvas as large as both; the area only one of them covers counts as different.
 *
 * @param {Buffer} oursPng
 * @param {Buffer} referencePng
 * @returns {ImageDiff}
 */
export function diffPngs(oursPng, referencePng) {
  const ours = PNG.sync.read(oursPng);
  const reference = PNG.sync.read(referencePng);
  const width = Math.max(ours.width, reference.width);
  const height = Math.max(ours.height, reference.height);
  const diff = new PNG({ width, height });
  const mismatched = pixelmatch(
    pad(ours, width, height).data,
    pad(reference, width, height).data,
    diff.data,
    width,
    height,
    { threshold: THRESHOLD },
  );
  // Pixels outside both screenshots are padding in both, so they match and do not count.
  const covered =
    ours.width * ours.height +
    reference.width * reference.height -
    Math.min(ours.width, reference.width) * Math.min(ours.height, reference.height);
  return {
    mismatched,
    ratio: covered === 0 ? 0 : mismatched / covered,
    ours: { width: ours.width, height: ours.height },
    reference: { width: reference.width, height: reference.height },
    sizeMatch: ours.width === reference.width && ours.height === reference.height,
    diffPng: PNG.sync.write(diff),
  };
}
