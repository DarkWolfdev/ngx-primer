import {
  ApplicationRef,
  type ComponentRef,
  createComponent,
  EnvironmentInjector,
  inject,
  Injectable,
  type Type,
} from '@angular/core';

interface LoadedStyles {
  readonly loaders: Set<Type<unknown>>;
  readonly refs: ComponentRef<unknown>[];
}

const loadedByApp = new WeakMap<ApplicationRef, LoadedStyles>();

/**
 * Adds the styles of a Component's ported CSS to the document for Directives, which cannot
 * carry styles themselves (form elements such as `<input prTextInput>` take Directives, see
 * ADR 0002).
 *
 * A loader is an empty Component with `ViewEncapsulation.None` whose `styleUrl` is the ported
 * CSS and whose `selector` is unique (`pr-<name>-styles`; it is never rendered). The selector
 * matters: Angular derives the component ID from it, and the renderer registers styles once per
 * ID, so two loaders without a selector would share one set of styles (NG0912).
 * `load()` creates it once per application, detached from the DOM: Angular's renderer then
 * registers its styles in the document `<head>` exactly once, on the server as well as in the
 * browser (where hydration adopts the server's `<style>` instead of adding a second one). The
 * styles stay until the application is destroyed. Same pattern as Angular CDK's private
 * `_CdkPrivateStyleLoader`.
 *
 * Internal: used by ngx-primer's own Directives only.
 */
@Injectable({ providedIn: 'root' })
export class PrStyleLoader {
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);

  /** Adds the styles of `loader` (an empty Component) unless this application already has them. */
  load(loader: Type<unknown>): void {
    let loaded = loadedByApp.get(this.appRef);
    if (!loaded) {
      const created: LoadedStyles = { loaders: new Set(), refs: [] };
      loaded = created;
      loadedByApp.set(this.appRef, created);
      this.appRef.onDestroy(() => {
        created.refs.forEach((ref) => ref.destroy());
        loadedByApp.delete(this.appRef);
      });
    }
    if (loaded.loaders.has(loader)) return;
    loaded.loaders.add(loader);
    loaded.refs.push(createComponent(loader, { environmentInjector: this.environmentInjector }));
  }
}

/**
 * Adds the styles of `loader` to the document once per application. Call it in the constructor
 * (or a field initializer) of a Directive: it needs an injection context.
 *
 * @example
 * constructor() {
 *   loadStyles(PrTextInputWrapperStyles);
 * }
 */
export function loadStyles(loader: Type<unknown>): void {
  inject(PrStyleLoader).load(loader);
}
