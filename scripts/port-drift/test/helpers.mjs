// @ts-check
// Test helpers: fixture packages that mimic published `@primer/react` versions, served
// by a fake npm registry through an injected `fetch`. No network access.
//
// A fixture package lives in `fixtures/packages/<version>/`:
// - `src/<dir>/<Name>.module.css`: the CSS Module sources
// - `mixins/<name>.css`: postcss mixins (added to the source map of modules that `@mixin` them)
// - `components.json`: the Component metadata file
//
// `buildTarball` lays them out like the real package: `dist/<dir>/<Name>.module.css.js`
// importing `./<Name>-<hash>.css`, whose `.css.map` carries the sources in `sourcesContent`.

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

export const FIXTURES = fileURLToPath(new URL('./fixtures/', import.meta.url));
export const WORKSPACE = join(FIXTURES, 'workspace');
export const REGISTRY = 'https://registry.test';

/**
 * Writes a ustar archive.
 *
 * @param {Map<string, string | Buffer>} files
 */
export function writeTar(files) {
  /** @type {Buffer[]} */
  const blocks = [];
  for (const [name, content] of files) {
    const body = Buffer.from(content);
    if (Buffer.byteLength(name) > 100) throw new Error(`Fixture path too long for ustar: ${name}`);
    const header = Buffer.alloc(512);
    header.write(name, 0, 100, 'utf8');
    header.write('0000644\0', 100);
    header.write('0000000\0', 108);
    header.write('0000000\0', 116);
    header.write(`${body.length.toString(8).padStart(11, '0')}\0`, 124);
    header.write('00000000000\0', 136);
    header.write('        ', 148);
    header.write('0', 156);
    header.write('ustar\0', 257);
    header.write('00', 263);
    const checksum = header.reduce((sum, byte) => sum + byte, 0);
    header.write(`${checksum.toString(8).padStart(6, '0')}\0 `, 148);
    blocks.push(header, body, Buffer.alloc((512 - (body.length % 512)) % 512));
  }
  blocks.push(Buffer.alloc(1024));
  return Buffer.concat(blocks);
}

/**
 * Builds the npm tarball (`.tgz`) of a fixture package version.
 *
 * @param {string} version
 */
export function buildTarball(version) {
  const dir = join(FIXTURES, 'packages', version);
  const src = join(dir, 'src');
  /** @type {Map<string, string>} */
  const files = new Map();
  files.set('package/package.json', JSON.stringify({ name: '@primer/react', version }));

  const modules = readdirSync(src, { recursive: true, encoding: 'utf8' })
    .map((path) => path.split(sep).join('/'))
    .filter((path) => path.endsWith('.module.css'));
  for (const path of modules) {
    const source = readFileSync(join(src, path), 'utf8');
    const folder = path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) : '';
    const name = path.slice(folder.length, -'.module.css'.length);
    const hash = createHash('sha1').update(source).digest('hex').slice(0, 8);
    const mixins = [...source.matchAll(/@mixin\s+(\w+)/g)]
      .map((match) => match[1])
      .filter((mixin) => existsSync(join(dir, 'mixins', `${mixin}.css`)));
    const map = {
      version: 3,
      sources: [
        `../src/${path}.js`,
        ...mixins.map((mixin) => `../../postcss-preset-primer/src/mixins/${mixin}.css`),
      ],
      sourcesContent: [
        source,
        ...mixins.map((mixin) => readFileSync(join(dir, 'mixins', `${mixin}.css`), 'utf8')),
      ],
      mappings: '',
    };
    const out = `package/dist/${folder}${name}`;
    files.set(`${out}.module.css.js`, `import "./${name}-${hash}.css";\nexport default {};\n`);
    files.set(`${out}-${hash}.css`, '/* compiled */');
    files.set(`${out}-${hash}.css.map`, JSON.stringify(map));
  }
  files.set(
    'package/generated/components.json',
    readFileSync(join(dir, 'components.json'), 'utf8'),
  );
  return gzipSync(writeTar(files));
}

/**
 * A fake npm registry for the fixture packages, as an injectable `fetch`.
 *
 * @param {object} [options]
 * @param {string} [options.latest] Version the `latest` dist-tag points to.
 * @param {(version: string, tarball: Buffer) => Buffer} [options.tamper] Changes a served tarball.
 */
export function fakeRegistry({ latest = '1.1.0', tamper } = {}) {
  const versions = readdirSync(join(FIXTURES, 'packages'));
  /** @type {string[]} */
  const requests = [];

  /** @type {typeof globalThis.fetch} */
  const fetch = async (input) => {
    const url = String(input);
    requests.push(url);
    const tarball = /^https:\/\/registry\.test\/@primer\/react\/-\/react-(.+)\.tgz$/.exec(url);
    if (tarball && versions.includes(tarball[1])) {
      const data = buildTarball(tarball[1]);
      return new Response(new Uint8Array(tamper ? tamper(tarball[1], data) : data));
    }
    const doc = /^https:\/\/registry\.test\/@primer\/react\/([^/]+)$/.exec(url);
    if (doc) {
      const spec = decodeURIComponent(doc[1]);
      const version = spec === 'latest' ? latest : spec;
      if (!versions.includes(version))
        return new Response('{"error":"Not found"}', { status: 404 });
      const integrity = `sha512-${createHash('sha512').update(buildTarball(version)).digest('base64')}`;
      return Response.json({
        name: '@primer/react',
        version,
        dist: { tarball: `${REGISTRY}/@primer/react/-/react-${version}.tgz`, integrity },
      });
    }
    throw new Error(`Unexpected request in test: ${url}`);
  };
  return { fetch, requests };
}

/**
 * Runs the Port Drift CLI against a workspace with the fake registry.
 *
 * @param {string[]} argv
 * @param {object} [options]
 * @param {string} [options.root]
 * @param {ReturnType<typeof fakeRegistry>} [options.registry]
 */
export async function runCli(argv, { root = WORKSPACE, registry = fakeRegistry() } = {}) {
  const { main } = await import('../cli.mjs');
  let stdout = '';
  let stderr = '';
  const code = await main({
    argv: [...argv, '--registry', REGISTRY],
    root,
    fetch: registry.fetch,
    stdout: (text) => (stdout += text),
    stderr: (text) => (stderr += text),
  });
  return { code, stdout, stderr, requests: registry.requests };
}

/**
 * Content hashes of every file below a folder, to prove nothing was rewritten.
 *
 * @param {string} dir
 */
export function hashTree(dir) {
  return Object.fromEntries(
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const path = join(entry.parentPath, entry.name);
        const hash = createHash('sha1').update(readFileSync(path)).digest('hex');
        return [relative(dir, path), hash];
      })
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}
