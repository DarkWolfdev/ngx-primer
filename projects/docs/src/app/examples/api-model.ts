/**
 * The public API of one library entry point, extracted from its code by
 * `scripts/docs/api.mjs` at build time. Shapes mirror the JSDoc types there.
 * Descriptions are paragraphs of JSDoc text (inline `code` is kept as backticks).
 */
export interface ApiEntryPoint {
  /** e.g. `ngx-primer/button`. */
  readonly importPath: string;
  readonly directives: readonly ApiDirective[];
  readonly types: readonly ApiType[];
  readonly other: readonly ApiOther[];
}

export interface ApiDirective {
  /** Class name, e.g. `PrButton`. */
  readonly name: string;
  readonly kind: 'component' | 'directive';
  readonly selector: string;
  readonly exportAs?: string;
  readonly description: readonly string[];
  readonly deprecated?: string;
  readonly inputs: readonly ApiInput[];
  readonly outputs: readonly ApiOutput[];
  readonly slots: readonly ApiSlot[];
}

export interface ApiInput {
  /** Binding name (the alias, if there is one). */
  readonly name: string;
  /** The type a binding accepts. */
  readonly type: string;
  /** Initial value as written in the source. Absent when `required`. */
  readonly default?: string;
  readonly required: boolean;
  /** Declared with `model()`: also bindable as `[(name)]`. */
  readonly twoWay: boolean;
  /** The input's transform function, e.g. `booleanAttribute`. */
  readonly transform?: string;
  readonly description: readonly string[];
  readonly deprecated?: string;
}

export interface ApiOutput {
  readonly name: string;
  /** Type of the emitted value. */
  readonly type: string;
  /** The `<name>Change` output of a `model()`. */
  readonly twoWay: boolean;
  readonly description: readonly string[];
  readonly deprecated?: string;
}

export interface ApiSlot {
  /** The `select` of the `<ng-content>`; empty for the default slot. */
  readonly selector: string;
  readonly description: readonly string[];
}

export interface ApiType {
  readonly name: string;
  readonly kind: 'type' | 'interface' | 'enum';
  readonly description: readonly string[];
  /** Source of the declaration. */
  readonly definition: string;
  readonly deprecated?: string;
}

export interface ApiOther {
  readonly name: string;
  readonly kind: 'function' | 'const' | 'class';
  readonly description: readonly string[];
  readonly signature: string;
  readonly deprecated?: string;
}
