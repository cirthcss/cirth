# Native links with button presentation

| | |
| --- | --- |
| Issue | Maintainer request, 2026-11-15 |
| Status | Branch implementation over `eb8ce232c`, 2026-11-16 to 2026-11-17, committed in `075b7f0dc`, unreleased; Draft of 2026-11-15 below its history |
| Baseline | Working tree over `b75dec5cc80052c0e62ccc06380032ea6e25f505`, package 0.17.0; `dist/cirth.min.css` `6bf30e50…6689` |
| Breaking | Additive class collision: `a.button[href]` gains presentation; no role API removal proposed |
| Related / supersedes | Extends [control emphasis](control-emphasis.md) and [default theme refresh](default-theme-refresh.md); existing native button behavior remains |

Allow a native navigation link to use Cirth's button presentation without
claiming button semantics. A native button still needs no `.button` class.

## Scope and API review

Outcome: **Justified core extension**, one utility `.button` for `a[href]`
in class-enabled builds. Repository cases include navigating to record
creation, choosing a pricing destination and opening installation/docs.
The source scan records 23 anchor/role occurrences; Examples is excluded
from migration by the maintainer's current instruction.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Native button | Performs actions; does not provide native link navigation | Use for actions, not to replace a navigation link |
| Native link | Correct semantics but no general button presentation opt-in | Preserve as the underlying element |
| Existing `[role="button"]` paint | Using a role solely to obtain appearance misstates navigation | Keep for real button widgets; migrate navigational examples |
| Per-application CSS | Repeats padding, paint, states and variant integration in frequent contexts | A small general utility is justified |
| `.btn-*` family | Duplicates the existing control treatments | Reject |

Cost: one public class and integration across button/link paint, variants,
flow, actions, group, nav, loading and print. No new token or runtime.
Classless builds contain no `.button` selector or substitute ARIA styling
hook. Respect scope, prefix and component exclusion contracts.

## Contract

- `a.button[href]` uses the native button's geometry and presentation,
  including the existing relevant colour and quiet variants and focus.
  One selector carries it, `$button-like-selector` in `src/_config.scss`:
  `[role="button"], :where(a[href]).button`. The class weighs (0,1,0), as
  the role does, inside `:is()` and `:not()` alike, so it takes the role's
  place in every rule that names the role (paint, variants, focus,
  `aria-current`, press, nav metrics, group, dialog footer, flow, theme
  weight and spacing, the dark busy spinner, print). Text-link rules leave it
  out through `$link-exclusions`.
- It remains a link: Enter navigates, Space retains link/browser behavior,
  URL and context-menu actions remain native. No role or click interceptor.
- A plain link, an anchor without href, or a real button is not changed
  merely because this utility exists.
- `disabled` is not made a native link attribute: the `[disabled]` and
  `fieldset[disabled]` rules keep naming the role alone. A disabled fieldset
  does not disable its navigation links. `aria-disabled="true"` removes only
  the press movement (and the global `not-allowed` cursor applies); it is
  not advertised as CSS supplying activation prevention.
- Native buttons and genuine `[role="button"]` widgets keep their current
  styling; using a role for a real button is not categorically prohibited.
- The utility composes with supported existing variants; it does not add
  size, position or colour aliases. It shares the existing press/reduced
  motion contract and does not apply a visited paragraph-link recolour. In
  print it is an outlined label without its address after it.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Current button paint includes `[role="button"]` | Source inspection and local fixture | `src/content/_button.scss`, `src/content/_link.scss`; [audit](../docs/interaction-and-motion-review.md) | Verified |
| Repository examples use anchor/role as a presentation path | HTMLParser scan, 23 occurrences in current demo/page/include sources | Audit of 2026-11-15; not a claim all occurrences are semantically wrong | Verified |
| A class preserves native navigation and full variant parity | Proposed contract when written; see below | Targeted behavior tests needed | Reported, superseded by the rows below |
| The role map was incomplete | The 2026-11-15 scan matched double quotes only; `$flow-button` (`src/content/_flow.scss`) and the dialog's `$footer-member` (`src/components/_modal.scss`) used single quotes | CSS review P0, source | Verified |

Implementation results, 2026-11-16 to 2026-11-17, Playwright 1.61.1 with Chromium
149.0.7827.55, Firefox 151.0 and WebKit 26.5, over the working tree's
`dist/cirth.min.css` SHA-256
`f32d80095743c643360643d8dc32557eb3ae1c3c931b004870dac18b9f4b1c38`.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| A `.button` link computes as a `role="button"` link | 18 computed properties equal in 21 contexts (plain, nine variants, current, busy, actions, group, nav, stacked nav, card footer, notice, after a paragraph, navbar, dialog footer), light and dark | `tests/button-link.spec.js`, default and scoped builds, three engines | Verified |
| Link semantics and keys | Link role, no button role; Space leaves the address; Enter navigates | Same file | Verified |
| No disabled state | A disabled fieldset and a `disabled` attribute leave pointer events and paint; a click navigates | Same file | Verified |
| Only `a[href]` | `a.button` without `href` and `span.button` take no padding | Same file | Verified |
| Press and `aria-disabled` | `translateY` with no-preference; none with `aria-disabled="true"` | Same file | Verified |
| Print | Outlined, no address after it; a text link keeps its address | Same file | Verified |
| Classless builds | The link keeps a text link's computed values | Same file | Verified |
| No rule naming the role changes weight | Every selector with the role, four builds: removing the class alternatives changes no weight; the only change from the baseline is the line of actions' link rule, (0,2,2) to (0,1,1), from [native hidden state](native-hidden-state.md) | A comparison script over the baseline build and this one, run in a temporary copy (not kept in the repository) | Verified |
| Docs migrated outside Examples | 12 anchors changed to `.button`; the 11 in Examples (`crud-*.html`, `examples.njk`) unchanged | Source scan | Verified |

## Decisions

Add one presentation opt-in to the semantically correct native element.
Weigh the class exactly as the role so every rule keeps its place; do not
remove genuine role-button paint or replace every anchor globally. Audit the
role references by responsibility instead of search-and-replace.

## Acceptance

- [x] Native role, name, Enter, Space and href behavior are preserved.
- [x] Variants, actions, group, nav, loading and print behave consistently.
- [x] No accidental activation block from fieldset disabled or generic
      button selectors; application-disabled examples state their limits.
- [x] Scoped/classless/exclusion/prefix checks and lint/build/check:dist pass.
- [x] Button and Link docs explain action versus navigation and migration.
- [x] Examples remains unchanged; active docs migrations exclude it.

## Migration

For a navigation link using `role="button"` only for appearance, keep href,
replace that role with `class="button"` and retain supported variants.
Do not mechanically migrate links that actually implement a button action;
prefer a native button there. No forced breaking removal of existing role
selectors is part of this change.

## Open questions

None. Screen-reader announcements are a manual check outstanding.
