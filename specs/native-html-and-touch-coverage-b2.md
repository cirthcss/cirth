# Residual native HTML coverage, scroll focus insets, coarse touch targets and DTCG transition export

| | |
| --- | --- |
| Issue | Round 2 Remediation, Sub-lotto B.2 (`A1-11`, `A1-12`, `A1-20`, `A1-21`, `A2-04`, `A2-05`, `A2-12`, `A1-25`) |
| Status | Branch implementation (`docs/recipes-page`, unreleased) |
| Baseline | `2236d516b` + B.1 on `docs/recipes-page` |
| Breaking | No (additive native HTML defaults, accessibility touch/focus fixes and DTCG `transition` token typing) |
| Related / supersedes | Amends `specs/density-and-metrics.md`, `specs/table-presentation.md`, `specs/sortable-table-headers.md`, `specs/button-like-links.md`, `specs/token-export.md` |

Closes the remaining native HTML element, focus-clipping, coarse-pointer target and DTCG token export gaps across all four main builds and `dist/tokens/*.tokens.json`.

## Scope and API review

Outcome: **Native default** and **Existing primitive** refinement. Zero new public classes or tokens are introduced.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Native HTML and default styling | Excludes `input[type="image"]` from field chrome, fixes `input[type="file"]` overhang and `min-block-size`, extends listbox styles to `select[size]:not([size="1"])`, adds `button[popovertargetaction="hide"]` to neutral close commands, adds responsive `max-width: 100%` to `video`/`canvas`/`iframe`, cleans `:is(th, td) > details` and closed `details:has(> summary.button)`, adds `tabular-nums` to `<data>`, switches `input[type="submit"|"button"|"reset"]` to `min-block-size` and `a.button` to `:where()` `inline-flex`, adds `<search>` to nav child rhythm, reads `--cirth-color` in `_input-date.scss`, and fixes focus inset + 44px coarse targets. | **Chosen.** |
| Existing primitives | Improves `th.numeric > .sort` chevron clearance and `.sr-only-focusable:focus` border/elevation without adding classes. | **Reused.** |
| Application recipe | Leaving broken defaults on `input[type="image"]`, `select[size]`, `video`/`iframe`, or clipped focus outlines inside `.overflow-auto` tables forces repeated overrides in every project. | Rejected. |
| Core extension, only if needed | Zero new classes or custom properties added. | Not needed. |

## Contract

1. **Inset focus in scrollable tables and sidebar button summaries (`A1-11`):**
   - Focusable controls inside `.overflow-auto` tables and `figure:has(> table)` draw their `:focus-visible` outline inside their border box (`outline-offset: calc(var(--cirth-outline-width) * -1)`) so horizontal scrollers never clip the focus ring. Filled buttons switch their inset `outline-color` to `currentColor` (`Highlight` in forced colors) so the ring keeps `>= 4.5:1` contrast over solid button fills across Default, Material and Metro.
   - `aside nav details > summary.button:focus-visible` joins stacked-nav inset focus (`outline-offset: calc(var(--cirth-outline-width) * -1)`), likewise using `currentColor` (`Highlight` in forced colors) on filled `summary.button:not(.secondary, .ghost)`.
2. **Coarse-pointer 44px target improvements (`A1-12`):**
   - Under `@media (any-pointer: coarse)`:
     - `nav a:not(#{$link-exclusions})` takes `min-inline-size: 2.75rem`.
     - `select:is([multiple], [size]:not([size="1"])) option` takes `min-block-size: 2.75rem` and `padding-block: var(--cirth-space-2)`.
     - Direct links in table cells (`:is(th, td) > a:not(#{$button-like-selector})`) take `:where()` `display: inline-flex; align-items: center; min-block-size: 2.75rem;`.
     - Standalone checkboxes, radios and switches outside `<label>` expand their touch hit area to at least `44px × 44px` via a transparent `::after` pseudo-element without shifting layout.
3. **Form controls (`A1-20`, `A2-04`, `A2-05`, `A1-25`):**
   - `input[type="image"]` is excluded from `width: 100%`, fixed `height`, field `padding`, `border`, and field `background-color` (`width: auto; height: auto; padding: 0; border: 0; background: none;`).
   - `input[type="file"]` uses `min-block-size: metrics.$control-block-size` instead of fixed `height` and drops its negative inline-start margin overhang.
   - `input[type="submit"]`, `input[type="reset"]`, and `input[type="button"]` use `min-block-size: metrics.$control-block-size` rather than fixed `height`, allowing wrapped labels without clipping.
   - `select[size]:not([size="1"])` shares the `select[multiple]` listbox styling (padding, option rows, checked bar, coarse 44px floor), while `select[size="1"]` keeps the single-line dropdown chevron.
   - `button[popovertargetaction="hide"]` joins `$close-command`, receiving the neutral button treatment in classes and classless builds.
   - `src/forms/_input-date.scss` reads `var(--cirth-color)` for `-webkit-text-fill-color` in the Firefox picker-icon workaround so `--cirth-color` overrides apply cleanly.
