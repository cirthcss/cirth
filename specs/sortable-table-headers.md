# Sortable table headers

| | |
| --- | --- |
| Issue | gh#147 |
| Status | Decisions recorded 2026-11-13 before source; branch implementation in the working tree of `docs/recipes-page` over `b75dec5cc`, committed in `7dff80b0d`, unreleased; table gate removed 2026-11-14 (also in `7dff80b0d`) |
| Baseline | `b75dec5cc` on `docs/recipes-page`, package 0.17.0; source inspection only |
| Breaking | Additive opt-in; existing `.sortable` tables or `.sort` controls may collide |
| Depends on | [Table presentation](table-presentation.md); composes with [compact](compact-tables.md) and [sticky](sticky-table-headers.md) |

## Implemented direction, 2026-11-14

Implemented 2026-11-14 in the working tree over `b75dec5cc`, uncommitted:
the `.sortable` gate is removed. The control is the only opt-in,
`thead > tr > th > :is(a, button).sort`, (0,1,4), above the native control
cell (0,1,2); compact padding reads `table.compact > thead > tr > th > .sort`.
Other heading buttons are ordinary control cells. A `.numeric` heading in
any table keeps its label at the end. See [native defaults and API reduction](native-defaults-and-api-reduction.md) (decision 5).

The rules and acceptance below are the earlier candidate, kept as history;
where they differ, the reduction spec owns the current clause. Their
Verified/Reported/Invalid evidence keeps its original scope and artifact.

Style native sort controls without implementing sorting. The table opts in
with `.sortable`; a direct `.sort` link or button in a column heading opts
that control in. The application updates data order, `aria-sort` and names.

## Contract

- Class builds only: `table.sortable > thead > tr > th > :is(a, button).sort`.
  Other buttons, selection checkboxes, row heads and nested tables are
  unaffected. Ordinary tables outside the opt-in retain the base contract.
- The control fills the available heading content width, aligns at the
  logical start and uses the header's font, semibold weight and ink.
  A `.numeric` heading where already supported aligns at the logical end.
  The button has a quiet transparent rest state; hover, active, disabled,
  focus and forced-colors states remain distinguishable. Links remain links.
- The control replaces the cell's double padding with one hit area: account
  for cell insets once, keeping its label aligned with body content. The
  hit area is at least 44px in both axes, including under `.compact`.
  A multiline label expands it; it is never ellipsized or forced onto one
  line. `.controls` does not shrink or restyle a sort control a second time.
- Only `aria-sort` on the owning `th` defines sort state. `ascending` and
  `descending` get opposite directional indicators; `none` or an absent
  attribute on a heading with `.sort` gets a neutral bidirectional indicator.
  `other` gets a distinct neutral symbol, with the actual order explained
  by application-authored accessible text. No indicator appears on an
  unsortable heading.
- Indicators are decorative CSS shapes made from current ink, hidden from
  accessibility APIs (no meaningful generated text). They sit at the logical
  inline end and remain visible in forced colors and without backgrounds.
  Direction/shape identifies state without relying on color. This adds no
  external icon set, font or asset request.
- Application markup places `aria-sort` on the currently sorted column only
  and supplies an accessible control name expressing the next action.
  Changing the visual state never changes data or ARIA automatically.
- Keep native table semantics. No `role="grid"`, roving focus, row click or
  custom arrow-key model is introduced. Scroll-region and sticky-header
  focus access must remain intact.

```html
<form method="get">
  <div class="overflow-auto" tabindex="0" role="region" aria-labelledby="sort-caption">
    <table class="sortable">
      <caption id="sort-caption">Records ordered by name</caption>
      <thead><tr>
        <th scope="col" aria-sort="ascending">
          <button class="sort" type="submit" name="order" value="name-desc"
                  aria-label="Sort name descending">Name</button>
        </th>
        <th scope="col">
          <button class="sort" type="submit" name="order" value="status-asc"
                  aria-label="Sort status ascending">Status</button>
        </th>
      </tr></thead>
      <tbody><tr><th scope="row">First record</th><td>Ready</td></tr></tbody>
    </table>
  </div>
</form>
```

This submits native query parameters to the current page. A working server
or application must return the corresponding order and updated attributes;
Cirth supplies only the presentation. Link-based examples use real query
URLs and retain all required application state.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Current table headings have typography but no sort-state presentation | Table source inspected | `src/content/_table.scss` at `b75dec5cc`, package 0.17.0; `rg -n 'aria-sort|sortable' src/content/_table.scss` has no matches, 2026-11-13 | Verified |
| Native control and `aria-sort` presentation address the requested gap | Cirth gh#147 read with `gh issue view 147`, 2026-11-13 | Proposal; no candidate artifact or assistive-technology run | Reported |

### Implementation results, 2026-11-13

