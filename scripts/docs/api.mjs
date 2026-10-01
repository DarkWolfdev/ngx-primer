// @ts-check
// Extracts the public API of library entry points for the docs' API tables, with the
// TypeScript compiler: every Component and Directive an entry point exports, with its
// selector, inputs (`input()`, `input.required()`, `model()`), outputs (`output()`,
// `outputFromObservable()`, and the `<name>Change` output of `model()`), slots
// (`<ng-content>` in the template), types and defaults, plus the exported types and other
// exports. Descriptions come from JSDoc. Slots are described with `@slot` tags on the class:
//
//   /**
//    * Turns a native `<button>` into a Primer Button.
//    *
//    * @slot default - The Button's label.
//    * @slot [prLeadingVisual] - A visual before the label.
//    */
//
// Exports tagged `@ignore` are left out (the generated Octicon constants: the Octicon page
// lists them in its own overview).
//
// Reads only. Used by `registry.mjs`, which writes the result into the docs app.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import ts from 'typescript';

/**
 * @typedef {object} ApiInput
 * @property {string} name Binding name (the alias, if there is one).
 * @property {string} type The type a binding accepts.
 * @property {string} [default] Initial value as written in the source. Absent when required.
 * @property {boolean} required
 * @property {boolean} twoWay Declared with `model()`: also bindable as `[(name)]`.
 * @property {string} [transform] The input's transform function, as written.
 * @property {string[]} description Paragraphs.
 * @property {string} [deprecated] Text of the `@deprecated` tag.
 */

/**
 * @typedef {object} ApiOutput
 * @property {string} name
 * @property {string} type Type of the emitted value.
 * @property {boolean} twoWay The `<name>Change` output of a `model()`.
 * @property {string[]} description
 * @property {string} [deprecated]
 */

/**
 * @typedef {object} ApiSlot
 * @property {string} selector The `select` of the `<ng-content>`; empty for the default slot.
 * @property {string[]} description
 */

/**
 * @typedef {object} ApiDirective
 * @property {string} name Class name.
 * @property {'component' | 'directive'} kind
 * @property {string} selector
 * @property {string} [exportAs]
 * @property {string[]} description
 * @property {string} [deprecated]
 * @property {ApiInput[]} inputs
 * @property {ApiOutput[]} outputs
 * @property {ApiSlot[]} slots
 */

/**
 * @typedef {object} ApiType
 * @property {string} name
 * @property {'type' | 'interface' | 'enum'} kind
 * @property {string[]} description
 * @property {string} definition Source of the declaration, without `export`.
 * @property {string} [deprecated]
 */

/**
 * @typedef {object} ApiOther
 * @property {string} name
 * @property {'function' | 'const' | 'class'} kind
 * @property {string[]} description
 * @property {string} signature
 * @property {string} [deprecated]
 */

/**
 * @typedef {object} ApiEntryPoint
 * @property {string} importPath e.g. `ngx-primer/button`.
 * @property {ApiDirective[]} directives
 * @property {ApiType[]} types
 * @property {ApiOther[]} other
 */

const ANGULAR_CORE = /[\\/]@angular[\\/]core[\\/]/;
const SIGNAL_FUNCTIONS = new Set(['input', 'model', 'output', 'outputFromObservable']);
const TYPE_FORMAT =
  ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

/**
 * Extracts the API of library entry points.
 *
 * @param {object} options
 * @param {string} options.libraryDir Folder with one `<entry-point>/index.ts` per entry point.
 * @param {string} options.importPrefix Package name, e.g. `ngx-primer`.
 * @param {string[]} options.entryPoints Entry point names, e.g. `['button']`.
 * @returns {Record<string, ApiEntryPoint>}
 */
