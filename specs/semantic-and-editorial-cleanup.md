# Semantic selector cleanup, editorial boundary and compact color input

**Status:** Branch implementation (`docs/recipes-page`, unreleased; 💥 breaking change)
**Date:** 2026-12-26
**Scope:** `src/_config.scss`, `src/components/_accordion.scss`, `src/components/_group.scss`, `src/components/_loading.scss`, `src/content/_button.scss`, `src/content/_typography.scss`, `src/forms/_basics.scss`, `src/forms/_input-color.scss`, `src/layout/_document.scss`, `src/theme/_styles.scss`, `src/theme/_schemes.scss`, `src/cirth.editorial.scss`, `scripts/check-dist.js`, and documentation (`docs/src/pages/upgrading.md`, `accordion.md`, `group.md`, `loading.md`, `input-color.md`, `container.md`, `tokens.md`).

## Problem

1. **`summary[role="button"]` couples visual appearance to an improper ARIA role:** Assigning `role="button"` to `<summary>` violates ARIA-in-HTML guidance and can obscure the native disclosure expanded/collapsed state in assistive technology. In addition, the chevron background override in `src/theme/_styles.scss` (`(0,2,3)`) outweighed the `forced-colors: active` rule in `src/components/_accordion.scss` (`(0,0,3)`), hiding the chevron in forced-colours mode.
2. **Overly broad ARIA presentation hooks:**
   - `[role="search"]` was styled as a joined `.group` row in class-enabled builds whenever it did not hold a `> form` child, collapsing `<form role="search">` blocks with visible labels or stacked fields.
   - `[aria-busy="true"]::before` matched every non-form element, injecting an inline-block spinner into structural containers such as `<table>`, `<tbody>`, `<ul>` and `<section><p>...</p></section>` and breaking table or list layout.
3. **Editorial residues in the application core:**
   - `ul li { list-style: square; }` forced square bullets across every unordered list in the core, including lists inside application menus and cards.
   - `text-rendering: optimizeLegibility` on `html` ran kerning/ligature shaping on every cell of large application tables.
   - `--cirth-blockquote-border-color` and `--cirth-blockquote-footer-color` were single-use aliases of `--cirth-muted-border-color` and `--cirth-muted-color`.
   - Evaluation of `--cirth-font-family-serif`, `--cirth-display-font-size` and `--cirth-display-font-weight`: amended by [token-surface-and-legacy-hooks-cleanup.md](token-surface-and-legacy-hooks-cleanup.md) (2026-12-31). Core and `.editorial` rules do not read any of the three; `material` and `metro` only override `--cirth-display-font-size` and `--cirth-display-font-weight` for consumer display headings (used on the docs home hero), whereas `--cirth-font-family-serif` has zero readers or preset overrides and is removed in Lotto C.2.
4. **Full-width color input and native list controls:** `input[type="color"]` inherited `width: 100%`, stretching a colour swatch to `640px` across forms. `select[multiple]` lacked option padding and strong selected-state cues, and `optgroup` inside `select::picker(select)` did not reset option font size and weight.
5. **`.container-fluid` documentation clarity:** With `--cirth-container-max-width: 100%` in the application core, `.container` and `.container-fluid` share the same full-width track outside `.editorial`; `docs/src/pages/layout/container.md` still described `.container` as capped by default.

## Evidence ledger

| Claim | Status | Artifact / Check |
| --- | --- | --- |
| `summary[role="button"]` overrides chevron `forced-colors` rule due to higher specificity in `_styles.scss` | Verified | `src/components/_accordion.scss` vs `src/theme/_styles.scss` at commit `34c76abb9` |
| `[role="search"]` joins direct children in `cirth.css` without `.group` | Verified | `src/components/_group.scss` (`$group-container`) |
| `[aria-busy="true"]::before` injects a pseudo-element into `<section><p>`, `<table>` and `<ul>` | Verified | `src/components/_loading.scss` (`[aria-busy="true"]:not(input, select, textarea, html, form)`) |
| `ul li { list-style: square; }` and `text-rendering: optimizeLegibility` apply globally in `dist/cirth.css` | Verified | `src/content/_typography.scss` and `src/layout/_document.scss` |
| `input[type="color"]` stretches to `100%` width inside forms | Verified | `src/forms/_basics.scss` (`input:not([type="checkbox"], [type="radio"], [size])`) |

## Contract

### 1. `summary.button` replaces `summary[role="button"]`

- Remove `summary[role="button"]` button styling from `src/components/_accordion.scss` and `src/theme/_styles.scss`, and exclude `summary` from `[role="button"]` in `$button-like-selector` (`:where(:not(summary))[role="button"]`, keeping `(0,1,0)` specificity).
- In class-enabled builds, add `summary` to the `.button` branch of `$button-like-selector` (`:where(a[href], summary).button`), style `details > summary.button` with `display: flow-root; width: 100%; text-align: start;`, exclude `.button` from stacked-nav plain-summary overrides in `src/components/_nav.scss`, and paint its `::after` chevron in `currentColor` with `@media (forced-colors: active) { background-color: CanvasText; }` (`GrayText` when `aria-disabled="true"`) inside `_accordion.scss` so forced-colours contrast matches `<summary>`'s `Canvas` UA background and never loses on specificity.
- Native `<summary>` remains a plain disclosure row in both class-enabled and classless builds.

