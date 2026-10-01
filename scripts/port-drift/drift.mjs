// @ts-check
// Computes the Port Drift of every Component in the Port Manifest: the changes to its
// CSS Modules and props in the Reference Implementation between the Component's Port
// Baseline and a target version. Reads only; never rewrites anything.

import { diffLines } from './diff.mjs';

/**
 * @typedef {import('./package.mjs').PackageSnapshot} PackageSnapshot
 * @typedef {import('./package.mjs').PropDefinition} PropDefinition
 * @typedef {import('./package.mjs').ComponentMetadata} ComponentMetadata
 * @typedef {import('./manifest.mjs').ManifestEntry} ManifestEntry
 */

/**
 * @typedef {object} TextDrift
 * @property {'unchanged' | 'changed' | 'removed' | 'added'} status
 * @property {number} [added] Lines added.
 * @property {number} [removed] Lines removed.
 * @property {string} [diff] Unified hunks.
 */

/**
 * @typedef {TextDrift & { name: string }} MixinDrift
 * @typedef {TextDrift & { source: string, port: string, mixins: MixinDrift[] }} CssModuleDrift
 */

/**
 * @typedef {object} PropChange
 * @property {string} name
 * @property {Record<string, { from: unknown, to: unknown }>} changes Changed fields.
 */

/**
 * @typedef {object} PropGroupDrift Props of a Component or one of its subcomponents.
 * @property {string} owner `Button`, `FormControl.Label`, ...
 * @property {'changed' | 'added' | 'removed'} status
 * @property {PropDefinition[]} added
 * @property {PropDefinition[]} removed
 * @property {PropChange[]} changed
 */

/**
 * @typedef {object} MetadataDrift
 * @property {string} id
 * @property {'unchanged' | 'changed' | 'removed'} status
 * @property {{ from: string | undefined, to: string | undefined }} [primerStatus] Primer's own status, if changed.
 * @property {PropGroupDrift[]} props Only groups with changes.
 */

/**
 * @typedef {object} ComponentDrift
 * @property {string} component
 * @property {string} manifest
 * @property {string} portBaseline
 * @property {boolean} drift
 * @property {CssModuleDrift[]} cssModules
 * @property {string[]} newCssModules CSS Modules new in the folders of the tracked ones.
 * @property {MetadataDrift[]} metadata
 * @property {{ recorded: string, baseline: string | undefined }} [primerStatusMismatch]
 *   `primerStatus` in `port.json` differs from Primer's status at the Port Baseline.
 */

/**
 * @typedef {object} DriftReport
 * @property {string} package
 * @property {string} target
 * @property {ComponentDrift[]} components
 */

/** Prop fields compared between versions. `description` is ignored on purpose. */
const PROP_FIELDS = /** @type {const} */ (['type', 'defaultValue', 'required', 'deprecated']);

/**
 * @param {object} options
 * @param {ManifestEntry[]} options.manifests
 * @param {string} options.target Target version (already resolved, e.g. `38.41.0`).
 * @param {(version: string) => Promise<PackageSnapshot>} options.loadPackage
 * @returns {Promise<DriftReport>}
 */
export async function computePortDrift({ manifests, target, loadPackage }) {
  /** @type {Map<string, Promise<PackageSnapshot>>} */
  const cache = new Map();
  const load = (/** @type {string} */ version) => {
    let snapshot = cache.get(version);
    if (!snapshot) {
      snapshot = loadPackage(version);
      cache.set(version, snapshot);
    }
    return snapshot;
  };

  const after = await load(target);
  /** @type {ComponentDrift[]} */
  const components = [];
  for (const entry of manifests) {
    components.push(compareComponent(entry, await load(entry.portBaseline), after));
  }
  return { package: '@primer/react', target, components };
}

/**
 * @param {ManifestEntry} entry
 * @param {PackageSnapshot} before
 * @param {PackageSnapshot} after
 * @returns {ComponentDrift}
 */
