# Token namespace cleanup, preset hook promotion, motion unification and small font step

**Status:** Branch implementation (`docs/recipes-page`, unreleased; 💥 breaking change)
**Date:** 2026-12-26
**Scope:** Public custom property surface in `src/theme/`, `src/forms/`, `src/components/`, `src/presets/`, DTCG export (`dist/tokens/*.tokens.json`), and documentation (`docs/src/pages/tokens.md`, `docs/src/pages/upgrading.md`).

## Problem

1. **Ten dead custom properties on `:root` / `scheme-roots`:** `--cirth-typography-spacing-vertical`, `--cirth-secondary-border`, `--cirth-secondary-border-active`, `--cirth-secondary-on-surface`, `--cirth-error-active` (orphaned after `.outline` removal), `--cirth-success-active`, `--cirth-warning-active`, `--cirth-elevation-2`, `--cirth-z-index-modal-backdrop` and `--cirth-z-index-sticky` have zero consumers in `src/`. Consumers who override `--cirth-secondary-border` expect `.secondary` buttons to change, while buttons actually read `--cirth-button-secondary-border-color`.
2. **Competing motion vocabularies:** `src/theme/_foundations.scss` emits six unused generic motion primitives (`--cirth-duration-fast`, `--cirth-duration-slow`, `--cirth-duration-slower`, `--cirth-ease-linear`, `--cirth-ease-in`, `--cirth-ease-in-out`) alongside the active semantic motion scale in `src/theme/_styles.scss` (`--cirth-motion-*`, `--cirth-ease-enter/exit/state/spring`).
3. **Twenty-five undeclared preset hooks:** `src/presets/material.scss` and `src/presets/metro.scss` set 25 custom properties that are not declared on `:root` or `scheme-roots` in `src/theme/`. They are omitted from the DTCG export (`dist/tokens/*.tokens.json`) and leak across preset switches when a preset is unloaded or scoped inside a preview container. Several micro-hooks on `switch`, `range` and `segmented` duplicate broader tokens or can derive directly from `--cirth-border-radius`, `--cirth-checkbox-border-radius`, `--cirth-button-border-radius` and `--cirth-button-box-shadow`.
4. **Internal icon sizing slots exposed as custom properties:** `--cirth-icon-height`, `--cirth-icon-position` and `--cirth-icon-width` are local calculation helpers in `src/forms/_basics.scss` and `src/forms/_input-date.scss` rather than public customization tokens.
5. **Empty layout partial:** `src/layout/_section.scss` emits zero CSS bytes (`<section>` spacing lives in `src/content/_flow.scss`).
6. **Non-monotonic small font step:** `--cirth-font-size-sm` equals `--cirth-font-size-md` (`14px` at the default base), leaving no distinct step between `xs` (`12px`) and `md` (`14px`).

## Evidence ledger

| Claim | Status | Artifact / Check |
| --- | --- | --- |
| The 9 listed tokens have zero `var()` readers in `src/` | Verified | Static scan of `src/**/*.scss` at commit `34c76abb9` |
| 6 of 9 motion primitives in `_foundations.scss` have zero readers in `src/` | Verified | Static scan of `src/**/*.scss` at commit `34c76abb9` |
| 25 custom properties set in `src/presets/material.scss` and `src/presets/metro.scss` are absent from `src/theme/` | Verified | Static scan of `src/presets/*.scss` vs `src/theme/*.scss` at commit `34c76abb9` |
| Preset switching leaks undeclared hooks into scoped previews (`tests/docs-boundary.spec.js`) | Verified | `npx playwright test tests/docs-boundary.spec.js` at commit `34c76abb9` |
| `--cirth-font-size-sm` computes to `14px`, identical to `--cirth-font-size-md` | Verified | `src/theme/_base.scss` (`metrics.text(14px)`) and `tests/base-size.spec.js` |
| `src/layout/_section.scss` emits zero rules | Verified | `src/layout/_section.scss` contains only a comment and `@use "../config" as *;` |

## Contract

### 1. Dead token removal