### 2. Narrowed `[role="search"]` and `[aria-busy="true"]`

- Restrict `[role="search"]` joined-group styling (`components/_group.scss`, plus group focus-ring exclusions in `_basics.scss` and `_button.scss`) to classless builds only (`@if not $enable-classes`). In class-enabled builds, use `<form role="search" class="group">` to join a search field and submit button; `<search><form>` and `<div role="search"><form>` filter bars remain unaffected.
- Restrict `[aria-busy="true"]::before` in `src/components/_loading.scss` to actionable controls (`button`, `a`, `[role="button"]`, `summary`) and `:empty` containers (excluding `input`, `select`, `textarea`, `html`, `form`, `table`, `thead`, `tbody`, `tfoot`, `tr`, `ul`, `ol`). Button-like `input` elements keep their background-image spinner. Non-empty structural containers with `aria-busy="true"` no longer receive an injected `::before` pseudo-element.

### 3. Editorial boundary cleanup

- Remove `ul li { list-style: square; }` from `src/content/_typography.scss` so unordered lists in the core keep standard browser markers (`disc`, nested `circle`, `square`).
- Move `text-rendering: optimizeLegibility` from `src/layout/_document.scss` to `.editorial` in `src/cirth.editorial.scss` (and permit `text-rendering` alongside `font-size` and `line-height` directly on `.editorial` in `scripts/check-dist.js`).
- Remove the single-use alias tokens `--cirth-blockquote-border-color` and `--cirth-blockquote-footer-color` from `src/theme/_schemes.scss` and read `--cirth-muted-border-color` and `--cirth-muted-color` directly in `src/content/_typography.scss`.
- Retain `--cirth-display-font-size` and `--cirth-display-font-weight` on `:root` as consumer hero/display tokens tuned by presets (`material`, `metro`) and `.editorial`; remove `--cirth-font-family-serif` in [token-surface-and-legacy-hooks-cleanup.md](token-surface-and-legacy-hooks-cleanup.md).

### 4. Compact `input[type="color"]`, `select[multiple]` and `optgroup`

- Exclude `[type="color"]` from the `width: 100%` field rule in `src/forms/_basics.scss` and from `flex: 99 1 0%` in `src/components/_group.scss` (giving it `flex: 0 0 auto` inside `.group`), and size `[type="color"]` in `src/forms/_input-color.scss` with `display: block; inline-size: metrics.base(56px); max-inline-size: 100%; padding: var(--cirth-space-1); cursor: pointer;` plus `min-inline-size: 2.75rem` under `@media (any-pointer: coarse)`.
- Add padding, subtle radius, body typography reset, `font-weight: var(--cirth-font-weight-semibold)` + inset accent bar + `forced-colors: active` `Highlight`/`HighlightText` on `select[multiple] option:checked`, and coarse-pointer 16px floor on both `select[multiple]` and `select::picker(select)` `optgroup option`.

### 5. `.container-fluid` documentation

- Retain `.container-fluid` and clarify in `docs/src/pages/layout/container.md` that `.container` already fills `100%` in the application core, while `.container-fluid` overrides capped widths inside `.editorial` or pages with a custom `--cirth-container-max-width`.

## Scope and API review

- **General need:** Eliminates ARIA misuse (`summary[role="button"]`, `[role="search"]` in classes builds, `[aria-busy="true"]` on structural containers), removes two redundant alias tokens, removes editorial defaults from application screens, and fixes a broken `640px` colour picker width.
- **Compatibility:** Breaking for consumers relying on `summary[role="button"]`, bare `[role="search"]` as `.group` in class-enabled builds, `[aria-busy="true"]::before` on non-empty containers, `ul li { list-style: square }`, `--cirth-blockquote-*` tokens, or `100%`-wide `input[type="color"]`. All migrations are documented in `docs/src/pages/upgrading.md`.

## Acceptance criteria

1. `<summary class="button">` renders as a full-width start-aligned button with a visible chevron on screen and in `forced-colors: active`; `<summary role="button">` does not receive button presentation.
2. In `dist/cirth.css`, bare `<form role="search">` is not styled as a joined group while `<form role="search" class="group">` is; in `dist/cirth.classless.css`, `<form role="search">` stays joined.
3. `[aria-busy="true"]::before` renders on `button`, `a`, `summary`, `[role="button"]` and `:empty` containers, and does not render on non-empty `<section>`, `<table>` or `<ul>`.
4. `ul li` computes to `disc` in core; `html` does not force `optimizeLegibility` in core while `.editorial` enables it; `--cirth-blockquote-border-color` and `--cirth-blockquote-footer-color` are absent from `dist/cirth.css` and DTCG.
5. `input[type="color"]` computes to `56px` inline width at default base; `select[multiple]` options have non-zero padding.
6. `npm run lint`, `npm run build`, `npm run check:dist`, `npm run check:tokens`, `npm run docs:build`, `tests/remediation-c.spec.js`, and the browser behavior suites pass across Chromium, Firefox and WebKit.
