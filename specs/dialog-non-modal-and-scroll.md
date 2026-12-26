# Non-modal dialogs, native backdrop and scrollable dialog bodies

| | |
| --- | --- |
| Issue | Non-modal dialogs, native `::backdrop` and scrollable dialog bodies |
| Status | Branch implementation (`docs/recipes-page`, unreleased) |
| Baseline | `cfcd2f1e6` on `docs/recipes-page` |
| Breaking | No (fixes a blocking defect on non-modal `<dialog open>` and enables native `closedby="any"` light-dismiss on modal dialogs; removes invalid `[open="false"]` selector) |
| Related / supersedes | `specs/motion-system.md`, `specs/dialog-footer-actions.md`, `specs/depth-and-light.md` |

Modal dialogs (`dialog:modal`) keep the full-screen dimmed backdrop through `dialog::backdrop` so native `closedby="any"` light-dismiss clicks land outside the dialog box and close it. Non-modal dialogs (`<dialog open>` opened without `showModal()`) render as in-flow, non-blocking panels instead of covering the viewport. Long dialogs scroll their inner body while keeping `header` and `footer` bands visible inside the panel.

## Scope and API review

Outcome: Native default.

Every change targets the native `<dialog>` element and its built-in `:modal` state and `::backdrop` pseudo-element. Zero new classes, zero new tokens and zero JavaScript are added.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Native HTML and default styling | `<dialog:modal>` with `::backdrop` and non-modal `<dialog open>` are standard HTML/CSS primitives within the browser floor (Chrome 123, Firefox 130, Safari 18.2). | Chosen. |
| Existing primitives | No other primitive replaces the HTML `<dialog>` element or top-layer modality. | Not applicable. |
| Application recipe | Asking consumers to override `position: fixed; min-width: 100%; min-height: 100%` on every non-modal `<dialog open>` or to work around `closedby="any"` breaks native HTML behavior. | Rejected. |
| Core extension, only if needed | No class or token is required. | Not needed. |

API impact:
- Added classes: none.
- Added tokens: none (reuses `--cirth-modal-overlay-background-color`, `--cirth-modal-overlay-backdrop-filter`, `--cirth-modal-max-width`, `--cirth-modal-background-color`, `--cirth-modal-box-shadow`, `--cirth-modal-border-radius`, `--cirth-modal-padding`).
- Removed selectors: `dialog[open="false"]` (in HTML, `open` is a boolean attribute, so `open="false"` opens the element and the selector contradicted the HTML specification).

## Contract

1. **Closed dialog (`dialog:not([open])`):** stays hidden (`display: none; pointer-events: none;`). The invalid `dialog[open="false"]` selector is removed.
2. **Modal dialog (`dialog:modal`):**
   - Sits centered in the viewport via `position: fixed; inset: 0; margin: auto;` sized to its panel (`width: min(calc(100% - var(--cirth-spacing) * 2), var(--cirth-modal-max-width)); max-width: none; height: fit-content; max-height: calc(100dvh - var(--cirth-spacing) * 2);`), with transparent dialog box background and zero dialog box padding so the dialog box matches the panel's bounds.
   - Paints the dimmed backdrop and blur on `dialog:modal::backdrop` using `--cirth-modal-overlay-background-color` and `--cirth-modal-overlay-backdrop-filter`, so clicking outside the panel hits `::backdrop` (outside `<dialog>`) and triggers native `closedby="any"` light-dismiss where supported.
   - Fades `dialog:modal`, `dialog:modal::backdrop`, and `dialog:modal > :is(article, :where(.card))` cleanly using `@starting-style` and `allow-discrete` under `prefers-reduced-motion: no-preference`, and a short fade without translation or scale under `prefers-reduced-motion: reduce`.
3. **Non-modal dialog (`dialog[open]:not(:modal)`):**
   - Renders in normal document flow (`position: static; inset: auto; min-width: 0; min-height: 0;`) with transparent background, card elevation (`--cirth-card-box-shadow`) and no backdrop, never covering the viewport or intercepting clicks on sibling page content.
   - Constrains its inline size to `min(100%, var(--cirth-modal-max-width))` and sets `width: fit-content;` (or full panel width when holding `> article` / `> .card`).
   - When a modal or non-modal open `<dialog>` has no `> article` or `> .card` child, the dialog element itself paints the modal panel surface (`--cirth-modal-background-color`, `--cirth-modal-border-radius`, `--cirth-modal-padding`, border, `--cirth-surface`, and card or modal shadow respectively) so bare modal dialogs never sit transparently over `::backdrop`.
