# Remove `.outline` button variants

| | |
| --- | --- |
| Issue | Button variant consolidation (Maintainer Decision 5, 2026-12-25) |
| Status | Branch implementation (`docs/recipes-page`, unreleased) |
| Baseline | `34c76abb9` on `docs/recipes-page` |
| Breaking | Yes (`💥 breaking change`): removes `.outline`, `.outline.secondary`, `.outline.contrast`, `.outline.danger` and `--cirth-button-outline-border-color` |
| Related / supersedes | `specs/control-emphasis.md`, `specs/depth-and-light.md`, `specs/material-fidelity.md` |

Cirth removes the `.outline` button variant family and its dedicated token `--cirth-button-outline-border-color`, keeping `.secondary` (with an explicit visible border on cards and dialogs in the default theme, `prefers-contrast: more` and `forced-colors: active`), `.ghost`, `.contrast` and `.danger`.

## Scope and API review

Outcome: Core API removal (`💥 breaking change`).

Cirth previously shipped twelve button combinations across three quiet/filled lines (`.secondary`, `.outline.*`, `.ghost.*`) plus `.contrast` and `.danger`. In application interfaces, `.secondary` already serves as the bordered neutral action on an opaque raised surface, while `.ghost` serves as the low-emphasis borderless action (including `.ghost.secondary`, `.ghost.contrast` and `.ghost.danger`). Carrying a fourth overlapping `.outline` family duplicated four compound selector branches and an extra theme hook (`--cirth-button-outline-border-color`) without adding a distinct functional hierarchy level once `.secondary` holds a clear visible border across all surfaces.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Keep `.outline` alongside `.secondary` and `.ghost` | Creates two nearly identical bordered neutral buttons (`.secondary` vs `.outline.secondary`) and four extra variant branches in `src/content/_button.scss`. | Rejected. |
| Remove `.contrast` as well | `.contrast` provides a distinct high-contrast inverse accent surface used on hero banners and monochrome toolbars; its busy-spinner and underline bugs were already fixed. | Rejected; `.contrast` is retained. |
| Remove `.outline` and `--cirth-button-outline-border-color`, strengthen `.secondary` | Keeps four clean functional levels: primary, `.secondary` (bordered neutral), `.ghost` (borderless quiet, composable with `.secondary`/`.contrast`/`.danger`), `.contrast` and `.danger`. | Chosen. |

API impact:
- Removed classes: `.outline` (and its compound combinations `.outline.secondary`, `.outline.contrast`, `.outline.danger`).
- Removed tokens: `--cirth-button-outline-border-color`.
- Retained classes: default primary, `.secondary`, `.contrast`, `.danger`, `.ghost`, `.ghost.secondary`, `.ghost.contrast`, `.ghost.danger`.

## Contract

1. No built stylesheet (`dist/cirth*.css`, `dist/presets/*.css`) contains `.outline` rules or `--cirth-button-outline-border-color`.
2. `.secondary` remains the bordered neutral button with a visible `>= 3:1` border on canvas, cards and dialogs in Default, `prefers-contrast: more` and `forced-colors: active`.
3. `.ghost` (including `.ghost.secondary`, `.ghost.contrast`, `.ghost.danger`) remains the borderless quiet button variant (zero box shadow, no press travel, explicit `ButtonText` border under `forced-colors: active`).
4. `.contrast` remains intact as a filled high-contrast button variant across light, dark, scoped builds and Shadow DOM.

What this contract does **not** promise:
- Adding `.outline` to a button no longer alters its fill or border; such buttons fall back to the remaining classes on the element (or default primary if no other variant class is present).

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| `.outline` adds 14 selector rules across `_button.scss`, `_loading.scss`, `_styles.scss` and `material.scss` | Verified via grep on `src/` | `34c76abb9` (`src/content/_button.scss`) | Verified |
| `.secondary` holds a visible border on card and dialog surfaces in Default, `prefers-contrast: more` and `forced-colors: active` | Verified in `tests/remediation-a1.spec.js` (`A1-29`) | `34c76abb9` (`tests/remediation-a1.spec.js`) | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Remove `.outline` and `--cirth-button-outline-border-color` | Maintainer Decision 5 (2026-12-25) | Eliminates overlap with bordered `.secondary` and `.ghost` while cutting selector and token surface. Rejected: keeping `.outline` as a deprecated alias. |
| Retain `.contrast` | Maintainer Decision 5 (2026-12-25) | Distinct inverse-ink filled variant with no equivalent among primary, `.secondary` or `.ghost`. |

## Acceptance

- [x] The scope outcome follows good native defaults, few composition primitives and application recipes.
- [x] Neither `.outline` nor `--cirth-button-outline-border-color` appears in any compiled stylesheet (`dist/cirth*.css`, `dist/presets/*.css`) or `docs/src/pages/tokens.md`.
- [x] `.contrast`, `.secondary` and `.ghost` (with `.secondary`, `.contrast`, `.danger`) continue passing contrast, depth and state tests across Chromium, Firefox and WebKit.
- [x] Verified by `tests/remediation-c.spec.js`, `tests/control-text-contrast.spec.js`, `tests/depth.spec.js` and `tests/button-link.spec.js`.
- [x] Migration map documented in `docs/src/pages/upgrading.md`, and `.outline` removed from `docs/src/pages/content/button.md`, `docs/src/pages/tokens.md` and live demos.

## Migration

| Previous markup or token | Replacement | Notes |
| --- | --- | --- |
| `<button class="outline">` | `<button class="secondary">` or `<button class="ghost">` | Use `.secondary` for a bordered neutral action on an opaque surface; use `.ghost` for a borderless primary-ink action. |
| `<button class="outline secondary">` | `<button class="secondary">` | `.secondary` now carries a visible border on cards and dialogs in the default theme. |
| `<button class="outline danger">` | `<button class="ghost danger">` or `<button class="danger">` | Use `.ghost.danger` for a low-emphasis destructive action or `.danger` for a filled destructive confirmation. |
| `<button class="outline contrast">` | `<button class="contrast">` or `<button class="ghost contrast">` | `.contrast` is retained in full. |
| `--cirth-button-outline-border-color` | `--cirth-button-secondary-border-color` | Override neutral button borders directly. |

## Open questions

None.
