# Checkbox-selected table rows

| | |
| --- | --- |
| Issue | gh#148; hover guidance remains separate in gh#116 |
| Status | Decisions recorded 2026-11-13 before source; branch implementation in the working tree of `docs/recipes-page` over `b75dec5cc`, committed in `7dff80b0d`, unreleased; table gate removed 2026-11-14 (also in `7dff80b0d`) |
| Baseline | `b75dec5cc` on `docs/recipes-page`, package 0.17.0; source inspection only |
| Breaking | Additive opt-in; existing `.selectable` tables with `.selection` cells may collide |
| Depends on | [Table presentation](table-presentation.md), [action bar](action-bar.md) for bulk commands |

## Implemented direction, 2026-11-14

Implemented 2026-11-14 in the working tree over `b75dec5cc`, uncommitted:
the `.selectable` gate is removed. The cell is the only opt-in,
`:is(thead, tbody, tfoot) > tr > :is(th, td).selection`, and the tint reads
`tbody > tr:has(> td.selection > label > [type="checkbox"]:checked)`; child
combinators keep nested tables and data checkboxes out. See [native defaults and API reduction](native-defaults-and-api-reduction.md)
(decision 5).

The rules and acceptance below are the earlier candidate, kept as history;
where they differ, the reduction spec owns the current clause. Their
Verified/Reported/Invalid evidence keeps its original scope and artifact.

Give explicitly selected records a quiet surface and retain the checkbox as
the non-color selection signal. Only the checkbox selects a record. The
application owns select-all, mixed state, counts and bulk-action availability.

## Contract

- Class builds only: `table.selectable` recognizes a body row's direct
  `td.selection > label > input[type="checkbox"]` as its selection source.
  A nested table, checkbox in a data cell or a header select-all control
  cannot select that row. Use one selection cell per data row.
- The native checkbox's `:checked` state is the only visual state source;
  matching is scoped through direct body-row/cell relationships. Do not
  require duplicated classes or `aria-selected` on native rows.
- A checked row paints a tint of the accent across its data cells,
  `color-mix(in oklab, var(--cirth-primary) 8%, var(--cirth-surface))`
  over the surface the row sits on (decided 2026-11-13, below; the
  selected-option surface first proposed here failed link contrast).
  This replaces stripe fill on that row; unselected stripes remain. Body
  text, row-head ink, links, validity states and focus retain their roles
  and contrast. Hover cannot remove or replace selection indication.
- `.selection` cells have content-sized width, natural alignment and a
  label target at least 44px in both axes, including `.compact`. The input
  keeps Cirth's existing mark, checked, indeterminate, disabled and focus
  treatment. The label supplies a row-specific name without enlarging the
  whole row's click target. The selected checkbox stays visible in print
  with backgrounds disabled and in forced colors; the tint is supplementary.
- A disabled checked row stays visibly selected but is not operable. A
  row checkbox's indeterminate state does not mean the row is selected;
  checked state still decides. The header checkbox can be indeterminate,
  set through its native DOM property by the application; CSS cannot set it.
- Bulk actions reuse `.toolbar` and `.actions` outside the table and
  scroller. The application controls whether they are shown or enabled and
  announces count/state changes when needed. Cirth neither counts rows nor
  moves focus when a selection changes.
- Preserve native Tab/Space and form submission. No row cursor, row click,
  implicit grid semantics, drag selection or keyboard interception.

```html
<div class="overflow-auto" tabindex="0" role="region" aria-labelledby="selection-caption">
  <table class="selectable striped">
    <caption id="selection-caption">Records available for selection</caption>
    <thead><tr><th scope="col">Select</th><th scope="col">Name</th></tr></thead>
    <tbody>
      <tr>
        <td class="selection"><label>
          <input type="checkbox" name="record" value="first" checked>
          <span class="sr-only">Select First record</span>
        </label></td>
        <th scope="row">First record</th>
      </tr>
    </tbody>
  </table>
</div>
```

The example is a native selection specimen. A working bulk form must enclose
the checkboxes or associate them with its `form` ID; the application supplies
the actual command. Document select-all only with working application
behavior or a clearly identified mixed-state specimen.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Tables currently style stripe fills but have no selected-row contract | Source inspected | `src/content/_table.scss` at `b75dec5cc`, package 0.17.0; `rg -n 'striped|selectable|selection' src/content/_table.scss`, 2026-11-13 | Verified |
| The proposed state ownership and bulk-action reuse match the issue | Cirth gh#148 read with `gh issue view 148`, 2026-11-13 | Proposal only; contrast and composition not rendered | Reported |

### Implementation results, 2026-11-13

