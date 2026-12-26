# Native command menus with `<menu>` in `[popover]`

| | |
| --- | --- |
| Issue | Native command menus with `<menu>` in `[popover]` |
| Status | Branch implementation (`docs/recipes-page`, unreleased) |
| Baseline | `cfcd2f1e6` on `docs/recipes-page` |
| Breaking | No (additive native styling on `<menu>` inside `[popover]` and `<menu popover>`) |
| Related / supersedes | `specs/application-patterns.md` (popover and styled select picker), `specs/density-and-metrics.md` |

Cirth styles native `<menu>` command lists inside `[popover]` (`<menu popover>` or `<div popover><menu>...</menu></div>`) as compact vertical action menus with zero new classes, matching the inset, row density and surface tokens already used by `select::picker(select)` and sidebar navigation.

## Scope and API review

Outcome: Native default.

Command and row action menus (table row actions, overflow menus, account menus) are one of the highest-frequency controls in application screens. HTML already provides `[popover]` for top-layer light-dismiss and `<menu>` for a list of commands. Styling `<menu>` inside `[popover]` avoids adding a `.menu` or `.dropdown-menu` class while working identically in both classes and classless builds.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Native HTML and default styling | `<menu popover>` and `[popover] > menu` express command lists natively without classes or JS. | Chosen. |
| Existing primitives | `[popover]` provides the overlay shell, but leaves `<menu>` with browser default list markers, left padding and button margins/chrome. | Extended natively for `<menu>`. |
| Application recipe | Rewriting list resets, full-width transparent ghost rows, hover fills and separators in every screen adds repetitive boilerplate across every application. | Rejected as sole solution. |
| Core extension, only if needed | Zero new classes or tokens needed. | Not needed. |

API impact:
- Added classes: none.
- Added tokens: none (reuses `--cirth-popover-border-radius`, `--cirth-card-border-radius`, `--cirth-border-radius`, `--cirth-border-width`, `--cirth-secondary-surface`, `--cirth-muted-border-color`, `--cirth-color`, `--cirth-primary-focus`, `--cirth-outline-width`, `--cirth-outline-offset`, `--cirth-space-2`, `--cirth-space-3`).
- Selector responsibility: `menu` flow/list reset and `[popover]` menu surface + command item rows (`> li > :is(button, [type="submit"], [type="button"], [type="reset"], a[href], #{$button-like-selector})`).

## Contract

1. **Menu container:**
   - A `<menu>` inside `[popover]` (`menu[popover]:popover-open` or `[popover]:popover-open > menu`) removes list markers (`list-style: none`) and renders items in a vertical flex column (`flex-direction: column; gap: 0.125rem;`). Direct `<menu popover>` keeps `[popover]:popover-open`'s viewport centering (`margin: auto`) and switches `--cirth-popover-display: flex`; nested `[popover]:popover-open > menu` resets `margin: 0; padding: 0;`.
   - When `[popover]` is itself a `<menu>` or wraps a single `<menu>` (`:popover-open:is(menu, :has(> menu:only-child))`), the popover shell tightens its padding to `metrics.base(4px)` (matching `select::picker(select)`).
2. **Command items (`> li > :is(button, [type="submit"], [type="button"], [type="reset"], a[href], #{$button-like-selector})`):**
   - Span the full menu width (`display: flex` at zero weight so `[hidden]` always wins; `align-items: center; justify-content: flex-start; width: 100%; text-align: start;`).
   - Sit flush on the popover surface at rest (transparent background, transparent border, zero box shadow, `--cirth-popover-color` ink, `var(--cirth-font-weight)`, no underline on links).
   - Keep a minimum block height of `metrics.base(32px)` on fine pointers and `2.75rem` (44px) under `any-pointer: coarse`, with horizontal padding of `var(--cirth-space-3)` and nested row radius (`metrics.nested-radius(...)`).
   - Highlight on `:hover` and `:focus-visible` with `--cirth-secondary-surface`, on `:active` with `--cirth-secondary-surface-active` (and standard focus ring with inset offset so the ring is never clipped by `overflow: auto`), and frame enabled hover/focus rows with `border-color: Highlight` (`color: GrayText` on disabled) under `forced-colors: active`.
   - Preserve semantic `.danger` text color (`--cirth-error-text`) in class-enabled builds when enabled, while `:disabled` and `[aria-disabled="true"]` override `.danger` with `--cirth-disabled-color` and transparent background.
3. **Separators (`> hr, > li > hr`):**
   - Draw a subtle horizontal rule (`var(--cirth-border-width) solid var(--cirth-muted-border-color)`) with `var(--cirth-space-1)` vertical margin.
4. **In-flow `<menu>` outside `[popover]`:**
   - Keeps ordinary list semantics without forced popover chrome, while `menu` is included in `$flow-block` so flow spacing treats it like `ul`/`ol`.

What this contract does **not** promise:
- Arrow-key roving focus (`role="menu"` / `menuitem`) is JavaScript behavior and stays application-owned; plain `<button>` and `<a href>` items remain natively Tab-focusable and activatable without script.
- Trigger-relative positioning requires CSS Anchor Positioning (above the browser floor) or application CSS; without it, `[popover]` stays viewport-centered.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| `<menu>` inside `[popover]` received default UA disc bullets, `40px` inline-start padding and full primary button chrome | Confirmed in `src/components/_popover.scss` | `cfcd2f1e6` (`src/components/_popover.scss`) | Verified |
| `select::picker(select)` already uses `metrics.base(4px)` inset and `metrics.base(32px)` rows on the popover surface | Confirmed in `src/forms/_basics.scss:515-610` | `cfcd2f1e6` (`src/forms/_basics.scss`) | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Target native `<menu popover>` and `[popover] > menu` with zero classes | Maintainer decision 3 (2026-12-25) | Works in classless and classes builds alike without inventing a `.menu` class. Rejected: `.dropdown` / `.menu` class API. |
| Keep plain `<button>` and `<a href>` focusable via Tab rather than requiring `role="menu"` | Zero-JS product policy | Matches WAI-ARIA disclosure-menu guidance when arrow-key scripting is not loaded. |

## Acceptance

- [x] The scope outcome follows good native defaults, few composition primitives and application recipes; no new core API is added.
- [x] Both `<menu popover>` and `<div popover><menu>...</menu></div>` render with `list-style-type: none`, `4px` popover padding, full-width start-aligned transparent command items (`>= 32px` tall on fine pointer, `>= 44px` on coarse pointer), and visible hover background (`--cirth-secondary-surface`), while `<menu popover>` stays centered in the viewport.
- [x] `<button class="danger">` inside a popover `<menu>` keeps `--cirth-error-text` ink when enabled and `--cirth-disabled-color` when disabled.
- [x] Works in both `dist/cirth.css` and `dist/cirth.classless.css`.
- [x] Verified by `tests/remediation-b2.spec.js` across Chromium, Firefox and WebKit.
- [x] Documented in `docs/src/pages/components/popover.md`.

## Open questions

None.