4. **Scrollable long dialogs:**
   - Inside `dialog > :is(article, :where(.card))` (`max-height: calc(100dvh - var(--cirth-spacing) * 2); overflow: auto; scroll-padding-block: 4.5rem;`), on viewports at least `22rem` tall (`@media (height >= 22rem)`), `> header` sticks flush to the top scrollport edge (`position: sticky; inset-block-start: calc(#{$modal-pad-v} * -1); z-index: 2;`) and `> footer` sticks flush to the bottom scrollport edge (`position: sticky; inset-block-end: calc(#{$modal-pad-v} * -1); z-index: 2;`) without requiring an extra body wrapper element.
   - Both bands remain opaque on screen with a `--cirth-muted-border-color` divider edge (`CanvasText` in `forced-colors: active`), and unstick to `position: static` in `@media print` alongside `dialog:modal`.

What this contract does **not** promise:
- It does not polyfill `closedby="any"` in browsers that have not implemented the HTML attribute yet; it removes the CSS obstacle that prevented native `closedby="any"` from firing.
- It does not position a non-modal `<dialog open>` relative to an anchor trigger; anchored floating panels belong to `[popover]` or application CSS.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| `<dialog>` painted `min-width: 100%; min-height: 100%; position: fixed` on every `<dialog>`, making non-modal `<dialog open>` cover the viewport and blocking `closedby="any"` | Confirmed in `src/components/_modal.scss:17-34` | `cfcd2f1e6` (`src/components/_modal.scss`) | Verified |
| `dialog[open="false"]` hid an element that HTML treats as open | Confirmed in `src/components/_modal.scss:309` | `cfcd2f1e6` (`src/components/_modal.scss`) | Verified |
| Long `<dialog><article>` scrolled `<header>` and `<footer>` out of view | Confirmed in `src/components/_modal.scss:118-174` (no sticky bands or flex body region) | `cfcd2f1e6` (`src/components/_modal.scss`) | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Move backdrop paint and blur to `dialog:modal::backdrop` and size `dialog:modal` to the panel | Constraint (HTML `closedby="any"`) | Light-dismiss requires clicks outside the panel to land outside the `<dialog>` border box. Rejected: keeping `dialog` full-viewport, which swallows backdrop clicks. |
| Style non-modal `<dialog open>` as `position: static` in-flow | Maintainer decision 1 (2026-12-25) | Matches native HTML non-modal dialog semantics and existing inline documentation demos without blocking sibling controls. Rejected: floating fixed toast box. |
| Use `position: sticky` on `> header` and `> footer` inside scrolling `dialog > article` | Native markup compatibility | Preserves `<dialog><article><header>...</header><p>...</p><footer>...</footer></article></dialog>` without forcing an extra body wrapper `<div>`. Rejected: `display: flex` + wrapper `<div>` requirement, which breaks existing markup. |

## Acceptance

- [x] The scope outcome follows good native defaults, few composition primitives and application recipes; no new core API is added.
- [x] A non-modal `<dialog open>` leaves sibling buttons outside the dialog clickable and does not span the full viewport (`height < window.innerHeight`).
- [x] On `dialog:modal`, the dialog box matches the panel's bounds (`width <= --cirth-modal-max-width`) and `::backdrop` carries the overlay background color.
- [x] `<dialog open="false">` is no longer hidden by CSS (`[open="false"]` is absent from `dist/`).
- [x] In a tall modal dialog whose content exceeds `100dvh`, scrolling `<article>` keeps `<header>` pinned at the top edge and `<footer>` pinned at the bottom edge of `<article>`.
- [x] Verified by `tests/remediation-b2.spec.js` and `tests/modal.spec.js` across Chromium, Firefox and WebKit.
- [x] Documented in `docs/src/pages/components/modal.md`.

## Open questions

None.