export function extractApi({ libraryDir, importPrefix, entryPoints }) {
  const root = resolve(libraryDir);
  const indexFiles = entryPoints.map((entry) => {
    const file = join(root, entry, 'index.ts');
    if (!existsSync(file)) throw new Error(`${entry}/index.ts does not exist in ${root}`);
    return file;
  });

  const program = ts.createProgram(indexFiles, {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.Preserve,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    experimentalDecorators: true,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    paths: {
      [importPrefix]: [join(root, 'index.ts')],
      [`${importPrefix}/*`]: [join(root, '*', 'index.ts')],
    },
  });
  const checker = program.getTypeChecker();

  /** @type {Record<string, ApiEntryPoint>} */
  const result = {};
  entryPoints.forEach((entry, i) => {
    const source = program.getSourceFile(indexFiles[i]);
    const moduleSymbol = source && checker.getSymbolAtLocation(source);
    if (!moduleSymbol) throw new Error(`${entry}/index.ts is not a module`);
    result[entry] = extractEntryPoint(checker, `${importPrefix}/${entry}`, moduleSymbol);
  });
  return result;
}

/**
 * @param {ts.TypeChecker} checker
 * @param {string} importPath
 * @param {ts.Symbol} moduleSymbol
 * @returns {ApiEntryPoint}
 */
function extractEntryPoint(checker, importPath, moduleSymbol) {
  /** @type {ApiEntryPoint} */
  const api = { importPath, directives: [], types: [], other: [] };
  for (const exported of checker.getExportsOfModule(moduleSymbol)) {
    const symbol =
      exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const name = exported.getName();
    for (const declaration of symbol.declarations ?? []) {
      if (ignored(declaration)) continue;
      const docs = documentation(checker, symbol, declaration);
      if (ts.isClassDeclaration(declaration)) {
        const decorator = angularDecorator(checker, declaration);
        if (decorator) {
          api.directives.push(extractDirective(checker, name, declaration, decorator, docs));
        } else {
          api.other.push({ name, kind: 'class', ...docs, signature: `class ${name}` });
        }
      } else if (ts.isTypeAliasDeclaration(declaration)) {
        api.types.push({ name, kind: 'type', ...docs, definition: definition(declaration) });
      } else if (ts.isInterfaceDeclaration(declaration)) {
        api.types.push({ name, kind: 'interface', ...docs, definition: definition(declaration) });
      } else if (ts.isEnumDeclaration(declaration)) {
        api.types.push({ name, kind: 'enum', ...docs, definition: definition(declaration) });
      } else if (ts.isFunctionDeclaration(declaration)) {
        const signature = checker.getSignatureFromDeclaration(declaration);
        if (!signature) continue;
        api.other.push({
          name,
          kind: 'function',
          ...docs,
          signature: `function ${name}${checker.signatureToString(signature, declaration, TYPE_FORMAT)}`,
        });
        // Overloads: document the first signature only.
        break;
      } else if (ts.isVariableDeclaration(declaration)) {
        const type = declaration.type
          ? declaration.type.getText()
          : checker.typeToString(checker.getTypeAtLocation(declaration), declaration, TYPE_FORMAT);
        api.other.push({ name, kind: 'const', ...docs, signature: `const ${name}: ${type}` });
      }
    }
  }
  const byName = (/** @type {{ name: string }} */ a, /** @type {{ name: string }} */ b) =>
    a.name.localeCompare(b.name);
  api.directives.sort(byName);
  api.types.sort(byName);
  api.other.sort(byName);
  return api;
}

/**
 * The `@Component(...)` or `@Directive(...)` decorator call of a class, if any.
 *
 * @param {ts.TypeChecker} checker
 * @param {ts.ClassDeclaration} node
 * @returns {{ kind: 'component' | 'directive', call: ts.CallExpression } | undefined}
 */
function angularDecorator(checker, node) {
  for (const decorator of ts.getDecorators(node) ?? []) {
    const call = decorator.expression;
    if (!ts.isCallExpression(call) || !ts.isIdentifier(call.expression)) continue;
    const name = call.expression.text;
    if ((name === 'Component' || name === 'Directive') && fromAngular(checker, call.expression)) {
      return { kind: name === 'Component' ? 'component' : 'directive', call };
    }
  }
  return undefined;
}

