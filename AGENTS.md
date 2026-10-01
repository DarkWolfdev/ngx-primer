# AGENTS.md

## Language

- Everything committed to the repo is English: code, comments, commit messages, docs, `CONTEXT.md`, ADRs, changesets, GitHub issues and PRs.
- Agent tickets under `.scratch/` are German.
- Domain terms from `CONTEXT.md` are written verbatim in English in every language: a German ticket says "Port Drift" and "Form Control".

## Where to look

- `CONTEXT.md`: the glossary. Name things in code, docs, and tickets with its terms; record a new or conflicting term there as soon as it is resolved.
- `CONTRIBUTING.md`: the project's coding standards (API, styling, accessibility, testing). Read before planning, implementing, or reviewing a Component.
- `.scratch/<feature>/spec.md`: scope of the feature or milestone being built.
- `docs/adr/`: foundational decisions. Read before changing how Components attach to elements, how styles are sourced, or how overlays work.

## Agent skills

### Issue tracker

Build specs and tickets live as local markdown under `.scratch/` (German, git-ignored); external intake runs through GitHub Issues on `DarkWolfdev/ngx-primer`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
