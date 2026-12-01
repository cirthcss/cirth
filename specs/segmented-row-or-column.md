# Segmented groups in one row or one column

| | |
| --- | --- |
| Issue | None yet: UX/UI audit of 2026-11-08, item R3 (audit); follows [segmented radio](segmented-radio.md) |
| Status | Branch implementation in `392b87aca`; unreleased. Dated sections retain their historical implementation and verification state. The thresholds (`n × 6.5rem`, `n × 7.5rem`) and the joined segments with their radio dots are superseded by [choice presentation and motion](choice-presentation-and-motion.md) (2026-11-16): `n × 6rem` and `n × 6.5rem` for n rendered options, a track drawn by the options. The wrapping recipe below no longer gives a usable group with that track (wrapped lines lose their ends and radii); `container-type: normal` keeps a row instead. The `break-word` decision below, and the promise to break a label inside a word only when that word is longer than its segment, now hold only for a group set to `container-type: normal`: a group that can become a column breaks a word that does not fit with `anywhere` (choice presentation and motion, Decisions) |
| Baseline | `aa3c8e988869be04d39fc0b4116fe295cc2b07db` on `docs/recipes-page`, package `@cirthcss/cirth` 0.17.0 |
| Breaking | Yes, in layout: the group no longer wraps; narrower than a width set by its number of options it becomes one column. The fieldset's box is as wide as its container |

A segmented group used to wrap like text. At 390 and 320px the Recipes
filter broke into steps: segments of different widths on several lines, the
outer corners of the first and last segment kept where they no longer were
corners, and every line after the first shifted 1px left. No CSS can tell a
wrapped line, so a multi-line joined group cannot get its corners right.
After this change a group is either one row, its four outer corners
rounded, or one column of equal segments, its top and bottom corners
rounded. The width of the group itself decides, not the viewport's.

## Contract

After this lands, a `fieldset.segmented` in the class builds:

- is a query container (`container: cirth-segmented / inline-size`) and a
  grid. It is as wide as its container; its legend stays above the
  segments, as before.
- lays its segments out in one row, at their own widths from the inline
  start, while it is at least as wide as its threshold: `n × 6.5rem` for two
  or three options, `n × 7.5rem` from four, where `n` is its number of
  options (more than eight count as eight). In the row a segment can narrow
  to fit and wraps its label between words; its radio keeps its size.
- below that width lays them out in one column: every segment as wide as
  the widest, joined vertically, the first one's top corners and the last
  one's bottom corners rounded.
- keeps a definite intrinsic width equal to its threshold
  (`contain-intrinsic-inline-size`), so in a flex row, a table cell or
  another box sized by its content it still lays out as a row and does not
  collapse. Its width is `auto`: in block flow as wide as its container.
- keeps everything [segmented radio](segmented-radio.md) promises: native
  radios with their dot, the legend as the group's name, arrow keys,
  submission, the 44px floor, the focus ring around the segment, the
  disabled look, right-to-left order.
- breaks a label inside a word only when that single word is longer than
  its segment.

It does **not** promise:

- that a row fits. The thresholds assume labels of one or two short words;
  longer labels narrow and wrap inside their segments above it. Put long or
  many options in a column of radios or a `select`;
- a narrow table. In a table cell the intrinsic width is also the cell's
  minimum, so a table without `.overflow-auto` that holds a segmented group
  can widen the page on a phone (452px at 390px for three options). The
  previous wrapping group shrank to its longest label;
- the old wrapping. To get it back: `fieldset.segmented { display: flex; flex-wrap: wrap; width: fit-content; container-type: normal; contain-intrinsic-inline-size: none; }`.

## Evidence ledger

Fixtures `/private/tmp/cirth-afr-2026-11-08/fx/current/segmented.html`,
`fx/proto/segmented.html`, `fx/proto/segmented-x.html` (temporary), over
`dist/cirth.min.css` SHA-256 `39cd5b36…`, Chromium 149.0.7827.55.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The group breaks into steps at 390 and 320px | Five options at 320px: four lines; lines after the first start at x=15 instead of 16; only the first and last segment rounded; adjacent lines draw two borders | `fx/current/segmented.html`, `seg-5`, `seg-it`, `seg-7`, `seg-card` | Verified |
| Filling the lines keeps two outer corners square | Prototype `s1`: rounded top-left and bottom-right only, dividers staggered between lines | `fx/proto/segmented.html`; UX review | Reported |
| A scrolling row hides the chosen option | Prototype `s3`: "Application UI" cut to "Ap" at 320px; the ring needs 5px with Material | Same; UX and accessibility reviews | Reported |
| A viewport breakpoint misses narrow containers | Prototype `s9` stacks only under 30rem of viewport; a 309px card at 1440px still wraps | Same; UX review | Reported |
| Row or column by the group's own width never overflows | Prototype `sx` at 1440/768/560/480/390/320px: 2, 3, 5 and 7 options, Italian labels, a 309px card, a `.row`: one row or one column, no overflow | `fx/proto/segmented-x.html`; unlayered prototype | Reported |
| A size container collapses in a box sized by its content | The same prototype in a flex row, a table cell and an inline block became one column at 1440px | Same | Reported |