Over the working tree over `b75dec5cc` (uncommitted), package `@cirthcss/cirth` 0.17.0, `dist/cirth.min.css` SHA-256 `173a37b8661b90513451a7e46a4178365dbddb3da27dacccc796a11ffeb6270c` (`dist/cirth.css` `f31352a9…`), built in an isolated copy; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 (Playwright 1.61.1, macOS 26.7.1).

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Only a checked checkbox in the row's `.selection` cell tints it; disabled checked stays tinted; indeterminate unchecked, a data-cell checkbox, a checked select-all and a nested table's checkbox do not | `tests/table-selection.spec.js` | Three engines | Verified |
| Label click and Space toggle the tint; a disabled box does not change; clicking the row's text does nothing; the form submits the checked values | Same file | Three engines | Verified |
| The label is at least 44px both ways, compact too; the column is the label's width; the checkbox keeps its 24px box with no margin | Same file | Three engines | Verified |
| Every text role (ink, strong ink, link, visited link, muted) keeps 4.5:1 on the tint, four presets × two schemes, on the canvas and in a card | Same file | Three engines | Verified |
| With `prefers-contrast: more` the lowest of those ratios is 7.4:1 | Fixture over this artifact | Chromium 149.0.7827.55 | Verified |
| A field in a selected row paints the tint; the checkbox keeps a solid border in forced colours and prints with `print-color-adjust: exact` and its mark | Same file | Three engines | Verified |
| No row cursor, ARIA grid or `aria-selected` | Same file | Three engines | Verified |

| Full behavior suite on this artifact | `playwright test --config=playwright.behavior.config.js --workers=6`: 3,673 passed, 27 skipped, 3 failed, the three engines' copy of the Recipes preview check in `tests/docs-recipes.spec.js`, stale because the stylesheet changed. After `scripts/capture-recipes.js` regenerated the previews, that file passed 78 of 78 (27 skipped) | Same | Verified |
| Announced sort and selection state in a screen reader | Not run: no assistive technology was driven in this change; native semantics were checked through the accessibility tree (roles, names, `aria-sort`) only | — | Reported (not established) |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Ship a narrow checkbox opt-in | Design | The selected state is common and can derive from native state in CSS |
| Explicit selection cell and native label | Scope and target size | Avoid treating a boolean data field or a nested checkbox as row selection |
| Reject `aria-selected` and whole-row clicking | Semantics | Appearance does not justify a new widget or interaction model |
| Reuse the general action bar | gh#146/148 | Bulk actions need the same start/end layout as other commands |

## Acceptance

- [ ] Apply the [shared matrix](table-presentation.md#acceptance); add
      `tests/table-selection.spec.js` for native toggling, disabled checked,
      mixed header state, nested tables, unrelated data checkboxes and
      submitted values. Test `.striped.controls.compact` composition.
- [ ] Measure the label target and row tint/text contrast in every preset,
      surface and scheme; verify checkbox focus and a selected row with
      backgrounds removed, forced colors and print.
- [ ] Verify select-all and counts in the application example without
      asserting that Cirth owns that behavior; no inert bulk command in a
      purportedly working example. Screen-reader results need named versions.
- [ ] Update `docs/src/pages/content/table.md`,
      `docs/src/pages/patterns/data-table.md` and `docs/src/pages/upgrading.md`.

Acceptance status, 2026-11-13: covered by `tests/table-selection.spec.js`
in three engines, with contrast in four presets and two schemes;
documented in Table, the Data table pattern and Upgrading. The select-all
and count behaviour is documented as application work; no example claims
it. Not run: a named screen reader.

## Migration

| Existing use | Action when implemented |
| --- | --- |
| `.selectable` table using `.selection` cells | Review collision and native checkbox structure |
| Plain table or checkbox data column | No change outside the explicit selection anatomy |

## Decisions recorded before source, 2026-11-13

**The selected-option surface fails; the tint is the accent at 8% over the
row's surface.** The contract's text that names
`--cirth-form-element-selected-background-color` is replaced by
`color-mix(in oklab, var(--cirth-primary) 8%, var(--cirth-surface))`.

Measured as WCAG contrast of each text role on the tint, converted through
a canvas in Chromium 149.0.7827.55, four presets × two schemes, on the
canvas and on the raised card level:

| Candidate | Lowest text contrast | Where it fails |
| --- | --- | --- |
| Selected-option surface | 3.14:1 | Visited links in dark (Default and Plain 4.15, Metro 4.19, Material 3.14); links in Plain light 4.38 |
| Recessed surface | 4.66:1 | Distinction from the canvas in dark only 1.04–1.05:1 |
| Ink 6% over the surface | 4.70:1 | None; neutral like the stripe |
| Accent 8% over the surface | 4.72:1 | None; differs from the stripe in hue as well |

The accent mix was chosen: it passes every role, follows any surface level
because it mixes with the inherited one, and reads as selection beside a
neutral stripe. The checkbox remains the non-colour signal.

A custom property cannot read its own inherited value, so the row rebinds
the existing surface slot `--cirth-background-color` to the tint and its
cells paint it and set it as their `--cirth-surface`, so a field in a
selected row paints the tint. No token is added.

The label is a flex line at least 44px in both axes, padded inline like a
cell (compact: 0.75 spacing), with the hanging indent of option labels
reset. The `.selection` cell has zero padding and a zero inline size, so
its column takes the label's width.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The selected-option surface keeps every text role at 4.5:1 | Lowest 3.14:1 (Material dark, visited link) | Baseline `445e6242…`, 2026-11-13 | Invalid |
| Accent 8% keeps every role at 4.5:1 on canvas and raised | Lowest 4.72:1 (Plain light, link on canvas); 4.74:1 as built in a card | Candidate computation and prototype build, Chromium 149.0.7827.55 | Verified (prototype) |

## Open questions

Closed 2026-11-13: tint replaced as recorded above.