function compareComponent(entry, before, after) {
  const where = `${entry.file} (${entry.component})`;

  const cssModules = entry.cssModules.map(({ source, port }) => {
    const old = before.cssModules.get(source);
    if (!old) {
      throw new Error(
        `${where}: CSS Module ${source} does not exist in @primer/react@${before.version}`,
      );
    }
    const now = after.cssModules.get(source);
    /** @type {MixinDrift[]} */
    const mixins = [];
    for (const name of new Set(now ? [...old.mixins.keys(), ...now.mixins.keys()] : [])) {
      const mixin = compareText(old.mixins.get(name), now?.mixins.get(name));
      if (mixin.status !== 'unchanged') mixins.push({ name, ...mixin });
    }
    return { source, port, ...compareText(old.source, now?.source), mixins };
  });

  const folders = new Set(entry.cssModules.map(({ source }) => folder(source)));
  const newCssModules = [...after.cssModules.keys()]
    .filter((path) => folders.has(folder(path)) && !before.cssModules.has(path))
    .sort();

  const metadata = entry.metadata.map((id) => {
    const old = before.components[id];
    if (!old) {
      throw new Error(
        `${where}: "${id}" does not exist in generated/components.json of @primer/react@${before.version}`,
      );
    }
    return compareMetadata(id, old, after.components[id]);
  });

  const baselineStatus =
    entry.metadata.length > 0 ? before.components[entry.metadata[0]]?.status : undefined;
  const primerStatusMismatch =
    entry.primerStatus !== undefined && entry.primerStatus !== baselineStatus
      ? { recorded: entry.primerStatus, baseline: baselineStatus }
      : undefined;

  const drift =
    cssModules.some((m) => m.status !== 'unchanged' || m.mixins.length > 0) ||
    newCssModules.length > 0 ||
    metadata.some((m) => m.status !== 'unchanged') ||
    primerStatusMismatch !== undefined;

  return {
    component: entry.component,
    manifest: entry.file,
    portBaseline: entry.portBaseline,
    drift,
    cssModules,
    newCssModules,
    metadata,
    ...(primerStatusMismatch && { primerStatusMismatch }),
  };
}

/** @param {string} path */
const folder = (path) => path.slice(0, path.lastIndexOf('/') + 1);

/**
 * @param {string | undefined} before
 * @param {string | undefined} after
 * @returns {TextDrift}
 */
function compareText(before, after) {
  if (before === undefined && after === undefined) return { status: 'unchanged' };
  if (after === undefined) return { status: 'removed' };
  if (before === undefined) return { status: 'added' };
  if (before === after) return { status: 'unchanged' };
  const { added, removed, text } = diffLines(before, after);
  return { status: 'changed', added, removed, diff: text };
}

/**
 * @param {string} id
 * @param {ComponentMetadata} before
 * @param {ComponentMetadata | undefined} after
 * @returns {MetadataDrift}
 */
function compareMetadata(id, before, after) {
  if (!after) return { id, status: 'removed', props: [] };

  /** @type {Map<string, PropDefinition[] | undefined>} */
  const oldGroups = new Map([[before.name, before.props ?? []]]);
  for (const sub of before.subcomponents ?? []) oldGroups.set(sub.name, sub.props ?? []);
  /** @type {Map<string, PropDefinition[] | undefined>} */
  const newGroups = new Map([[after.name, after.props ?? []]]);
  for (const sub of after.subcomponents ?? []) newGroups.set(sub.name, sub.props ?? []);

  /** @type {PropGroupDrift[]} */
  const props = [];
  for (const owner of new Set([...oldGroups.keys(), ...newGroups.keys()])) {
    const group = compareProps(owner, oldGroups.get(owner), newGroups.get(owner));
    if (group) props.push(group);
  }

  /** @type {MetadataDrift} */
  const result = { id, status: props.length > 0 ? 'changed' : 'unchanged', props };
  if (before.status !== after.status) {
    result.status = 'changed';
    result.primerStatus = { from: before.status, to: after.status };
  }
  return result;
}

/**
 * @param {string} owner
 * @param {PropDefinition[] | undefined} before
 * @param {PropDefinition[] | undefined} after
 * @returns {PropGroupDrift | undefined}
 */
function compareProps(owner, before, after) {
  const oldProps = byName(before ?? []);
  const newProps = byName(after ?? []);
  const added = [...newProps.values()].filter((p) => !oldProps.has(p.name));
  const removed = [...oldProps.values()].filter((p) => !newProps.has(p.name));
  /** @type {PropChange[]} */
  const changed = [];
  for (const [name, old] of oldProps) {
    const now = newProps.get(name);
    if (!now) continue;
    /** @type {PropChange['changes']} */
    const changes = {};
    for (const field of PROP_FIELDS) {
      if (normalizeField(old[field]) !== normalizeField(now[field])) {
        changes[field] = { from: old[field], to: now[field] };
      }
    }
    if (Object.keys(changes).length > 0) changed.push({ name, changes });
  }
  if (!before) return { owner, status: 'added', added, removed, changed };
  if (!after) return { owner, status: 'removed', added, removed, changed };
  if (added.length + removed.length + changed.length === 0) return undefined;
  return { owner, status: 'changed', added, removed, changed };
}

/**
 * Props by name. The metadata file can list a prop twice (FormControl's `id`); the first wins.
 *
 * @param {PropDefinition[]} props
 */
function byName(props) {
  /** @type {Map<string, PropDefinition>} */
  const map = new Map();
  for (const prop of props) if (!map.has(prop.name)) map.set(prop.name, prop);
  return map;
}

/** @param {unknown} value */
function normalizeField(value) {
  if (value === undefined || value === false) return '';
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : JSON.stringify(value);
}
