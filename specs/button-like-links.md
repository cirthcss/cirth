# Native links with button presentation

| | |
| --- | --- |
| Issue | Maintainer request, 2026-11-15 |
| Status | Draft; not implemented |
| Baseline | Working tree over `b75dec5cc80052c0e62ccc06380032ea6e25f505`, package 0.17.0 |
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
- It remains a link: Enter navigates, Space retains link/browser behavior,
  URL and context-menu actions remain native. No role or click interceptor.
- A plain link, an anchor without href, or a real button is not changed
  merely because this utility exists.
- `disabled` is not made a native link attribute. A disabled fieldset does
  not disable its navigation links. Application-owned `aria-disabled` must
  not be advertised as CSS supplying complete activation prevention.
- Native buttons and genuine `[role="button"]` widgets keep their current
  styling; using a role for a real button is not categorically prohibited.
- The utility composes with supported existing variants; it does not add
  size, position or colour aliases. It shares the existing press/reduced
  motion contract and does not apply a visited paragraph-link recolour.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Current button paint includes `[role="button"]` | Source inspection and local fixture | `src/content/_button.scss`, `src/content/_link.scss`; [audit](../docs/interaction-and-motion-review.md) | Verified |
| Repository examples use anchor/role as a presentation path | HTMLParser scan, 23 occurrences in current demo/page/include sources | Audit of 2026-11-15; not a claim all occurrences are semantically wrong | Verified |
| A class preserves native navigation and full variant parity | Proposed contract, not implemented | Targeted behavior tests needed | Reported |

## Decisions

Add one presentation opt-in to the semantically correct native element.
Do not remove genuine role-button paint or replace every anchor globally.
Audit the role references by responsibility instead of search-and-replace.

## Acceptance

- [ ] Native role, name, Enter, Space and href behavior are preserved.
- [ ] Variants, actions, group, nav, loading and print behave consistently.
- [ ] No accidental activation block from fieldset disabled or generic
      button selectors; application-disabled examples state their limits.
- [ ] Scoped/classless/exclusion/prefix checks and lint/build/check:dist pass.
- [ ] Button and Link docs explain action versus navigation and migration.
- [ ] Examples remains unchanged; active docs migrations exclude it.

## Migration

For a navigation link using `role="button"` only for appearance, keep href,
replace that role with `class="button"` and retain supported variants.
Do not mechanically migrate links that actually implement a button action;
prefer a native button there. No forced breaking removal of existing role
selectors is part of this Draft.

## Open questions

Check the smallest selector integration that preserves variant and exclusion
parity. The current 14-file role scan is a review map, not authorization
for an unrelated refactor or changing Examples.