/**
 * @param {ts.TypeChecker} checker
 * @param {string} name
 * @param {ts.ClassDeclaration} node
 * @param {{ kind: 'component' | 'directive', call: ts.CallExpression }} decorator
 * @param {{ description: string[], deprecated?: string }} docs
 * @returns {ApiDirective}
 */
function extractDirective(checker, name, node, decorator, docs) {
  const meta = decorator.call.arguments[0];
  const options = meta && ts.isObjectLiteralExpression(meta) ? meta : undefined;
  const selector = stringProperty(checker, options, 'selector');
  if (!selector) throw new Error(`${name}: an exported ${decorator.kind} needs a selector`);

  /** @type {ApiInput[]} */
  const inputs = [];
  /** @type {ApiOutput[]} */
  const outputs = [];
  const classSymbol = node.name && checker.getSymbolAtLocation(node.name);
  if (!classSymbol) throw new Error(`${name}: class has no symbol`);
  for (const property of checker.getPropertiesOfType(
    checker.getDeclaredTypeOfSymbol(classSymbol),
  )) {
    const declaration = property.valueDeclaration;
    if (!declaration || !ts.isPropertyDeclaration(declaration)) continue;
    rejectDecoratorApi(name, declaration);
    const member = signalMember(checker, property, declaration);
    if (member?.input) inputs.push(member.input);
    if (member?.output) outputs.push(member.output);
  }

  /** @type {ApiDirective} */
  const directive = {
    name,
    kind: decorator.kind,
    selector,
    description: docs.description,
    inputs,
    outputs,
    slots: extractSlots(checker, name, node, options),
  };
  const exportAs = stringProperty(checker, options, 'exportAs');
  if (exportAs) directive.exportAs = exportAs;
  if (docs.deprecated !== undefined) directive.deprecated = docs.deprecated;
  return directive;
}

/**
 * @param {string} owner
 * @param {ts.PropertyDeclaration} node
 */
function rejectDecoratorApi(owner, node) {
  for (const decorator of ts.getDecorators(node) ?? []) {
    const call = decorator.expression;
    const callee = ts.isCallExpression(call) ? call.expression.getText() : call.getText();
    if (callee === 'Input' || callee === 'Output') {
      throw new Error(
        `${owner}.${node.name.getText()}: use input()/output() instead of @${callee}(); the docs only read signal APIs`,
      );
    }
  }
}

/**
 * Reads an `input()`, `input.required()`, `model()`, `model.required()`, `output()`, or
 * `outputFromObservable()` property.
 *
 * @param {ts.TypeChecker} checker
 * @param {ts.Symbol} property
 * @param {ts.PropertyDeclaration} node
 * @returns {{ input?: ApiInput, output?: ApiOutput } | undefined}
 */
