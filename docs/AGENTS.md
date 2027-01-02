# Documentation agent instructions

The root [`AGENTS.md`](../AGENTS.md) is authoritative. Its safety, prose,
specification, release and verification policies apply here.

## Retrieve context selectively

1. Identify the documentation subsystem affected by the request.
2. Consult [`ai-context/file-map.md`](ai-context/file-map.md) when the entry
   point or related files are unclear.
3. Read only the relevant section of
   [`ai-context/architecture.md`](ai-context/architecture.md) when cross-file
   behavior or an architectural constraint matters.
4. Verify the map against the current source files before editing.
5. Expand searches only when the targeted sources do not answer the question.
6. Run the checks required by the root policy and the change's scope. The
   canonical check guidance is in `docs/src/pages/contributions.md`.

Prefer file, selector and symbol searches over broad repository scans.
`docs/dist/` and `docs/src/styles/generated/` are generated: never edit them,
and inspect them only when the task specifically concerns built output. Treat
`docs/versions/` as frozen history and screenshot directories as test
artifacts; do not search them by default. Initial exploration does not require
a docs build, browser suite, visual suite or dead-CSS audit.

## Maintain the context

Update the affected knowledge-base entries when a change moves a referenced
file or changes subsystem ownership, rendering or asset pipelines, important
dependencies, or documented architectural constraints. Ordinary content
edits, isolated CSS adjustments and bug fixes do not require context updates.

Change only the affected entries, remove obsolete references and verify every
new reference against current source. Do not regenerate unaffected sections.
These documents are navigation aids; current source remains authoritative.

## Native defaults and application recipes

Apply the root product direction to documentation and examples. Start with
native HTML and the shipped defaults; add an existing primitive only when
the composition needs it. A single button does not need an action layout.
Keep application patterns in recipes until their general need for core API
is demonstrated under the scope review in `specs/README.md`.

Preserve useful HTML-only authoring for frequent needs. Small utilities such
as `.truncate` and `.full-line` are valid API: a short equivalent CSS recipe
does not justify removing them. Explain when a utility applies without
requiring users to repeat routine CSS in every application.

Label application CSS and behavior explicitly in recipes, keeping their
copyable source complete. Preserve the demo boundary: site CSS must not
make a library specimen appear to support a feature absent from Cirth.
Document the current artifact separately from proposed removals; a draft
does not make an existing class disappear from the consumer reference.

## Automatic reviewer delegation

Follow the reviewer matrix in the root [`AGENTS.md`](../AGENTS.md#review-agents)
before proposing commits on non-trivial documentation changes:

- `docs/src/pages/**` and `docs/src/_data/**`: invoke `cirth-editorial-reviewer`
  (and `cirth-token-and-surface-reviewer` when touching `tokens.md`,
  `foundations.js` or `presets.md`).
- `docs/src/content/demos/**` and `docs/src/pages/recipes/**`: invoke
  `cirth-ux-reviewer`, `cirth-a11y-reviewer` and `cirth-editorial-reviewer`.
