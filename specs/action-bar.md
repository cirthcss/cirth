# A semantic action bar

| | |
| --- | --- |
| Issue | gh#146 |
| Status | Decisions recorded 2026-11-13 before source; branch implementation in the working tree of `docs/recipes-page` over `b75dec5cc`, committed in `7dff80b0d`, unreleased; reduced to layout only 2026-11-14 (also in `7dff80b0d`) |
| Baseline | `b75dec5cc` on `docs/recipes-page`, package 0.17.0; source inspection only |
| Breaking | Additive; existing consumer `.toolbar` classes may collide |
| Related | [Natural-width actions](natural-width-actions.md), [table presentation](table-presentation.md) |

## Implemented direction, 2026-11-14

Implemented 2026-11-14 in the working tree over `b75dec5cc`, uncommitted
and unreleased: `.toolbar` styles the bar and its direct groups only
(wrapping flex, centred, half-spacing gap, the second rendered group at the
end, groups without margin and between zero and full width). The direct-form
normalization of labels, fields, selects and joined groups, and the select
clipping, are removed; the frame-band exception went with the frame. A
group's own layout is `.actions`, `.group` or a form's normal flow. The
current contract, decisions and evidence are in [native defaults and API reduction](native-defaults-and-api-reduction.md) (decision 8 and
its ledger), checked by `tests/toolbar.spec.js`.

The rules and acceptance below are the earlier candidate, kept as history;
where they differ, the reduction spec owns the current clause. Their
Verified/Reported/Invalid evidence keeps its original scope and artifact.

Add `.toolbar` for two independent groups of filters, commands or status.
It works outside tables as well as in frame/card bands. It supplies layout;
native elements and the application supply meaning and behavior.

## Contract of the current prototype

The target contract above supersedes the direct-form normalization and
frame dependency below when implemented. Keep these clauses as history of
the current candidate, not instructions to preserve clipping or special
field resets in the next implementation.

- Class builds only: `.toolbar` on an ordinary flow container is a wrapping
  flex row with centered cross-axis alignment, `space-between` distribution
  and a half-`--cirth-spacing` gap in both axes.
- Its first and second rendered direct children are the start and end
  groups. Both keep intrinsic widths, shrink only to fit available width
  and wrap as units; the end group has an auto inline-start margin. With
  one group it stays at the start. Unrendered children do not consume a
  group slot; more than two rendered groups are outside this contract.
- Direct groups have `min-inline-size: 0`, `max-inline-size: 100%` and no
  flow margins. They must wrap their own content through existing `.actions`
  or authored form structure. Do not stretch controls into equal tracks.
- A direct form lays out its direct labels, controls and `.group` with
  wrapping and existing gap primitives. Labels keep their associated
  controls; a label wrapping its control can keep the pair together.
  `.group` keeps its joined-control meaning and content width up to the
  available space. A long select must retain its value and target; if it
  cannot fit, revise the filter form rather than clip it or widen the page.
- The class adds no padding, border, fill, typography, control reset or
  implicit ARIA. `role="toolbar"` is not required or assigned: that role
  would need a keyboard model outside CSS.
- Use a `div` for a command layout, `form` for submission and `nav` only
  for real navigation. DOM order and native Tab order remain unchanged in
  RTL, wrapping and 200% text; no CSS `order` or visual reversal.
- Existing `.actions`, `.row`, `.group` and automatic `.table-frame` bands
  retain their contracts. An explicitly authored `.toolbar` in a frame band
  takes layout precedence over band inference while retaining band padding.
  The table-only card header/footer supplies its own padding likewise.
- No classless emission; scoped selectors remain in `.cirth`. The layout
  module must remain available when table component styling is excluded.

```html
<div class="toolbar">
  <form method="get">
    <label>Find records <input type="search" name="q"></label>
    <button type="submit">Apply</button>
  </form>
  <div class="actions"><button type="button">Create record</button></div>
</div>
```

The Create button is a presentation specimen; application code must wire it
before use as a working command. No example claims CSS implements creation.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| `.actions` is already a wrapping natural-width row | Source inspected | `src/layout/_actions.scss` at `b75dec5cc`, package 0.17.0; `cat src/layout/_actions.scss`, 2026-11-13 | Verified |
| Frame bands currently infer a title/control layout | Source inspected; not a generic `.toolbar` API | `src/content/_table.scss` at the same commit; source only | Verified |
| Two groups cover filters plus commands and bulk operations | Cirth gh#146 body read with `gh issue view 146`, 2026-11-13 | Proposal; no candidate CSS or render | Reported |

### Implementation results, 2026-11-13