Implementation results, 2026-11-08, over `dist/cirth.min.css` SHA-256 `a2bcbbd18b1ddb42112022f7e2033dac4ddc80074a9d2b39a0791096b355d20b` built in the isolated
copy `/private/tmp/cirth-afr-2026-11-08/work` (temporary) from the working
tree; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5. The full behavior
suite as CI runs it (`--retries=2`): 3,120 passed, 0 failed, 22 flaky (every
first failure a timeout, under a load average of 23), 18 skipped; `check:a11y`
reports no new WCAG 2.0–2.2 A/AA violation over 129 pages, four themes and
three modes.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| One row at 1280px, one column at 390 and 320px for five and seven options | Four outer corners rounded in the row; in the column equal widths, shared borders, corners on the ends only; no document overflow | `tests/segmented.spec.js`, three engines | Verified |
| Three short options stay a row at 390px | The Checkbox page's demo: one row, 326px stage; a column at 320px | Same file; the built page, Chromium | Verified |
| A row in a flex row and a table cell | One row, the button beside the group at 1440px | Same file; `fx/after/segmented.html`, `s-flex` | Verified |
| A table without a wrapper holding a group widens a phone page | 452px document at 390 and 320px | `fx/after/segmented.html`, `s-cell`, Chromium | Verified |
| A row narrowed above its threshold keeps words and radios whole | Recipes filter at 700px: labels wrap at spaces and the hyphen; every radio square within 0.5px; no overflow | Same spec file, three engines | Verified |
| Keyboard, submission, ring and right to left in the column | Arrow keys select, the form submits the value, the focused segment draws a solid ring; right to left keeps the corners | Same spec file | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| One row or one column | UX review | Four rounded corners, or a column whose corners are known; no multi-line joined group |
| Decided by the group's width | Library principle ([grid-and-row](grid-and-row.md)) | A segmented group in a card or a sidebar narrows like one on a phone |
| Threshold `n × 6.5rem` up to three options, `n × 7.5rem` from four, counted with `:has()` | Measurements; final UX review | The Checkbox page's three options (278px) stay a row in a 326px stage at 390px; at 7.5rem from four, the Recipes filter keeps every word whole above its threshold |
| Superseded: `n × 7rem` for every count | First implementation | It made the three-option demo a column at 390px, where the row fitted |
| Labels wrap with `break-word`, radios do not shrink | Final UX review | `anywhere` let a row narrowed above its threshold break "Marketing" and "Application" inside the word; a narrowed label squeezed its radio into an oval |
| Intrinsic width equal to the threshold | Prototype collapse | Keeps the row in toolbars and cells; the box can be a few rem wider than the labels |
| Rejected: wrapping that fills lines (`s1`), scrolling (`s3`), a viewport breakpoint (`s9`) | Rendered comparison; reviews | See the ledger |
| Rejected: a JavaScript menu | Prompt | The group must stay a radio group |

## Acceptance

- [x] `tests/segmented.spec.js`: the existing contract in three engines; row
      at 1280px; column at 320px for 3, 5 and 7 options with corners on the
      first and last only; one row for 3 short options at 390px; no overflow
      of the document or of a label; a row in a flex row and in a table
      cell; keyboard, submission and the focus ring in the column.
- [x] The Checkbox, radio and switch page and Upgrading describe it; the
      Recipes filter uses it unchanged.

## Migration

| If you | Then |
| --- | --- |
| Relied on segments wrapping | `fieldset.segmented { display: flex; flex-wrap: wrap; width: fit-content; container-type: normal; contain-intrinsic-inline-size: none; }` |
| Styled the fieldset's box (background, border) | It is now as wide as its container in block flow; give it its own width, knowing that under the threshold the segments become a column |
| Put a segmented group in a table cell | Wrap the table in `.overflow-auto`, or the cell keeps the group's threshold as its minimum width |
