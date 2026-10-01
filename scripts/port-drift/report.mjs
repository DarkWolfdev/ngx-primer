// @ts-check
// Renders a Port Drift report as readable text.

/**
 * @typedef {import('./drift.mjs').DriftReport} DriftReport
 * @typedef {import('./package.mjs').PropDefinition} PropDefinition
 */

/**
 * @param {DriftReport} report
 * @returns {string}
 */
export function formatReport(report) {
  const out = [`Port Drift against ${report.package}@${report.target}`, ''];

  for (const c of report.components) {
    const title = `${c.component} (Port Baseline ${c.portBaseline}, ${c.manifest})`;
    if (!c.drift) {
      out.push(`${title}: no drift`, '');
      continue;
    }
    out.push(`${title}: drift`);

    if (c.primerStatusMismatch) {
      const { recorded, baseline } = c.primerStatusMismatch;
      out.push(
        `  primerStatus: ${c.manifest} records "${recorded}", but @primer/react@${c.portBaseline} says "${baseline ?? '(none)'}"`,
      );
    }

    for (const m of c.cssModules) {
      const label = `  CSS ${m.source} (ported to ${m.port})`;
      if (m.status === 'removed') out.push(`${label}: removed in ${report.target}`);
      else if (m.status === 'changed') out.push(`${label}: changed (+${m.added} -${m.removed})`);
      else if (m.mixins.length > 0) out.push(`${label}: mixins changed`);
      else continue;
      if (m.diff) out.push(indent(m.diff, 6));
      for (const mixin of m.mixins) {
        if (mixin.status === 'changed') {
          out.push(`    mixin ${mixin.name}: changed (+${mixin.added} -${mixin.removed})`);
          if (mixin.diff) out.push(indent(mixin.diff, 6));
        } else {
          out.push(
            `    mixin ${mixin.name}: ${mixin.status === 'added' ? 'now used' : 'no longer used'}`,
          );
        }
      }
    }

    for (const source of c.newCssModules) {
      out.push(`  CSS ${source}: new in ${report.target}, not in the Port Manifest`);
    }

    for (const meta of c.metadata) {
      if (meta.status === 'unchanged') continue;
      if (meta.status === 'removed') {
        out.push(
          `  Props "${meta.id}": removed from generated/components.json in ${report.target}`,
        );
        continue;
      }
      out.push(`  Props "${meta.id}":`);
      if (meta.primerStatus) {
        out.push(`    Primer status: ${meta.primerStatus.from} -> ${meta.primerStatus.to}`);
      }
      for (const group of meta.props) {
        const suffix = group.status === 'changed' ? '' : ` (subcomponent ${group.status})`;
        out.push(`    ${group.owner}${suffix}:`);
        for (const prop of group.added) out.push(`      + ${describeProp(prop)}`);
        for (const prop of group.removed) out.push(`      - ${describeProp(prop)}`);
        for (const { name, changes } of group.changed) {
          const fields = Object.entries(changes).map(
            ([field, { from, to }]) => `${field} ${show(from)} -> ${show(to)}`,
          );
          out.push(`      ~ ${name}: ${fields.join('; ')}`);
        }
      }
    }
    out.push('');
  }

  const drifted = report.components.filter((c) => c.drift).map((c) => c.component);
  out.push(
    drifted.length === 0
      ? `No drift in ${report.components.length} Components.`
      : `Drift in ${drifted.length} of ${report.components.length} Components: ${drifted.join(', ')}.`,
  );
  return out.join('\n');
}

/** @param {PropDefinition} prop */
function describeProp(prop) {
  let text = `${prop.name}: ${oneLine(prop.type ?? 'unknown')}`;
  if (prop.defaultValue) text += ` = ${oneLine(prop.defaultValue)}`;
  if (prop.required) text += ' (required)';
  if (prop.deprecated) text += ' (deprecated)';
  return text;
}

/** @param {unknown} value */
function show(value) {
  if (value === undefined) return '(none)';
  return typeof value === 'string' ? oneLine(value) : JSON.stringify(value);
}

/** @param {string} text */
const oneLine = (text) => text.replace(/\s+/g, ' ').trim();

/**
 * @param {string} text
 * @param {number} spaces
 */
const indent = (text, spaces) =>
  text
    .split('\n')
    .map((line) => ' '.repeat(spaces) + line)
    .join('\n');
