// @ts-check
// Loads a published version of the Reference Implementation (`@primer/react`) from the
// npm registry and extracts what the Port Drift report compares:
//
// - The source of every CSS Module. The package ships compiled CSS only, but each
//   `dist/<dir>/<Name>.module.css.js` imports `./<Name>-<hash>.css`, and the source map
//   next to that file carries the original module in `sourcesContent[0]` (byte-identical
//   to `packages/react/src/<dir>/<Name>.module.css`). The other `sourcesContent` entries
//   are the postcss mixins the module uses (`@mixin focusOutline`).
// - The Component metadata file `generated/components.json` (props per Component).
//
// Network access goes through an injectable `fetch`, so tests run offline.

import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

export const PACKAGE_NAME = '@primer/react';
export const DEFAULT_REGISTRY = 'https://registry.npmjs.org';

/**
 * @typedef {object} CssModule
 * @property {string} source The CSS Module's source.
 * @property {Map<string, string>} mixins postcss mixins the module uses, by name.
 */

/**
 * @typedef {object} PropDefinition
 * @property {string} name
 * @property {string} [type]
 * @property {string} [defaultValue]
 * @property {boolean} [required]
 * @property {boolean | string} [deprecated]
 * @property {string} [description]
 */

/**
 * @typedef {object} ComponentMetadata
 * @property {string} id
 * @property {string} name
 * @property {string} [status]
 * @property {PropDefinition[]} [props]
 * @property {{ name: string, props?: PropDefinition[] }[]} [subcomponents]
 */

/**
 * @typedef {object} PackageSnapshot
 * @property {string} version
 * @property {Map<string, CssModule>} cssModules By path below `packages/react/src/`.
 * @property {Record<string, ComponentMetadata>} components By id, from `generated/components.json`.
 */

/**
 * Reads the files of a (gunzipped) tar archive. Supports ustar names with prefix,
 * pax `path` records, and GNU long names. Directories and links are skipped.
 *
 * @param {Uint8Array} tar
 * @returns {Map<string, Buffer>} File contents by path.
 */
export function readTar(tar) {
  const buffer = Buffer.from(tar.buffer, tar.byteOffset, tar.byteLength);
  /** @type {Map<string, Buffer>} */
  const files = new Map();
  /** @type {string | undefined} */
  let nextName;
  let offset = 0;
  while (offset + 512 <= buffer.length) {
    const header = buffer.subarray(offset, offset + 512);
    if (header.every((byte) => byte === 0)) break;
    const field = (/** @type {number} */ start, /** @type {number} */ length) =>
      header.toString('utf8', start, start + length).replace(/\0.*$/s, '');
    const size = parseInt(field(124, 12).trim() || '0', 8);
    const type = field(156, 1) || '0';
    const magic = field(257, 6);
    const prefix = magic.startsWith('ustar') ? field(345, 155) : '';
    const name = nextName ?? (prefix ? `${prefix}/${field(0, 100)}` : field(0, 100));
    const body = buffer.subarray(offset + 512, offset + 512 + size);
    offset += 512 + Math.ceil(size / 512) * 512;

    if (type === 'x') {
      const path = /(?:^|\n)\d+ path=([^\n]*)\n/.exec(body.toString('utf8'));
      nextName = path?.[1] ?? nextName;
      continue;
    }
    if (type === 'L') {
      nextName = body.toString('utf8').replace(/\0.*$/s, '');
      continue;
    }
    nextName = undefined;
    if (type === '0' || type === '7') files.set(name, Buffer.from(body));
  }
  return files;
}

const MODULE_JS = /^dist\/(.+\.module\.css)\.js$/;
const CSS_IMPORT = /^import\s+["']\.\/([^"']+\.css)["'];?\s*$/m;
const MIXIN_SOURCE = /postcss-preset-primer\/src\/mixins\/([^/]+)\.css$/;

/**
 * Extracts the comparable parts of a `@primer/react` package from its files.
 *
 * @param {string} version
 * @param {Map<string, Buffer>} files Package files by path relative to the package root.
 * @returns {PackageSnapshot}
 */
