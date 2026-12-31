# Native HTML coverage for application screens

| | |
| --- | --- |
| Issue | Native defaults for table actions, form helpers, definition groups, toggle buttons, filter forms and table boundaries |
| Status | Branch implementation (`docs/recipes-page`, unreleased) |
| Baseline | `cfcd2f1e6` on `docs/recipes-page` |
| Breaking | No (additive native defaults for HTML attributes and element compositions) |
| Related / supersedes | `specs/table-presentation.md`, `specs/density-and-metrics.md`, `specs/application-layout.md`, `specs/control-emphasis.md` |

Closes six remaining native HTML gaps found on application screens: compact action links and `.actions` rows inside table cells, wrapped-label and fieldset helper text, `dl > div` groups, native toggle buttons (`button[aria-pressed="true"]`) and `command="hide-popover"`, container-aware filter forms and stacked/sidebar disclosures, and symmetric `tfoot` / multi-row `thead` borders.

## Scope and API review

Outcome: Native default.

Every addition styles standard HTML elements or ARIA state attributes already authored in application screens without introducing any new classes or tokens.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Native HTML and default styling | Covers `a.button`/`.actions` in `td`, `legend + small`, `label:has(:invalid) + small`, `dl > div`, `output`/`time`/`input[type=number]`, `command="hide-popover"`, `button[aria-pressed="true"]`, `<search><form>` container queries, `details + details`, `aside nav details`, `tfoot` / multi-row `thead`. | Chosen. |
| Existing primitives | Reuses existing `$cell-control`, `$helper-previous-tags`, `$close-command`, `$flow-block` and `.actions` without new primitives. | Reused. |
| Application recipe | Leaving native states like `button[aria-pressed="true"]`, `legend + small`, `dl > div` or `tfoot` borders unstyled forces repetitive CSS fixes in every application. | Rejected. |
| Core extension, only if needed | Zero new classes or tokens added. | Not needed. |

## Contract

1. **Compact table cell actions:**
   - `a.button` and `[role="button"]` (`#{$button-like-selector}`) directly in `<td>` or `<th>` join `$cell-control`, receiving the same compact height (`28px` on fine pointers, `44px` on coarse pointers) and reduced cell padding as `td > button`.
   - `td > .actions` and `th > .actions` (class-enabled builds) set `--cirth-form-element-spacing-vertical` on `:is(th, td) > .actions` on fine pointers (`44px` on coarse pointers) so direct buttons, plain links and form-wrapped buttons share the compact row-control height.
2. **Form helper text and wrapped-input validity:**
   - `legend + small` takes helper typography (`--cirth-meta-font-size`, `--cirth-muted-color`, top margin `6px` and `margin-block-end: var(--cirth-flow-line)`).
   - `label:has(:is(#{$invalid-any})) + small` takes `--cirth-del-color` (which aliases `--cirth-error-text`) and `label:has(:is(#{$valid-explicit})) + small` takes `--cirth-ins-color` (which aliases `--cirth-success-text`), matching sibling `input[aria-invalid] + small`.
3. **Definition list item groups:**
   - `dl:not(.grid, .row) > div:not(:last-child) > dd:last-child` (or `dl > div:not(:last-child) > dd:last-child` in classless) receives `margin-block-end: var(--cirth-flow-line)` so WHATWG `<dl><div><dt>...</dt><dd>...</dd></div></dl>` groups separate like bare `dd + dt` while keeping `div` top margin at `0` so author-gridded `<dl style="display: grid">` keeps its first row aligned.
4. **Numeric figures, `<output>` flow, popover close and toggle buttons:**
   - `output`, `time`, and `input[type="number"]` set `font-variant-numeric: tabular-nums`.
   - `output` joins `$flow-block` in `content/_flow.scss`.
   - `button[command="hide-popover"]` joins `$close-command` and `$group-neutral` in `content/_button.scss`, taking the neutral secondary treatment alongside `command="close"` and `command="request-close"`.
   - Toggle buttons with `aria-pressed="true"` (`:is(button, [type="button"], #{$button-like-selector})[aria-pressed="true"]:not(:disabled, [aria-disabled="true"])`) show a distinct active pressed state that holds through `:hover`, `:active` and `:focus`:
     - On `.secondary`, `.ghost` and their compound variants: filled `--cirth-primary-surface` (`--cirth-primary-surface-active` on hover/focus/active) with `--cirth-primary-on-surface` ink, semibold weight and subtle inset ring highlight (`>= 4.5:1` contrast); `.ghost.contrast` and `.ghost.danger` use their own semantic color roles when pressed.
     - On primary, filled `.contrast` and filled `.danger` buttons: their active fill with semibold weight and an inset `2px` ring highlight.
     - Under `forced-colors: active`: `background-color: Highlight; border-color: Highlight; color: HighlightText;`.