Remove the following ten unused custom properties from `src/theme/`, `src/presets/`, and `src/utilities/_print.scss`:

- `--cirth-typography-spacing-vertical` (use `--cirth-flow-element` or `--cirth-spacing`)
- `--cirth-secondary-border` (use `--cirth-button-secondary-border-color`)
- `--cirth-secondary-border-active` (use `--cirth-button-secondary-border-color`)
- `--cirth-secondary-on-surface` (use `--cirth-button-secondary-color`)
- `--cirth-error-active` (use `--cirth-error-text`)
- `--cirth-success-active` (use `--cirth-success-text`)
- `--cirth-warning-active` (use `--cirth-warning-text`)
- `--cirth-elevation-2` (use `--cirth-elevation-1` or `--cirth-elevation-3`)
- `--cirth-z-index-modal-backdrop` (modal dialogs use the browser top layer via `showModal()`)
- `--cirth-z-index-sticky` (set `z-index` directly on sticky elements)

### 2. Motion scale unification

Remove the six unused motion primitives from `src/theme/_foundations.scss`:

- `--cirth-duration-fast` (use `--cirth-motion-press` or `--cirth-motion-state`)
- `--cirth-duration-slow` (use `--cirth-motion-large-in` or `--cirth-motion-glide`)
- `--cirth-duration-slower` (use `--cirth-motion-travel`)
- `--cirth-ease-linear` (use CSS keyword `linear`)
- `--cirth-ease-in` (use `--cirth-ease-exit`)
- `--cirth-ease-in-out` (use `--cirth-ease-state`)

Retain `--cirth-duration-instant` (`0ms`), `--cirth-duration-normal` (`200ms`) and `--cirth-ease-out`, which remain active in `src/utilities/_reduce-motion.scss` and presets.

### 3. Preset hook promotion and consolidation

Every custom property set by a shipped preset (`src/presets/material.scss`, `src/presets/metro.scss`) must be declared on `:root` or `scheme-roots` in `src/theme/` so it appears in the DTCG export (`dist/tokens/*.tokens.json`), is verified by `npm run check:tokens`, and resets cleanly when switching presets.

#### Consolidated and removed micro-hooks (7 removed)

| Removed micro-hook | Replacement / derivation |
| --- | --- |
| `--cirth-switch-border-radius` | Derived automatically from `--cirth-checkbox-border-radius`: `min(calc(var(--cirth-checkbox-border-radius) * 9999), var(--cirth-radius-pill))` (pill when rounded, `0px` when square) |
| `--cirth-switch-thumb-border-radius` | Derived with the same formula as the switch track |
| `--cirth-range-thumb-border-radius` | Derived automatically from `--cirth-border-radius`: `min(calc(var(--cirth-border-radius) * 9999), var(--cirth-radius-pill))` (circle when rounded, `0px` when square) |
| `--cirth-segmented-border-radius` | Consolidated into `--cirth-button-border-radius` |
| `--cirth-segmented-selected-box-shadow` | Consolidated into `--cirth-button-box-shadow` |
| `--cirth-segmented-divider-color` | Replaced by `--cirth-segmented-divider-width` (`0px` in Default, `var(--cirth-border-width)` in divided themes; uses `--cirth-segmented-border-color`) |
| `--cirth-segmented-selected-inset` | Derived as `max(0px, var(--cirth-border-width) - var(--cirth-segmented-divider-width))` (`1px` floating inset when divider width is `0px`; `0px` flush selection when dividers are enabled) |

#### Promoted general theme hooks (19 declared on `:root` / `scheme-roots`)

Declared on `:root` (`src/theme/_styles.scss`):

- `--cirth-button-border-radius: var(--cirth-border-radius)`
- `--cirth-badge-border-radius: var(--cirth-radius-pill)`
- `--cirth-popover-border-radius: var(--cirth-card-border-radius)`
- `--cirth-modal-border-radius: var(--cirth-card-border-radius)`
- `--cirth-modal-padding: var(--cirth-space-4)`
- `--cirth-choice-border-width: var(--cirth-form-element-border-width)`
- `--cirth-switch-border-width: 0.1875rem`
- `--cirth-nav-current-border-radius: var(--cirth-border-radius)`
- `--cirth-nav-rail-width: var(--cirth-border-width)`
- `--cirth-range-thumb-width: 1.25rem`
- `--cirth-segmented-divider-width: 0px`

