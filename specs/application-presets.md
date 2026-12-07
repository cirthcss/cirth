# Application presets

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 7; maintainer decision of 2026-12-01 |
| Status | Draft, 2026-12-06 |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes: `./presets/plain`, `./presets/plain.css` (through the wildcard export) and `dist/presets/plain*.css` are removed; Material and Metro change values |
| Related / supersedes | Revises [material preset](material-preset.md) and [metro preset](metro-preset.md); the editorial versions belong to [editorial layer](editorial-layer.md) |

Material and Metro become application presets: they keep their identity
(Material's violet palette, 8px and 12px corners and distinct overlay
shadows; Metro's cobalt accent, square corners, no shadows and quick
motion) on top of the new density, depth and motion, through tokens only.
Plain is removed. If you load Plain, copy its declarations into your own
stylesheet.

## Scope and API review

Outcome: **Existing primitive** (presets) retuned; one **removal** with a
migration.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Keep Plain | The maintainer removed it (2026-12-01) | Rejected |
| Material and Metro unchanged | They would carry reading density over the application core | Rejected |
| Material and Metro retuned with the new tokens | Token-only, `check:dist`'s preset invariant holds | **Chosen** |

API cost: one export and two dist files removed; `check:package`,
`check:consumer` (it pins `./presets/plain` and `./presets/plain.css`),
the bundle manifest, `check:prefix`, `check:tokens` and the docs preset
picker updated.

## Contract

- **Material**: elevation levels with its distinct overlay shadows; motion
  tokens with a standard decelerating curve and no spring overshoot; its
  radii stay 8px and 12px, so nested radii follow; canvas given as a value.
- **Metro**: `--cirth-elevation-1` to `-4` and `--cirth-rim` set to
  `none`, `--cirth-button-background-image: none`,
  `--cirth-floating-backdrop-filter: none`,
  `--cirth-floating-background-mix: 100%` (opaque menus and popovers), a
  visible card edge, square corners, quick motion (`--cirth-ease-spring`
  set to its decelerating curve, `--cirth-control-lift: 0px`), canvas given
  as a value.
- Both keep application density; touch sizes as in the core.
- **Plain removed.** Its declarations (accent, canvas, display font role,
  radius, transition, and its `prefers-contrast: more` block) are listed
  in Upgrading so a consumer can paste them.
- A preset's canvas is a value, never derived from a surface level (the
  levels derive from the canvas).

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Presets may only override custom properties | `scripts/check-dist.js` | Source | Verified by reading |
| `check:consumer` pins `./presets/plain` and `./presets/plain.css` | `scripts/smoke-consumer.js` | Source | Verified by reading |
| Deriving the canvas from the raised level is circular and invalidates edges and surfaces | Variant C before its correction | Chromium 149 | Verified (Chromium only) |
| Material and Metro read correctly on the new core | Not built | None | Reported |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Plain removed | Maintainer, 2026-12-01 | Recorded without a rationale |
| Material and Metro retuned through tokens | Design | Keeps the preset invariant |
| A canvas is a value in every preset | Measurement | A derived canvas is circular |

## Acceptance

- [ ] Material and Metro on the visual target screen, light and dark, 1440 and 390px, captured and reviewed.
- [ ] Plain gone from exports, dist, manifest, checks and the docs picker; Upgrading lists its declarations.
- [ ] `check:dist`, `check:package`, `check:consumer`, `check:prefix`, `check:tokens` green.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Plain removed | Plain users | Paste Plain's declarations from Upgrading |
| Material and Metro values | Their users | Nothing; the editorial question is in spec 6 |
