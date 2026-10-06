// @ts-check
// A small line diff (longest common subsequence) that renders unified hunks.

/**
 * @typedef {object} LineDiff
 * @property {number} added
 * @property {number} removed
 * @property {string} text Unified hunks (`@@ -a,b +c,d @@ <enclosing rule>` and ` `/`-`/`+` lines).
 */

/**
 * @param {string} before
 * @param {string} after
 * @param {number} [context] Unchanged lines shown around each change.
 * @returns {LineDiff}
 */
export function diffLines(before, after, context = 3) {
  const a = splitLines(before);
  const b = splitLines(after);

  // Skip the common prefix and suffix; LCS over the middle.
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const n = endA - start;
  const m = endB - start;
  const lcs = new Uint32Array((n + 1) * (m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i * (m + 1) + j] =
        a[start + i] === b[start + j]
          ? lcs[(i + 1) * (m + 1) + j + 1] + 1
          : Math.max(lcs[(i + 1) * (m + 1) + j], lcs[i * (m + 1) + j + 1]);
    }
  }

  /** @type {{ op: ' ' | '-' | '+', line: string, ai: number, bi: number }[]} */
  const ops = [];
  for (let k = 0; k < start; k++) ops.push({ op: ' ', line: a[k], ai: k, bi: k });
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[start + i] === b[start + j]) {
      ops.push({ op: ' ', line: a[start + i], ai: start + i, bi: start + j });
      i++;
      j++;
    } else if (i < n && (j === m || lcs[(i + 1) * (m + 1) + j] >= lcs[i * (m + 1) + j + 1])) {
      ops.push({ op: '-', line: a[start + i], ai: start + i, bi: start + j });
      i++;
    } else {
      ops.push({ op: '+', line: b[start + j], ai: start + i, bi: start + j });
      j++;
    }
  }
  for (let k = 0; endA + k < a.length; k++) {
    ops.push({ op: ' ', line: a[endA + k], ai: endA + k, bi: endB + k });
  }

  const added = ops.filter((o) => o.op === '+').length;
  const removed = ops.filter((o) => o.op === '-').length;

  // Group changes into hunks with `context` lines around them.
  /** @type {string[]} */
  const hunks = [];
  let index = 0;
  while (index < ops.length) {
    if (ops[index].op === ' ') {
      index++;
      continue;
    }
    const first = Math.max(0, index - context);
    let last = index;
    while (last + 1 < ops.length) {
      let next = last + 1;
      while (next < ops.length && ops[next].op === ' ') next++;
      if (next < ops.length && next - last - 1 <= context * 2) last = next;
      else break;
    }
    const end = Math.min(ops.length - 1, last + context);
    const slice = ops.slice(first, end + 1);
    const oldStart = slice[0].ai;
    const newStart = slice[0].bi;
    const oldCount = slice.filter((o) => o.op !== '+').length;
    const newCount = slice.filter((o) => o.op !== '-').length;
    const rule = enclosingRule(a, ops[index].ai);
    hunks.push(
      `@@ -${range(oldStart, oldCount)} +${range(newStart, newCount)} @@${rule ? ` ${rule}` : ''}`,
      ...slice.map((o) => `${o.op}${o.line}`),
    );
    index = end + 1;
  }
  return { added, removed, text: hunks.join('\n') };
}

/** @param {string} text */
function splitLines(text) {
  const lines = text.split('\n');
  if (lines.at(-1) === '') lines.pop();
  return lines;
}

/**
 * @param {number} start 0-based
 * @param {number} count
 */
function range(start, count) {
  return `${count === 0 ? start : start + 1},${count}`;
}

/**
 * The line opening the innermost CSS block that is still open before line `index`,
 * shown in the hunk header like Git's function context.
 *
 * @param {string[]} lines
 * @param {number} index 0-based
 */
function enclosingRule(lines, index) {
  let depth = 0;
  for (let k = Math.min(index, lines.length) - 1; k >= 0; k--) {
    for (let c = lines[k].length - 1; c >= 0; c--) {
      if (lines[k][c] === '}') depth++;
      else if (lines[k][c] === '{' && depth-- === 0) return lines[k].trim();
    }
  }
  return '';
}
