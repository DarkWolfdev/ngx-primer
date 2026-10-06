# Primer React as the reference; port styles instead of consuming them

Primer React (as of v38) is the most complete and most actively maintained Primer implementation, so we align names, variants, behavior, and visuals with it; where it conflicts with the guidelines on primer.style, the guidelines win. Its styles cannot be reused directly, though: they are CSS Modules that are not in the package's `exports` map and whose class names change between builds, and `@primer/css` is in keep-the-lights-on mode. So we **port** Primer React's CSS Modules into our Components' styles and depend directly only on the framework-agnostic packages: `@primer/primitives` (tokens and themes), `@primer/octicons` (icons), and `@primer/behaviors` (interaction logic).

## Consequences

- Every ported file names its source and version (`@primer/react@x.y.z`, path) in a header comment; GitHub's MIT notice lives in `THIRD_PARTY_LICENSES`.
- The port can go stale. A script reports the changes in Primer React since the version each Component was ported from; without that script this decision does not hold up.
- Styles use Primer variables only; hard-coded values are forbidden (enforced by Stylelint).

## Addendum: build-time packages

Status: accepted (milestone 1).

"Depend on" does not mean "runtime dependency of the package" for all three. `@primer/primitives` and `@primer/octicons` are devDependencies of the workspace, pinned to a major version: the build inlines the Primitives' CSS into the package's stylesheets and generates typed constants from the Octicons' data, so apps install neither, and the package is self-contained. Updating them means updating the devDependency and releasing ngx-primer. `@primer/behaviors` runs in the browser, so it becomes a dependency of the package once a Component uses it.