function signalMember(checker, property, node) {
  const call = node.initializer;
  if (!call || !ts.isCallExpression(call)) return undefined;
  let callee = call.expression;
  let required = false;
  if (ts.isPropertyAccessExpression(callee) && callee.name.text === 'required') {
    required = true;
    callee = callee.expression;
  }
  if (!ts.isIdentifier(callee) || !SIGNAL_FUNCTIONS.has(callee.text)) return undefined;
  if (!fromAngular(checker, callee)) return undefined;
  const fn = callee.text;

  const { description, deprecated } = documentation(checker, property, node);
  const signalType = checker.getTypeOfSymbolAtLocation(property, node);
  const typeArgs = checker.getTypeArguments(/** @type {ts.TypeReference} */ (signalType));
  const valueType = typeArgs[0];
  const explicit = call.typeArguments;
  const show = (/** @type {ts.Type | undefined} */ type) =>
    type ? checker.typeToString(type, node, TYPE_FORMAT) : 'unknown';
  const withDeprecated = (/** @type {any} */ entry) => {
    if (deprecated !== undefined) entry.deprecated = deprecated;
    return entry;
  };

  if (fn === 'output' || fn === 'outputFromObservable') {
    const options =
      fn === 'output' ? objectArgument(call.arguments[0]) : objectArgument(call.arguments[1]);
    const name = stringProperty(checker, options, 'alias') ?? property.getName();
    const type = explicit?.[0] ? explicit[0].getText() : show(valueType);
    return { output: withDeprecated({ name, type, twoWay: false, description }) };
  }

  // input() / model(): the options object follows the initial value, except for `.required`.
  const optionsArg = required ? call.arguments[0] : call.arguments[1];
  const options = objectArgument(optionsArg);
  const name = stringProperty(checker, options, 'alias') ?? property.getName();
  const transformNode = options && propertyInitializer(options, 'transform');
  const hasInitialValue = !required && call.arguments.length > 0;

  let type;
  const writeType = typeArgs[1];
  if (
    transformNode &&
    writeType &&
    !(writeType.flags & (ts.TypeFlags.Unknown | ts.TypeFlags.Any))
  ) {
    type = explicit?.[1] ? explicit[1].getText() : show(writeType);
  } else if (explicit?.[0]) {
    type = explicit[0].getText();
    if (!required && !hasInitialValue && !/\bundefined\b/.test(type)) type += ' | undefined';
  } else {
    type = show(valueType);
  }

  /** @type {ApiInput} */
  const input = { name, type, required, twoWay: fn === 'model', description };
  if (!required) {
    input.default = hasInitialValue ? call.arguments[0].getText() : 'undefined';
  }
  if (transformNode) input.transform = transformNode.getText();
  // Keep a stable key order for readable generated data.
  const ordered = /** @type {ApiInput} */ ({
    name: input.name,
    type: input.type,
    ...(input.default !== undefined && { default: input.default }),
    required: input.required,
    twoWay: input.twoWay,
    ...(input.transform !== undefined && { transform: input.transform }),
    description: input.description,
  });
  withDeprecated(ordered);

  if (fn === 'model') {
    const change = withDeprecated({ name: `${name}Change`, type, twoWay: true, description });
    return { input: ordered, output: change };
  }
  return { input: ordered };
}

/**
 * The `<ng-content>` slots of a Component's template, described by the class's `@slot` tags.
 *
 * @param {ts.TypeChecker} checker
 * @param {string} name
 * @param {ts.ClassDeclaration} node
 * @param {ts.ObjectLiteralExpression | undefined} options
 * @returns {ApiSlot[]}
 */
function extractSlots(checker, name, node, options) {
  const template = templateText(checker, node, options);
  /** @type {string[]} */
  const selectors = [];
  if (template !== undefined) {
    const withoutComments = template.replace(/<!--[\s\S]*?-->/g, '');
    for (const match of withoutComments.matchAll(/<ng-content\b([^>]*?)\/?>/g)) {
      const select = /\bselect\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(match[1]);
      const selector = select ? (select[1] ?? select[2]).trim() : '';
      if (!selectors.includes(selector)) selectors.push(selector);
    }
  }

  /** @type {Map<string, string[]>} */
  const documented = new Map();
  for (const tag of ts.getJSDocTags(node)) {
    if (tag.tagName.text !== 'slot') continue;
    const text = ts.getTextOfJSDocComment(tag.comment) ?? '';
    const separator = text.indexOf(' - ');
    const rawSelector = (separator === -1 ? text : text.slice(0, separator)).trim();
    const selector = rawSelector === 'default' ? '' : rawSelector;
    const description = separator === -1 ? '' : text.slice(separator + 3);
    if (!selectors.includes(selector)) {
      const where = selector === '' ? '<ng-content>' : `<ng-content select="${selector}">`;
      throw new Error(`${name}: @slot "${rawSelector}" has no ${where} in the template`);
    }
    documented.set(selector, paragraphs(description));
  }

  return selectors.map((selector) => ({ selector, description: documented.get(selector) ?? [] }));
}

