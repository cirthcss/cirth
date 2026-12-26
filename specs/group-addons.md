# Text add-ons in `.group`

| | |
| --- | --- |
| Issue | Text add-ons in `.group` |
| Status | Branch implementation (`docs/recipes-page`, unreleased) |
| Baseline | `cfcd2f1e6` on `docs/recipes-page` |
| Breaking | No (additive support for `span` and `output` children inside `.group` / `[role="group"]`) |
| Related / supersedes | `specs/material-fidelity.md`, `specs/application-patterns.md` |

Direct `<span>` and `<output>` children (excluding `.sr-only` and `[hidden]`) inside a control group (`.group` in classes builds, `[role="group"]:not(fieldset)` in classless builds, and `[role="search"]`) render as static prefix or suffix add-ons matching the adjacent field's height, border and outer corner radius.

## Scope and API review

Outcome: Existing primitive extension (native HTML child elements inside existing `.group` / `[role="group"]`).

Currency symbols (`$`, `EUR`), URL prefixes (`https://`), units (`kg`, `ms`, `%`), and live computed suffix values (`<output>`) attached to text or numeric inputs appear routinely across settings, billing and CRUD forms. Without core support, `.group > *` gave `<span>` `flex: 1 1 auto` with no border, height or recessed background, breaking joined alignment.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Native HTML and default styling | `<span>` and `<output>` inside `.group` / `[role="group"]` are the standard HTML elements for static and computed add-ons. | Chosen. |
| Existing primitives | `.group` already joins adjacent controls, collapses shared corners and overlaps borders by `-1px`. | Extended to style direct `span` and `output` members. |
| Application recipe | Every project with currency/URL/unit fields would have to duplicate control-height math, border-radius collapsing, `-1px` overlap and forced-colors borders. | Rejected. |
| Core extension, only if needed | Zero new classes or tokens added. | Not needed. |

API impact:
- Added classes: none.
- Added tokens: none (reuses `--cirth-surface-recessed`, `--cirth-muted-color`, `--cirth-form-element-border-width`, `--cirth-form-element-border-color`, `--cirth-form-element-spacing-horizontal`, `--cirth-border-radius`, `--cirth-font-size-md`, `--cirth-line-height`, `metrics.$control-block-size`).

## Contract

1. Direct children matching `> :is(span, output):not([hidden], .sr-only)` inside a group container:
   - Take natural content width (`flex: 0 0 auto; white-space: nowrap;`) so the adjacent input keeps the free space (`flex: 99 1 0%`).
   - Match the control height (`display: inline-flex; align-items: center; min-block-size: metrics.$control-block-size;`).
   - Paint a static recessed surface (`--cirth-surface: var(--cirth-surface-recessed); --cirth-surface-base: initial; background-color: var(--cirth-surface-recessed); color: var(--cirth-muted-color);`) with the field border (`var(--cirth-form-element-border-width) solid var(--cirth-form-element-border-color)`), horizontal padding (`var(--cirth-form-element-spacing-horizontal)`), and outer radius (`var(--cirth-border-radius)`).
   - Collapse adjacent inner corners via the existing `:not(:nth-child(1 of ...))` and `:not(:nth-last-child(1 of ...))` rules, and overlap the shared border by `calc(var(--cirth-form-element-border-width) * -1)` when not the first visible group member.
   - Keep an explicit `CanvasText` border under `forced-colors: active`.
2. Visually hidden helpers (`.sr-only`) and `[hidden]` elements remain unaffected and excluded from visible first/last corner calculations.

What this contract does **not** promise:
- Add-ons are non-interactive labels or computed outputs; interactive controls inside `.group` remain `<button>`, `<input>`, `<select>` or `<a class="button">`.
- Wrapping long multi-word sentences inside an add-on is out of scope; add-ons are short prefixes, suffixes or units.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| `.group > span` stretched via `flex: 1 1 auto` with no border, height or background fill | Confirmed in `src/components/_group.scss:41-56` | `cfcd2f1e6` (`src/components/_group.scss`) | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Match direct `span` and `output` inside `.group` / `[role="group"]` without a new class | Maintainer decision 3 (2026-12-25) | Zero new API surface; works identically in classes and classless builds. Rejected: `.group-addon` class. |
| Use `--cirth-surface-recessed` + `--cirth-muted-color` + field border | Existing surface grammar | Visually distinguishes static add-ons from editable inputs (`--cirth-form-element-background-color`) while keeping one joined outline. |

## Acceptance

- [x] The scope outcome follows good native defaults, few composition primitives and application recipes; no new core API is added.
- [x] In `.group` with `<span>https://</span><input type="text"><output>.example</output>`, both add-ons have `flex: 0 0 auto`, match the input's height (`>= 36px` fine, `>= 44px` coarse), have recessed surface background, field border, `-1px` border overlap and collapsed inner corners while outer corners keep `--cirth-border-radius`.
- [x] Works in both `dist/cirth.css` and `dist/cirth.classless.css` (via `[role="group"]`).
- [x] Verified by `tests/remediation-b2.spec.js` across Chromium, Firefox and WebKit.
- [x] Documented in `docs/src/pages/components/group.md`.

## Open questions

None.