Over the working tree over `b75dec5cc` (uncommitted), package `@cirthcss/cirth` 0.17.0, `dist/cirth.min.css` SHA-256 `173a37b8661b90513451a7e46a4178365dbddb3da27dacccc796a11ffeb6270c` (`dist/cirth.css` `f31352a9…`), built in an isolated copy; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 (Playwright 1.61.1, macOS 26.7.1).

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| `aria-sort` alone selects the marks: ascending up, descending down, absent or `none` both, `other` a bar; headings without `.sort` and ordinary buttons draw none | `tests/table-sort.spec.js` | Three engines | Verified |
| The heading has no padding and the control fills it, at least 44px both ways, label within 1px of the body text's start; `.controls` does not shrink it; ordinary heading buttons keep their look and quarter padding | Same file | Three engines | Verified |
| Compact keeps 44px and the 6px/12px inset | Same file | Three engines | Verified |
| A long label wraps (no ellipsis, `white-space: normal`) and grows the target | Same file | Three engines | Verified |
| The focus ring is inset by its width and painted at the control's top edge inside the scroller; the form submits the chosen `name=value` | Same file, pixels sampled; WebKit focuses by script after a keyboard step | Three engines | Verified |
| Native names and roles: the button's `aria-label`, the column header with its `aria-sort`, links stay links, no `role` on the table; the marks have empty or no content | Same file (accessibility tree queries) | Three engines | Verified |
| Hover adds a wash and an underline, disabled takes the disabled ink; the marks keep a solid border in the control's ink in forced colours and in print | Same file | Three engines | Verified |
| RTL: marks in the left (inline-end) padding; a `.numeric` heading in a frame ends where its numbers end | Same file | Three engines | Verified |

| Full behavior suite on this artifact | `playwright test --config=playwright.behavior.config.js --workers=6`: 3,673 passed, 27 skipped, 3 failed, the three engines' copy of the Recipes preview check in `tests/docs-recipes.spec.js`, stale because the stylesheet changed. After `scripts/capture-recipes.js` regenerated the previews, that file passed 78 of 78 (27 skipped) | Same | Verified |
| Announced sort and selection state in a screen reader | Not run: no assistive technology was driven in this change; native semantics were checked through the accessibility tree (roles, names, `aria-sort`) only | — | Reported (not established) |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Table opt-in plus explicit control class | Compatibility | A heading's ordinary command or checkbox must keep its own appearance |
| Native forms or links | CSS-only boundary | Sorting and state changes remain application responsibilities |
| Reject a primary filled sort button and an ARIA grid | Hierarchy and semantics | Sorting is a column action within a native table |

## Acceptance

- [ ] Apply the [shared matrix](table-presentation.md#acceptance); extend
      `tests/table-frame.spec.js` or add `tests/table-sort.spec.js` for
      absent/none/ascending/descending/other states, links, submission,
      disabled buttons, multiline headers and unchanged neighboring controls.
- [ ] Verify effective hit area, label/body alignment, native keyboard and
      visible focus inside a scroller and beneath sticky headings. Check
      indicators in forced colors, print and RTL with numeric headings.
- [ ] Verify native table/header associations and announced sort state with
      named browser and assistive-technology versions; source and axe alone
      do not establish that result.
- [ ] Add native examples to `docs/src/pages/content/table.md` and
      explain application state ownership in `docs/src/pages/patterns/data-table.md`.
      Record class collisions in `docs/src/pages/upgrading.md`.

Acceptance status, 2026-11-13: covered by `tests/table-sort.spec.js` and
the sticky tests in three engines; documented in Table, the Data table
pattern (whose demo now uses `.sortable` and `.sort`) and Upgrading. Not
run: announced sort state with a named screen reader.

## Migration

| Existing use | Action when implemented |
| --- | --- |
| Existing `.sortable` table with `.sort` header controls | Review new presentation or rename conflicting classes |
| Ordinary table/button or application sorting logic | No change required |

## Decisions recorded before source, 2026-11-13

- **Geometry.** Each mark is a `0.4375em` square drawn by two
  `--cirth-border-width-2` borders in `currentColor` and turned 45°: an
  up chevron (top and left borders) and a down chevron (bottom and right).
  Physical borders, because the marks point along the block axis and must
  not mirror in RTL. They sit centred in the control's inline-end padding
  (`--cirth-spacing / 2` from the end, `0.375` spacing in compact), so the
  label keeps the cell's inset on both sides and a `.numeric` label in a
  frame still ends where its numbers end.
- **States.** Neutral (no `aria-sort`, or `none`): both chevrons, `0.8` of a
  mark apart. `ascending`: the up chevron alone, optically centred.
  `descending`: the down chevron alone. `other`: a `0.5em` horizontal bar.
  A first capture at `0.375em` with the pair `0.4` apart read as a filled
  diamond at 1×; the larger mark and gap separate the two at 1× and 2×.
- **Control.** The heading's padding moves to the control, which is a
  column flex box centred on the 44px floor (`min-block-size` and
  `min-inline-size`), so the label inherits the heading's text alignment.
  Rest is transparent; hover adds `--cirth-secondary-surface` and an
  underline (the underline survives forced colours); active
  `--cirth-secondary-surface-active`; disabled the disabled ink. The focus
  ring is inset by its own width, so a scroller or a sticky head never cuts
  it. No press movement.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The four states are distinct by shape at 1× and 2× | Captures of a sortable table, default light and dark | Prototype build, Chromium 149.0.7827.55, 2026-11-13 | Verified (prototype; visual inspection) |
| `0.375em` marks with a `0.4` gap separate the neutral pair | Read as one filled diamond | Same | Invalid |

## Open questions

Closed 2026-11-13: geometry recorded above.