/**
 * The template of a Component: an inline string, a constant holding one, or a `templateUrl`.
 *
 * @param {ts.TypeChecker} checker
 * @param {ts.ClassDeclaration} node
 * @param {ts.ObjectLiteralExpression | undefined} options
 * @returns {string | undefined}
 */
function templateText(checker, node, options) {
  const inline = stringProperty(checker, options, 'template');
  if (inline !== undefined) return inline;
  const url = stringProperty(checker, options, 'templateUrl');
  if (url === undefined) return undefined;
  return readFileSync(join(dirname(node.getSourceFile().fileName), url), 'utf8');
}

/**
 * A property of an object literal whose value is a string: a literal, or a constant
 * initialized with one.
 *
 * @param {ts.TypeChecker} checker
 * @param {ts.ObjectLiteralExpression | undefined} object
 * @param {string} key
 * @returns {string | undefined}
 */
function stringProperty(checker, object, key) {
  const value = object && propertyInitializer(object, key);
  return value && stringValue(checker, value);
}

/**
 * @param {ts.TypeChecker} checker
 * @param {ts.Expression} node
 * @returns {string | undefined}
 */
function stringValue(checker, node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isIdentifier(node)) {
    const declaration = checker.getSymbolAtLocation(node)?.valueDeclaration;
    if (declaration && ts.isVariableDeclaration(declaration) && declaration.initializer) {
      return stringValue(checker, declaration.initializer);
    }
  }
  return undefined;
}

/**
 * @param {ts.ObjectLiteralExpression} object
 * @param {string} key
 */
function propertyInitializer(object, key) {
  for (const property of object.properties) {
    if (ts.isPropertyAssignment(property) && property.name.getText() === key) {
      return property.initializer;
    }
  }
  return undefined;
}

/** @param {ts.Expression | undefined} node */
const objectArgument = (node) => (node && ts.isObjectLiteralExpression(node) ? node : undefined);

/**
 * Whether an identifier refers to an export of `@angular/core` (or one of its entry points).
 *
 * @param {ts.TypeChecker} checker
 * @param {ts.Identifier} identifier
 */
function fromAngular(checker, identifier) {
  let symbol = checker.getSymbolAtLocation(identifier);
  if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
  return (symbol?.declarations ?? []).some((d) => ANGULAR_CORE.test(d.getSourceFile().fileName));
}

/**
 * JSDoc description (as paragraphs) and `@deprecated` text of a declaration.
 *
 * @param {ts.TypeChecker} checker
 * @param {ts.Symbol} symbol
 * @param {ts.Node} node
 * @returns {{ description: string[], deprecated?: string }}
 */
function documentation(checker, symbol, node) {
  const description = paragraphs(ts.displayPartsToString(symbol.getDocumentationComment(checker)));
  const tag = ts.getJSDocDeprecatedTag(node);
  if (!tag) return { description };
  return { description, deprecated: ts.getTextOfJSDocComment(tag.comment)?.trim() ?? '' };
}

/**
 * Whether a declaration (or, for a variable, its statement) carries an `@ignore` JSDoc tag.
 *
 * @param {ts.Node} node
 */
function ignored(node) {
  const owner =
    ts.isVariableDeclaration(node) && ts.isVariableDeclarationList(node.parent)
      ? node.parent.parent
      : node;
  return ts.getJSDocTags(owner).some((tag) => tag.tagName.text === 'ignore');
}

/**
 * Splits JSDoc text into paragraphs and joins the lines within each.
 *
 * @param {string} text
 */
function paragraphs(text) {
  return text
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.replace(/\s*\r?\n\s*/g, ' ').trim())
    .filter((paragraph) => paragraph.length > 0);
}

/**
 * Source of a type declaration without its `export`/`declare` modifiers.
 *
 * @param {ts.TypeAliasDeclaration | ts.InterfaceDeclaration | ts.EnumDeclaration} node
 */
function definition(node) {
  return node
    .getText()
    .replace(/^(?:export\s+|declare\s+)+/, '')
    .replace(/\r\n/g, '\n');
}
