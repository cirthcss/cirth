# Compact table density

| | |
| --- | --- |
| Issue | gh#150 |
| Status | **Withdrawn 2026-12-17** (maintainer): `table.compact` is removed and the row height becomes the token `--cirth-table-row-height`, 32px at application density ([density and metrics](density-and-metrics.md), question 2). The class was never published. Earlier: decisions recorded 2026-11-13 before source; branch implementation in the working tree of `docs/recipes-page` over `b75dec5cc`, committed in `7dff80b0d`, unreleased; nested boundary and gate removals 2026-11-14 (also in `7dff80b0d`) |
| Baseline | `b75dec5cc` on `docs/recipes-page`, package 0.17.0; source inspection only |
| Breaking | Additive opt-in; existing `table.compact` markup may collide |
| Depends on | [Table presentation](table-presentation.md); preserves [table controls](table-controls.md) |

## Implemented direction, 2026-11-14

Implemented 2026-11-14 in the working tree over `b75dec5cc`, uncommitted:
`.compact` reaches only its own table's cells
(`:where(table.compact > :is(thead, tbody, tfoot) > tr) > :is(th, td)`, the
base cells' weight), so a nested table keeps its density and control, sort
and selection cells keep their padding. Control cells are native defaults;
a compact table card moves its bands and caption to the compact inset; the
frame and sticky compositions are gone. See [native defaults and API reduction](native-defaults-and-api-reduction.md) (decisions 2 and 6).

The rules and acceptance below are the earlier candidate, kept as history;
where they differ, the reduction spec owns the current clause. Their
Verified/Reported/Invalid evidence keeps its original scope and artifact.

Add `table.compact` as local density for data scanning. It changes cell space
without reducing text, control targets, the global flow knob or other page
content. The spacious editorial base remains the default.

## Contract

- Class builds only: `table.compact` reduces ordinary cell block padding to
  `calc(var(--cirth-spacing) * 0.375)` and inline padding to
  `calc(var(--cirth-spacing) * 0.75)`. At default spacing this is 6px/12px,
  against the proposed base 12px/16px. Metro follows its input: 7.5px/15px.
- Keep body and meta font sizes, line height, font weights, wrapping,
  row/column associations and separator roles unchanged. No fixed row
  height, `nowrap`, ellipsis or hidden data is added.
- A one-line default text row is expected to be about 37px including its
  rule. That calculation is a design target, not a browser measurement.
  Multiline rows grow naturally; target-bearing rows may be taller.
- `.controls` wins for direct-control cells: keep its existing
  quarter-spacing padding (4px at default spacing) and the control's
  accessible floor, borders, focus and states. Do not reduce field text
  below 16px. Other cells in the same row use compact padding.
- Sort controls and selection labels retain the dedicated 44px minimum hit
  areas from their specs. Existing checkbox/radio marks outside those
  opt-ins retain their existing input contract; compact does not shrink it.
  A data link with an existing 44px target also keeps that floor.
- Keep scrolling code-cell 8.5rem and row-head 10rem minima, choosing the
  larger on overlap, plus existing frame-only `.numeric` alignment. Density
  never overrides `.striped`, selected-state paint or sticky geometry.
- A compact card/frame body remains at the edges. Compact cell text uses
  the smaller inset; card/frame title and pager bands keep their own
  geometry and targets. Density is intentionally local to table cells.
- No table-specific density token and no change to `--cirth-spacing` are
  introduced. The opt-in is independent of viewport width and pointer type.
  Print keeps compact cell rhythm but drops scrolling/sticky constraints
  through the existing print pass.

```html
<div class="overflow-auto" tabindex="0" role="region" aria-labelledby="compact-caption">
  <table class="compact controls">
    <caption id="compact-caption">Record quantities</caption>
    <thead><tr><th scope="col" id="quantity-name">Name</th>
      <th scope="col" id="quantity-value">Quantity</th></tr></thead>
    <tbody><tr><th scope="row" id="quantity-first">First record</th>
      <td><input type="number" value="2" min="0"
                 aria-labelledby="quantity-value quantity-first"></td>
    </tr></tbody>
  </table>
</div>
```

The quantity field keeps the existing Cirth control target despite reduced
space in adjacent text cells. It is a presentation specimen; a working save
flow requires a real form and application handling.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Current cells derive space from the global spacing knob, with a quarter-spacing exception for `.controls` | Source inspected | `src/content/_table.scss` at `b75dec5cc`, package 0.17.0; `sed -n '40,105p' src/content/_table.scss`, 2026-11-13 | Verified |
| The density request excludes reducing interactive targets | Cirth gh#150 read with `gh issue view 150`, 2026-11-13 | Requirement; candidate compact CSS not rendered | Reported |
| Proposed 6px/12px density improves scanning while retaining reflow | Design choice awaiting comparison | No user study or browser measurement | Reported |

### Implementation results, 2026-11-13

Over the working tree over `b75dec5cc` (uncommitted), package `@cirthcss/cirth` 0.17.0, `dist/cirth.min.css` SHA-256 `173a37b8661b90513451a7e46a4178365dbddb3da27dacccc796a11ffeb6270c` (`dist/cirth.css` `f31352a9…`), built in an isolated copy; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 (Playwright 1.61.1, macOS 26.7.1).

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Text cells 6px/12px; one-line rows 36–37.5px (36.5 with collapsed rules, 36 in WebKit); Metro 7.5px/15px | `tests/table-density.spec.js` | Three engines | Verified |
| `.controls` cells keep 4px and a 44px field at 16px; sort and selection targets keep 44px in both axes | Same file | Three engines | Verified |
| Font size, weight, line height and wrapping equal to the base table's; no change to a neighbouring table or the flow gap | Same file | Three engines | Verified |
| In a table card and a frame the caption follows the 12px inset; bands keep 12px/16px | Same file | Three engines | Verified |
| `.compact.sortable.selectable.sticky-header.striped` composes: sticky head, 44px targets, selection tint distinct from the stripe, separated borders | Same file | Three engines | Verified |
| No classless emission | Same file | — | Verified |
| Touch-capable layout | Not emulated separately: the opt-in reads no pointer or viewport media | — | Reported |

| Full behavior suite on this artifact | `playwright test --config=playwright.behavior.config.js --workers=6`: 3,673 passed, 27 skipped, 3 failed, the three engines' copy of the Recipes preview check in `tests/docs-recipes.spec.js`, stale because the stylesheet changed. After `scripts/capture-recipes.js` regenerated the previews, that file passed 78 of 78 (27 skipped) | Same | Verified |
| Announced sort and selection state in a screen reader | Not run: no assistive technology was driven in this change; native semantics were checked through the accessibility tree (roles, names, `aria-sort`) only | — | Reported (not established) |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| One `.compact` modifier | Small local API | A common density choice without another token family |
| Controls take precedence | Existing contract | Density is not permission to reduce target sizes |
| Reject a global compact preset | Scope | A table choice must not change prose or form flow |
| Reject font shrinkage and fixed rows | Reflow | More records must not cost text readability or content |

## Acceptance

- [ ] Apply the [shared matrix](table-presentation.md#acceptance); add
      `tests/table-density.spec.js`: compare text-only, wrapped and control
      rows separately, including `.sortable.selectable.sticky-header` and
      frame/card composition. Record actual row and target dimensions.
- [ ] Verify text spacing, 200% text, 400% zoom and a touch-capable layout;
      text-only rows may be shorter, interactive targets keep their floors.
- [ ] Prove no typography/spacing changes to neighboring tables, bands,
      forms and prose, and no classless emission.
- [ ] Add base/compact comparisons to `docs/src/pages/content/table.md`
      and class-collision guidance to `docs/src/pages/upgrading.md`.

Acceptance status, 2026-11-13: covered by `tests/table-density.spec.js`
in three engines (text, wrapped and control rows; targets; composition with
sort, selection, sticky and stripes; frame and card; Metro; no classless
emission); documented in Table and Upgrading. Not run: a touch-capable
emulation and 400% zoom on a real page.

## Migration

| Existing use | Action when implemented |
| --- | --- |
| `table.compact` consumer class | Review or rename conflicting density rules |
| Local global-spacing override used only for table density | May replace it with `.compact` after comparing geometry |
| Default table | Uses the editorial base; no density modifier required |

## Decisions recorded before source, 2026-11-13

Ratios kept: 0.375 block, 0.75 inline. Over the baseline artifact plus a
candidate layer, one-line text rows measure 37px (49px base) and heads 32px
(31.5px WebKit) in Chromium 149.0.7827.55, Firefox 151.0 and WebKit 26.5;
Metro 40px. Interactive rows keep their floors by weight, not by an extra
rule: `.controls` cells (0,2,3) outweigh `table.compact` cells (0,1,2), and
the sort and selection rules carry their own compact padding at higher
weight. In a frame or table card the caption's inline inset follows the
compact cells (12px), so it stays aligned with the first column.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Compact text rows 37px, Metro 40px | Row heights in a 1100px column, three engines | Baseline `445e6242…` + candidate, 2026-11-13 | Verified (prototype) |

## Open questions

Closed 2026-11-13: ratios kept, as recorded above.