4. **Embedded media, typography, links, tables, disclosures and skip-links (`A1-21`, `A2-04`, `A2-05`, `A2-12`, `A1-25`):**
   - `video`, `canvas`, and `iframe` share `max-width: 100%`; `video` also takes `height: auto` when no lone `height` attribute pins it.
   - `<data>` sets `font-variant-numeric: tabular-nums` alongside `<output>` and `<time>`.
   - `a.button` (`a:is(#{$button-like-selector})`) uses `display: inline-flex; align-items: center; justify-content: center; gap: var(--cirth-space-2);` at `:where()` weight so `[hidden]` always wins.
   - `th.numeric > .sort` moves the sort chevrons to the inline-start padding (`padding-inline: calc(var(--cirth-space-3) + 1.125em) var(--cirth-space-3)`) so right-aligned numeric column headings stay flush with the numbers below while keeping full clearance for the chevrons.
   - `:is(th, td) > details` drops the standalone disclosure bottom border and open bottom padding, and `details:has(> summary.button):not([open])` drops its bottom border when closed.
   - `.sr-only-focusable:focus` / `:focus-within` adds `border: var(--cirth-border-width) solid var(--cirth-container-border-color)` (`CanvasText` in forced colors) and `box-shadow: var(--cirth-box-shadow)`.
   - `<search>` joins `#{$group-selector}, [role="search"]` in `src/components/_nav.scss` (`width: auto; margin-block: 0;`).
   - Existing `metrics.nested-radius()` was verified live with `px` overrides (`--cirth-popover-border-radius: 12px`) alongside `rem` insets across Chromium, Firefox and WebKit without modifying `src/helpers/_metrics.scss`.
5. **DTCG `transition` export (`A1-25`):**
   - `scripts/lib/tokens.js` exports `--cirth-transition` as W3C DTCG `$type: "transition"` (`{ duration, delay, timingFunction }`), validated by `scripts/check-tokens.js`.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| `input[type="image"]` received `width: 100%`, `height: 36px`, padding and border | Inspected `src/forms/_basics.scss:106,170,195,208` | `2236d516b` | Verified |
| `th.numeric > .sort` shrank `padding-inline-end` to `var(--cirth-space-3)`, colliding with the sort chevron | Inspected `src/content/_table.scss:497-499` | `2236d516b` | Verified |
| `--cirth-transition` was listed under `unrepresented` in `dist/tokens/*.tokens.json` | Inspected `scripts/lib/tokens.js` | `2236d516b` | Verified |
| `atan2()` in `metrics.nested-radius()` with mixed `px` and `rem` on Firefox | Verified live in `tests/remediation-r2-b2.spec.js` on Firefox 162.0.1, Chromium 161.0.8219.4, and WebKit 27.2 (`borderTopLeftRadius > 0`) | `docs/recipes-page` B.2 | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Expand standalone choice touch area via transparent `::after` under `any-pointer: coarse` | WCAG 2.5.8 + layout stability | `::before` draws the checkmark/thumb while `::after` is unused, giving 44px touch targets with zero layout shift. |
| Keep `a.button` `display: inline-flex` at `:where()` weight | `check:dist` `[hidden]` invariant | Guarantees native `[hidden]` (`(0,2,0)`) always hides button-styled links. |
| Export `--cirth-transition` with W3C DTCG `transition` composite (`delay: 0ms`) | DTCG 2025.10 §9.6 | Keeps `{motion-state}` and `{ease-state}` token references intact in the exported JSON. |

## Acceptance

- [x] The scope outcome follows good native defaults, few composition primitives and application recipes; zero new core classes or tokens are added.
- [x] Class-only tokens and print resets remain guarded behind `@if $enable-classes` so nothing leaks into `dist/cirth.classless.css`.
- [x] `@media print`, Shadow DOM `:host`, and scoped `[data-theme]` subtrees flatten and remain legible.
- [x] `forced-colors: active` and `any-pointer: coarse` (44px target floor) are verified.
- [x] This spec is indexed in `specs/README.md`.
- [x] Every added or retained public `:root` token has a documented, concrete consumer customization use case (none added here).
- [x] Failing-before / passing-after tests in `tests/remediation-r2-b2.spec.js` and `npm run check:tokens` pass across Chromium, Firefox and WebKit.
- [x] Documentation updated in `docs/src/pages/tokens.md` if needed.

## Open questions

None.