export function snapshotFromFiles(version, files) {
  /** @type {Map<string, CssModule>} */
  const cssModules = new Map();
  for (const [path, content] of files) {
    const module = MODULE_JS.exec(path);
    if (!module) continue;
    const cssFile = CSS_IMPORT.exec(content.toString('utf8'))?.[1];
    if (!cssFile) continue;
    const dir = path.slice(0, path.lastIndexOf('/') + 1);
    const map = files.get(`${dir}${cssFile}.map`);
    if (!map) {
      throw new Error(`${PACKAGE_NAME}@${version}: ${dir}${cssFile}.map is missing`);
    }
    /** @type {{ sources?: string[], sourcesContent?: (string | null)[] }} */
    const sourceMap = JSON.parse(map.toString('utf8'));
    const [source, ...rest] = sourceMap.sourcesContent ?? [];
    if (typeof source !== 'string') {
      throw new Error(`${PACKAGE_NAME}@${version}: ${dir}${cssFile}.map has no sourcesContent`);
    }
    /** @type {Map<string, string>} */
    const mixins = new Map();
    rest.forEach((content, i) => {
      const name = MIXIN_SOURCE.exec(sourceMap.sources?.[i + 1] ?? '')?.[1];
      if (name && typeof content === 'string') mixins.set(name, normalize(content));
    });
    cssModules.set(module[1], { source: normalize(source), mixins });
  }

  if (cssModules.size === 0) {
    throw new Error(
      `${PACKAGE_NAME}@${version}: found no CSS Modules (dist/**/*.module.css.js with a source map); ` +
        'this package layout is not supported',
    );
  }

  const metadataFile = files.get('generated/components.json');
  if (!metadataFile) {
    throw new Error(`${PACKAGE_NAME}@${version}: generated/components.json is missing`);
  }
  /** @type {{ components?: Record<string, ComponentMetadata> }} */
  const metadata = JSON.parse(metadataFile.toString('utf8'));
  return { version, cssModules, components: metadata.components ?? {} };
}

/** @param {string} text */
const normalize = (text) => text.replace(/\r\n/g, '\n');

/**
 * Creates a client for the npm registry.
 *
 * @param {object} [options]
 * @param {typeof fetch} [options.fetch] Injected for tests; defaults to the global `fetch`.
 * @param {string} [options.registry] Registry base URL.
 */
export function createRegistry({ fetch = globalThis.fetch, registry = DEFAULT_REGISTRY } = {}) {
  const base = registry.replace(/\/+$/, '');

  /** @param {string} spec A version or dist-tag. */
  async function packument(spec) {
    const url = `${base}/${PACKAGE_NAME}/${encodeURIComponent(spec)}`;
    const response = await fetch(url, { headers: { accept: 'application/json' } });
    if (response.status === 404) {
      throw new Error(`${PACKAGE_NAME}@${spec} does not exist in ${base}`);
    }
    if (!response.ok)
      throw new Error(`GET ${url} failed: ${response.status} ${response.statusText}`);
    return /** @type {{ version: string, dist: { tarball: string, integrity?: string } }} */ (
      await response.json()
    );
  }

  return {
    /**
     * Resolves a version or dist-tag (`latest`) to a version.
     *
     * @param {string} spec
     */
    async resolveVersion(spec) {
      return (await packument(spec)).version;
    },

    /**
     * Downloads and reads one version of the package.
     *
     * @param {string} version
     * @returns {Promise<PackageSnapshot>}
     */
    async loadPackage(version) {
      const { dist } = await packument(version);
      const response = await fetch(dist.tarball);
      if (!response.ok) {
        throw new Error(`GET ${dist.tarball} failed: ${response.status} ${response.statusText}`);
      }
      const tarball = Buffer.from(await response.arrayBuffer());
      verifyIntegrity(tarball, dist.integrity, `${PACKAGE_NAME}@${version}`);
      /** @type {Map<string, Buffer>} */
      const files = new Map();
      for (const [path, content] of readTar(gunzipSync(tarball))) {
        // npm tarballs put everything below one top-level folder (usually `package/`).
        files.set(path.slice(path.indexOf('/') + 1), content);
      }
      return snapshotFromFiles(version, files);
    },
  };
}

/**
 * @param {Buffer} data
 * @param {string | undefined} integrity Subresource Integrity string from the registry.
 * @param {string} label
 */
function verifyIntegrity(data, integrity, label) {
  if (!integrity) return;
  const hashes = integrity.split(/\s+/).map((entry) => /^(sha\d+)-(.+)$/.exec(entry));
  const known = hashes.filter((m) => m && ['sha256', 'sha384', 'sha512'].includes(m[1]));
  if (known.length === 0) return;
  const ok = known.some((m) => m && createHash(m[1]).update(data).digest('base64') === m[2]);
  if (!ok) throw new Error(`${label}: tarball does not match its integrity hash`);
}
