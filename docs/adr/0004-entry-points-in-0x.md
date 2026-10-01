# Every Component at its final entry point in 0.x

Every Component lives under its final import path from its first release on (`ngx-primer/button`, `ngx-primer/form-control`, …), whatever its Status. In `0.x`, the Status (`experimental` or `stable`) is only documented, in the Component's Port Manifest and on its docs page. An `ngx-primer/experimental/…` path exists only from `1.0` on, for Components added after that release, until they become `stable`.

In `0.x`, SemVer already allows breaking changes in a minor release, so a separate path adds no protection there; it would only force every app to change its imports when a Component becomes `stable`. From `1.0` on, the major version promises stability for the stable entry points, and the `experimental/` path keeps that promise visible for new Components that may still change.

## Considered Options

- `ngx-primer/experimental/…` for every `experimental` Component from the start (the first version of `CONTRIBUTING.md`): every Component would change its import path on the way to `stable`, which means a breaking change for every app, for no gain in `0.x`.
- A Status only, without an `experimental/` path ever: after `1.0`, a new Component could not change its API without a major release, or the major version would no longer mean what it says.