5. **Container-aware `<search><form>` and disclosure composition:**
   - `:is(search, [role="search"]):has(> form):not(:is(nav, .toolbar, .actions, .row) > *)` (or `:not(:is(nav) > *)` in classless builds) establishes a named `container: cirth-search / inline-size;` so `@container cirth-search (width < 48rem)` and `(width < 22rem)` wrap filter forms inside narrow cards or sidebars while keeping flex-row search bars (such as `.toolbar > search`) at their intrinsic content width.
   - `details + details` inside block containers resets `margin-block-start: 0` so consecutive disclosures share a single divider rhythm.
   - `aside nav` / `details nav` (`$stacked-nav`) removes double padding on `li:has(> details)`, aligns `details > summary:not(.button)` with sidebar links (matching hover wash and border radius), and extends nested list indentation and the guide rail to `details > :is(ol, ul)`.
   - Standalone horizontal `nav > :is(ol, ul)` enables `flex-wrap: wrap` so narrow viewports and 200% text-only zoom never overflow horizontally.
6. **Table footer, multi-row header borders and `.sort` chevron clearance:**
   - `tfoot > tr:first-child > :is(th, td)` draws a top border in `--cirth-container-border-color`, and the final rendered `tbody` row above a visible `tfoot` sets `border-bottom-color: var(--cirth-container-border-color)` so the stronger boundary renders visibly under `border-collapse: collapse`.
   - Only `thead > tr:last-child > :is(th, td)` draws the heavier `--cirth-container-border-color` bottom border; earlier rows in a multi-row `thead` keep `--cirth-table-border-color`.
   - `thead > tr > th > :is(a, button).sort` reserves `padding-inline-end: calc(var(--cirth-space-3) + 1.125em)` with chevrons anchored at `calc(var(--cirth-space-3) * 0.5)`, and table-card first/last cell padding applies directly on `.sort` rather than double-padding `th`.

What this contract does **not** promise:
- It does not style `<input list>` `<datalist>` popups (which browsers control natively); `<datalist>` usage is documented in `docs/src/pages/forms/text-inputs.md` (`A2-12`).
- It does not toggle `aria-pressed` automatically; state management stays application-owned.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| `td > a.button` and `td > .actions` stayed at 36px while `td > button` compacted to 28px | Confirmed in `src/content/_table.scss:280-325` | `cfcd2f1e6` (`src/content/_table.scss`) | Verified |
| `legend + small` and `label:has(:invalid) + small` were missing from helper rules | Confirmed in `src/forms/_basics.scss:675-745` | `cfcd2f1e6` (`src/forms/_basics.scss`) | Verified |
| `dl > div + div` had zero spacing between groups | Confirmed in `src/content/_flow.scss:200` (only `dd + dt`) | `cfcd2f1e6` (`src/content/_flow.scss`) | Verified |
| `button[aria-pressed="true"]` and `button[command="hide-popover"]` had no dedicated styling | Confirmed in `src/content/_button.scss:230-340` | `cfcd2f1e6` (`src/content/_button.scss`) | Verified |
| `<search> > form` used `@media (width < 48rem)` rather than `@container` | Confirmed in `src/forms/_input-search.scss:121-148` | `cfcd2f1e6` (`src/forms/_input-search.scss`) | Verified |
| `tfoot` lacked a top `--cirth-container-border-color` border and every row of a multi-row `thead` drew the heavy bottom border | Confirmed in `src/content/_table.scss:119-121` | `cfcd2f1e6` (`src/content/_table.scss`) | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Use `container-type: inline-size` on `:is(search, [role="search"]):has(> form)` | Component portability | A filter bar placed inside a narrow card or split pane on a wide desktop screen needs to wrap at its own width, not the viewport width. |
| Style `button[aria-pressed="true"]` with filled primary surface on neutral/quiet variants and active pressed state on primary buttons | WCAG 1.4.11 + 1.4.3 | Guarantees `>= 4.5:1` label contrast and unmistakable active state across Default, Material and Metro in light, dark and forced-colors. |
| Keep `details + details { margin-block-start: 0 }` at `:where()` weight in `_flow.scss` | Existing flow contract | Allows authors to override spacing if desired while eliminating double gaps in stacked disclosures. |

## Acceptance

- [x] The scope outcome follows good native defaults, few composition primitives and application recipes; no new core API is added.
- [x] Every item has failing-before / passing-after tests in `tests/remediation-b2.spec.js` across Chromium, Firefox and WebKit.
- [x] Zero regressions in `tests/table-card.spec.js`, `tests/table-sort.spec.js`, `tests/button-link.spec.js`, `tests/group-search-radius.spec.js`, `tests/nav-current.spec.js`, `tests/native-element-defaults.spec.js`, `tests/application-layout.spec.js`, `tests/classless-applications.spec.js`.
- [x] Documented in `docs/src/pages/content/table.md`, `docs/src/pages/content/button.md`, `docs/src/pages/patterns/data-table.md`, `docs/src/pages/recipes/index.njk`.

## Open questions

None.
