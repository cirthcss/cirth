# Dropdown removal

| | |
| --- | --- |
| Issue | Maintainer decision of 2026-12-12: the dropdown built on `details` is not semantic; choices belong to the native `select`, whose picker Cirth now styles |
| Status | Implemented in the working tree, 2026-12-12 (phase 3, uncommitted, with [application layout](application-layout.md) and the styled select of [application patterns](application-patterns.md)) |
| Baseline | `09edea832` on `docs/recipes-page`, package 0.17.0 |
| Breaking | 💥 Yes: `details.dropdown` (classes builds) loses every rule and renders as the disclosure it is; the tokens `--cirth-dropdown-background-color`, `--cirth-dropdown-color`, `--cirth-dropdown-border-color`, `--cirth-dropdown-hover-background-color`, `--cirth-dropdown-box-shadow` and `--cirth-z-index-dropdown` are removed, from the CSS and from the token export |
| Related / supersedes | Removes the dropdown component (`src/components/_dropdown.scss`, published since before 0.17) and its documentation page. Withdraws [dropdown command rows](dropdown-command-rows.md) (X1, spec 11 of the [application-first direction](application-first-direction.md)), which revised it. Exceptions that named it in other modules go with it |

The dropdown dressed a `details` disclosure as a field or a menu: a
`summary` drawn as a select, a list of links, labels or buttons drawn as
rows. Assistive technology meets a disclosure and a list, not a choice or a
menu, and the page gets none of a select's behavior (typing to jump, the
form value, the system picker on touch screens). Cirth now styles the
native select's picker where the engine allows it, and the native popover
is the overlay for a list of links or commands. The dropdown leaves the
core.

## Scope and API review

Outcome: **Removal** of a published class and its tokens.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Keep the dropdown, revised by X1 (button rows, a button trigger for commands) | Still a disclosure presented as a select or a menu; the field trigger promises a select's behavior that `details` does not have | Rejected (maintainer, 2026-12-12) |
| Keep it for menus of commands only | A menu of commands is a list of buttons in an overlay; `button popovertarget` and `[popover]` do that natively, with light dismiss and the top layer | Rejected |
| A native `select` for choices, a popover for lists of links or commands | `appearance: base-select` gives the select a styled picker in Chromium and WebKit; elsewhere the system picker stays. `[popover]` is styled today | **Chosen** |

API cost: one class and six tokens removed; no class or token added. The
styled select is a native default of the select (application patterns).

## Contract

- `details.dropdown` takes no dropdown rule. A `details` with the class is
  a disclosure, drawn as an accordion is; the class itself is ignored.
- The six tokens are no longer declared, in any build, preset or token
  export. A consumer rule that reads one gets its fallback or nothing.
- Exceptions written for the dropdown elsewhere are removed: the accordion
  and the flow treat every `details` as a disclosure, links in it take the
  visited colour, buttons in it take the press movement, the navbar has
  no dropdown toggler.
- The stacked navigation's disclosure (`aside nav details`,
  [stacked nav disclosure](stacked-nav-disclosure.md)) is a different
  component and is unchanged.

### What replaces it

| Use of the dropdown | Native element |
| --- | --- |
| A choice among values in a form or a filter | `select`; its picker is styled where the engine allows it and the primary pointer is fine |
| Several choices | A `fieldset` of checkboxes; `select multiple` |
| A list of links or commands opened by a button | `<button popovertarget="m">` and `<div popover id="m">` holding the list; the popover is Cirth's overlay surface |
| A submenu of a navigation | The same popover, or a page of its own; in a sidebar, the stacked navigation's disclosure |

Rows inside a popover (a list of links or buttons drawn as menu rows) are
not part of this removal: open question 1.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The dropdown is published | `git cat-file -e v0.17.0:src/components/_dropdown.scss` succeeds | Tag `v0.17.0` | Verified |
| The six tokens are declared only for the dropdown | `--cirth-z-index-dropdown` is read only by `src/components/_dropdown.scss`; the five colour and shadow tokens only by the dropdown and the print pass's dropdown overrides | `grep` of `src/` at `09edea832` plus the working tree | Verified |
| The styled select picker exists where the engine allows it | `appearance: base-select` supported in Chromium 149 and WebKit 26.5, not in Firefox 151; the picker's rows, inset, chosen option and disabled option measured | `tests/select-picker.spec.js` | Verified |
| No rule of the build names the dropdown after the removal | `grep -c dropdown` on every `dist/*.css`, `dist/presets/*.css` and `dist/tokens/*.json`: 0 | `dist/` from the working tree, 2026-12-12 | Verified |
| The tests that used the dropdown as an overlay hold on the popover | box shadow, depth (the glass and the dark menu against the card), surface depth and derivation, motion (Metro's entrance, reduced motion, an author's transform), the toolbar's end group | Chromium 149, Firefox 151, WebKit 26.5 | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Remove the dropdown; choices go to `select`, lists of links or commands to the popover | Maintainer, 2026-12-12 | A disclosure presented as a select or a menu is not semantic; the native elements carry the behavior |
| Withdraw X1 (dropdown command rows) | Same | It revised the component that leaves |
| Remove `--cirth-z-index-dropdown` with the component. Rejected: keeping a stacking step named after a removed component | Design | Nothing in Cirth reads it; a consumer who did sets its value (1000) |

## Acceptance

- [x] No `dropdown` in any `dist/*.css`, preset or token export (2026-12-12).
- [x] The tests of the dropdown are removed (`tests/nav-dropdown.spec.js`) or turned to the styled select (`tests/select-picker.spec.js`) and the popover (box shadow, depth, surface depth and derivation, motion, toolbar); the suites that named the dropdown pass without it in three engines.
- [x] The Dropdown documentation page is removed, its address redirected to Select (`docs/src/_data/nav.js`); pages that pointed to it point to Select or Popover.
- [ ] Upgrading lists the removal with the table above (phase 4).

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| `details.dropdown` renders as a disclosure | Pages with a dropdown | A choice: a `select`. A list of links or commands: a button with `popovertarget` and a `popover` holding the list. A navigation submenu: a popover, a page, or in a sidebar the stacked navigation's disclosure |
| The five `--cirth-dropdown-*` tokens are gone | Themes and presets that set them | Set the popover's tokens (`--cirth-popover-*`) for the overlay; remove the others |
| `--cirth-z-index-dropdown` is gone | Rules that read it | Use the value it had, `1000`, or your own stacking scale |

## Open questions

1. ~~**Rows in a popover.**~~ Closed 2026-12-18 (maintainer): a list in a popover keeps the look of links and buttons, as today; with the dropdown gone there is no menu component to give the rows a context, so no default and no recipe.
   A popover holding a list of links or buttons
   draws them as links and buttons. Should a `[popover] > ul` of links or
   buttons take menu rows (32px, the overlay's inset, one fill for hover
   and focus), as a native default of the popover surface of
   [application patterns](application-patterns.md)? The maintainer asked
   for examples first (2026-12-17): today's links and buttons beside menu
   rows (32px, a 4px inset, one fill for hover and focus), light and dark,
   in `tmp/captures/2026-12-17/decisions/decision-popover-rows.png`. A
   third way is the same rows as a recipe, application CSS an author
   copies.