Over the working tree over `b75dec5cc` (uncommitted), package `@cirthcss/cirth` 0.17.0, `dist/cirth.min.css` SHA-256 `173a37b8661b90513451a7e46a4178365dbddb3da27dacccc796a11ffeb6270c` (`dist/cirth.css` `f31352a9…`), built in an isolated copy; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 (Playwright 1.61.1, macOS 26.7.1).

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Start group at the start, end group at the end, one line when both fit; wrapped as units with the end group still at the end at 390 and 320px; LTR and RTL | `tests/toolbar.spec.js` | Three engines | Verified |
| No group or control leaves the bar or widens the page; selects and buttons keep 44px; no padding, border, fill or role on the bar; groups carry no margin | Same file | Three engines | Verified |
| One group stays at the start; unrendered children take no slot | Same file | Three engines | Verified |
| Tab order follows the DOM in RTL at 1280px and wrapped at 320px (WebKit skips buttons and links, as Safari does by default; the visited sequence is still in DOM order) | Same file | Three engines | Verified |
| 200% text with WCAG 1.4.12 spacing at 320px keeps every control inside the bar | Same file; first run overflowed by 464px in Chromium and 648px in Firefox until labels and fields could shrink (`min-inline-size: 0`) | Three engines | Verified (after fix) |
| A select longer than the line gives up its width before the page widens | Same file; WebKit counted the narrowed select's text as page overflow (536px for a 320px page) until the select clips its own text (`overflow: clip`) | Three engines | Verified (after fix); the value is clipped, a case for revising the form |
| In a frame band an authored `.toolbar` keeps its layout (8px gap, space-between) and the band's 12px/16px padding; a dialog's form inside keeps block layout | Same file | Three engines | Verified |
| Class builds only; scoped inside `.cirth` | Same file | Three engines | Verified |

| Full behavior suite on this artifact | `playwright test --config=playwright.behavior.config.js --workers=6`: 3,673 passed, 27 skipped, 3 failed, the three engines' copy of the Recipes preview check in `tests/docs-recipes.spec.js`, stale because the stylesheet changed. After `scripts/capture-recipes.js` regenerated the previews, that file passed 78 of 78 (27 skipped) | Same | Verified |
| Announced sort and selection state in a screen reader | Not run: no assistive technology was driven in this change; native semantics were checked through the accessibility tree (roles, names, `aria-sort`) only | — | Reported (not established) |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Two explicit groups | Small API | Enough for start/end without child-alignment classes |
| Reuse `.actions` inside groups | Existing contract | Bulk selection needs no second command-layout API |
| Reject `.row`, `.group` or automatic toolbar roles as a replacement | Existing contracts | Equal tracks, joined controls and widget semantics serve different purposes |

## Acceptance

- [ ] Apply the [shared matrix](table-presentation.md#acceptance), including
      all-hidden/one/two groups, hidden first child, RTL, mixed control
      heights, long labels, 200% text and 320px containers without clipping.
- [ ] Add focused `tests/toolbar.spec.js` coverage; test frame/card bands
      and `.actions` without changing normal form or nested dialog layout.
- [ ] Document under `docs/src/pages/layout/toolbar.md` (new), link from
      the layout navigation and table patterns, and record the class
      collision in `docs/src/pages/upgrading.md`.

Acceptance status, 2026-11-13: covered by `tests/toolbar.spec.js` in
three engines, including hidden first child, one and two groups, RTL, 200%
text with text spacing at 320px, a long select and frame bands; documented
in `docs/src/pages/layout/toolbar.md`, linked from the layout navigation,
the Table and Data table pages, and in Upgrading. Card-band composition is
exercised by the selection demo, not by a dedicated test.

## Migration

| Existing use | Action when implemented |
| --- | --- |
| Consumer class `.toolbar` | Rename or review the Cirth layout |
| Inferred frame band | No markup migration required |

## Decisions recorded before source, 2026-11-13

- `src/layout/_toolbar.scss`, loaded after `.actions`, with no component
  markers: it stays when table or other component styling is excluded.
- The frame's band inference lists `.toolbar` among the layouts it leaves
  alone, so an authored toolbar band keeps its own layout and the band's
  padding. Without that the inference (same weight, later in the sheet)
  would win.
- `.toolbar` joins the flow's class blocks, beside `.actions` and `.row`.
- A label in a toolbar form is an inline flex line: its text and field
  stay together and wrap inside it; its hanging indent (an option label's)
  is reset there, as [choice marks](choice-marks.md) asks of any flex
  label. Fields directly in the form or in its labels take their own width
  (`inline-size: auto`, `max-inline-size: 100%`) instead of the
  full-width field default.

## Open questions

None for the proposed API. Narrow select content is a required acceptance
case, including the existing frame-filter truncation; it is not declared
solved by choosing flex layout.