Declared on `scheme-roots` (`src/theme/_schemes.scss`):

- `--cirth-modal-sectioning-background-color: light-dark(oklch(from var(--cirth-canvas) calc(l + (1 - l) * 0.5) calc(c * 0.5) h), oklch(from var(--cirth-modal-background-color) calc(l - 0.028) c h))`
- `--cirth-switch-border-color: var(--cirth-switch-background-color)`
- `--cirth-switch-unchecked-color: var(--cirth-switch-color)`
- `--cirth-segmented-background-color: var(--cirth-surface-recessed)`
- `--cirth-segmented-border-color: var(--cirth-muted-border-color)`
- `--cirth-segmented-selected-background-color: light-dark(var(--cirth-surface-raised), oklch(from var(--cirth-surface-raised) calc(l + 0.07) c h))`
- `--cirth-segmented-selected-color: var(--cirth-ink-strong)`
- `--cirth-segmented-selected-border-color: var(--cirth-form-element-border-color)`

### 4. Internal icon calculation helpers and empty partial

- Convert `--cirth-icon-height` (`src/forms/_basics.scss`), `--cirth-icon-position` and `--cirth-icon-width` (`src/forms/_input-date.scss`) into local Sass variables.
- Retain `--cirth-letter-spacing` as an explicitly documented per-heading override slot.
- Remove the empty file `src/layout/_section.scss` and its `@use` line from `src/_modules.scss`.

### 5. Small font step recalibration

- Change `--cirth-font-size-sm` in `src/theme/_base.scss` from `metrics.text(14px, $reference)` to `metrics.text(13px, $reference)`.
- At the default base (`14px`), the scale is strictly increasing: `xs` (`12px`) < `sm` (`13px`) < `md` (`14px`) < `lg` (`18px`).

## Scope and API review

- **General need:** Removes 19 dead, redundant or internal custom properties (`10` dead root/scheme tokens, `6` unused motion primitives, `3` internal icon slots) and consolidates `7` hyper-granular preset micro-hooks into `1` dimension token (`--cirth-segmented-divider-width`) plus existing general tokens. Promotes the remaining `18` general preset hooks into the official root/DTCG surface (`19` declared hooks total) so every preset token is typed, tested and resettable.
- **Compatibility:** Breaking for consumers reading any of the removed 0.17.x tokens or relying on `--cirth-font-size-sm` equal to `14px`. Migration mappings are published in `docs/src/pages/upgrading.md`.
- **Selector, token, testing and docs cost:** Net reduction in CSS output and root noise; DTCG export and `docs/src/pages/tokens.md` maintain strict 1:1 parity with `dist/cirth.css`.

## Acceptance criteria

1. None of the 10 dead tokens, 6 unused motion primitives, 3 internal icon slots, or 7 removed micro-hooks appear in any compiled stylesheet (`dist/cirth*.css`, `dist/presets/*.css`) or DTCG export.
2. Every custom property declared in `dist/presets/material.css` and `dist/presets/metro.css` is also declared on `:root` or `scheme-roots` in `dist/cirth.css` and exported in `dist/tokens/light.tokens.json` and `dist/tokens/dark.tokens.json`.
3. `npm run check:tokens` passes across Chromium, Firefox and WebKit with 1:1 light/dark parity.
4. `--cirth-font-size-sm` computes to `13px` at default base (`--cirth-base-size: 0.875rem`), strictly between `--cirth-font-size-xs` (`12px`) and `--cirth-font-size-md` (`14px`).
5. `tests/presets.spec.js`, `tests/docs-boundary.spec.js`, `tests/surface-derivation.spec.js`, `tests/nested-radii.spec.js`, `tests/base-size.spec.js` and `tests/remediation-c.spec.js` pass on all three engines.
