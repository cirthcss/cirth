# Density and metrics

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 1; maintainer decisions of 2026-12-01 and 2026-12-06 |
| Status | Implementation in progress in the working tree, 2026-12-09 (phase 3, uncommitted; the review fix pass of 2026-12-08 applied); D15 and D16 decided by the maintainer on 2026-12-10 (open questions 3 and 4); Draft of 2026-12-06 below |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes: text, control, row, badge, mark, card inset and navigation sizes change; card bands, column heads, label gaps and the weight of buttons, labels, badges, column heads and navigation links change; the tokens in the table below change value; two heading tokens are added; the 44px floor moves under `any-pointer: coarse` |
| Related / supersedes | Revises the sizes of [default theme refresh](default-theme-refresh.md), [typographic roles](typographic-roles.md), [nav-link target size](nav-link-target-size.md), [table controls](table-controls.md) (44px cells); branch †: the thresholds of [choice presentation and motion](choice-presentation-and-motion.md) and [segmented row or column](segmented-row-or-column.md), the rows of [table presentation](table-presentation.md), [compact tables](compact-tables.md), [selected table rows](selected-table-rows.md), [sortable table headers](sortable-table-headers.md), [table code cells](table-code-cells.md), the geometry of [passive badges](passive-badges.md) |

Cirth's interface moves from reading density to application density:
14px text on a 20px line, running text included; 36px controls; table rows
of 40px; 44px targets on any device with a coarse pointer. Padding and gaps
inside a component follow its text size by formula instead of fixed rem
values. If you build application screens, everything becomes denser; if
you publish text pages, load the editorial layer
([spec 6](editorial-layer.md)), which restores the reading sizes through
the tokens below.

## Scope and API review

Outcome: **Native default**, with a **justified core extension** of two
heading tokens.

The need is the application screen the maintainer chose as the visual
target (variant C, layered, recorded in
[application-first direction](application-first-direction.md#target)): forms, a
dense table, toolbars, menus and dialogs, where 44px controls, 16px text
and 49px rows make a tool read like a document (design review, 2026-12-01).

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| New token values and a padding formula | The target reaches 36px controls and 40px rows by overriding tokens and a few rules (`target/common.css`, spec 1 blocks) | **Chosen** |
| A density class (`.dense`) or a "compact" preset | A second density doubles every size test; a preset cannot change the `height` fixed in rules (`src/forms/_basics.scss`) or the 2.75rem floor compiled into `$control-block-size` | Rejected |
| Root font size at 87.5% | Shrinks every rem token with the text (gutters, 0.875px borders, radii) and overrides the reader's own root size | Rejected |
| A separate token for control text, so running text can differ | The maintainer set running text to 14px too; one token is enough, and under the editorial layer controls grow with the text | Rejected |
| Heading sizes on the existing ladder steps | The application sizes (22px, 15px) are not ladder steps, and changing the ladder would move every other reader of it | Rejected; two role tokens instead |

API cost: two tokens added, `--cirth-h1-font-size` and
`--cirth-h2-font-size` (the sizes of h3 to h6 are open question 1, and
take tokens if the editorial preset must restore today's ladder). Selector cost:
the fixed `height` of fields becomes the formula, and the dropdown
trigger's a `min-block-size`;
`$control-block-size` loses its 2.75rem floor in its 13 uses
(`src/forms/_basics.scss`, `_input-range.scss`, `_segmented.scss`,
`src/layout/_actions.scss`, `src/content/_table.scss`, `_button.scss`,
`src/components/_card.scss`, `_dropdown.scss`, `_modal.scss`, through
`src/helpers/_metrics.scss`); the coarse value arrives through the spacing
token. Design tokens (DTCG) export: `form-element-spacing-vertical`,
`form-element-spacing-horizontal` and `nav-link-spacing-vertical` become
`em`, `lh` and `cap` formulas and `line-height` a `calc()` ratio, which
`scripts/lib/tokens.js` cannot type: the four are listed as
`unrepresented` with their CSS (`dist/tokens/light.tokens.json`, built
2026-12-09), and `check:tokens` no longer measures them. Test cost:
up to 27 test files assert 44px or 2.75rem and are reviewed. Documentation
cost: Foundations (density), every component page with a size, Upgrading.

## Contract

### Tokens

| Token | Today | Applications | Read by |
| --- | --- | --- | --- |
| `--cirth-font-size-md` | 1rem | 0.875rem | body text, controls, fields, table cells |
| `--cirth-line-height` | 1.5 | `calc(20 / 14)` | body text, controls |
| `--cirth-h1-font-size` (new) | | 1.375rem, line ratio 1.27 | `h1` |
| `--cirth-h2-font-size` (new) | | 0.9375rem, line ratio 1.47 | `h2`, card and dialog titles |
| `--cirth-meta-font-size` | 0.8125rem | 0.75rem | column heads, help text |
| `--cirth-label-font-size` | 0.875rem | 0.8125rem | field labels |
| `--cirth-form-element-spacing-vertical` | 0.5rem | `0.5em`; under `any-pointer: coarse`, `calc((2.75rem - 1lh) / 2 - var(--cirth-border-width))` | controls |
| `--cirth-form-element-spacing-horizontal` | 1rem | `calc(var(--cirth-form-element-spacing-vertical) + (1lh - 1cap) * 0.5)` | controls |
| `--cirth-nav-link-spacing-vertical` | 0.5rem | `calc((2rem - 1lh) / 2)`; coarse `calc((2.75rem - 1lh) / 2)`; a navigation link takes its 2px bottom edge out of its bottom padding, and a stacked navigation's item takes the link's padding, so rows tile | navigation, pagination, dropdown rows |
| `--cirth-block-spacing-vertical` / `-horizontal`, set on the card rule | `--cirth-space-6` (24px) | `--cirth-space-4` (16px) | card and dialog insets |
| `--cirth-flow-line` | 8px | 8px, unchanged | |

Line heights of headings are unitless ratios, so they follow a reader's
minimum font size.

### Text

- Interface and running text: 14px on a 20px line. The root size stays
  100%, so rem tokens and the reader's preference are untouched.
- Headings: h1 22px on 28px, h2 15px on 22px (a card or dialog title),
  h3 14px, h4 13px, h5 and h6 12px (the md, label and meta sizes), so no
  title exceeds h2. Today h3 and h4 are 20px and 18px. **Amended
  2026-12-17** (question 1): one token a level, `--cirth-h1-font-size` to
  `--cirth-h6-font-size`, so a preset sets its own ladder; at application
  density 24px on 30px, 18px on 24px, 16px, 14px, 13px and 12px; the
  editorial layer widens it (spec 6). **Amended 2026-12-18**: the ladder
  recalls a major second (1.125) from h6, the size of running text, up to
  h1, rounded to eighths of a rem: 26px on 32px, 22px on 28px, 20, 18, 16
  and 14px (h6 at 14px confirmed by the maintainer, 2026-12-18).
- Running text takes the md step from `body` (from the scope root in a
  scoped build); the document root stays at `--cirth-font-size` (100%).
- Field text: 14px; **at least 16px under `@media (any-pointer: coarse)`**,
  because iOS zooms into a focused field below 16px. The library floors it
  at 16px for every pointer today (`src/forms/_basics.scss`).

### Controls

- Height = one line + 2 × vertical padding + 2 × border: 20 + 14 + 2 =
  **36px**; under `any-pointer: coarse`, **44px**, side padding 16px.
- Side padding 12px at 14px: the vertical padding plus half the space the
  line leaves above the capitals. It is rounded to the pixel with
  `round()` inside `@supports (width: round(1px, 1px))`; in Chromium 123
  and 124, which the floor includes, it stays unrounded (12.1px).
- Buttons and `.group` buttons stop rebinding the side padding to 16px and
  32px.
- A one-line field's `height` is the formula above, so it follows its
  text; the dropdown trigger, whose label can wrap, takes it as
  `min-block-size`.
- An accordion's summary is its line and 8px above and below, a
  control's height; under `any-pointer: coarse` a 44px row with its text
  in the middle. A summary with a role keeps its role's padding.
- Spacing inside a component (icon gaps, badge padding) in steps of 0.25em
  of the component's own text.

### Targets that are not controls

| Target | Fine pointer | Any coarse pointer |
| --- | --- | --- |
| Navigation link, breadcrumb link, pagination link, dropdown row | 32px | 44px; a navbar's and a breadcrumb's items grow to hold the row, so wrapped rows tile |
| Segmented option (inside the 1px track) | 34px | 44px |
| Choice label (checkbox, radio, switch), wrapping its control or right after it | a 24px row, its line and 2px above and below; two options keep 8px between their lines, 4px of it margin (WCAG 2.5.8 by size, whatever wraps the option); options one per list item alike; alone in a table cell or a navigation item, the label reaches into the cell's or the item's padding, so the row keeps its height | 44px rows that tile, no margin; alone in a cell or an item, a 44px target inside the row |
| Selection cell label | the row, 31px (row 32px; amended 2026-12-17, was 39px in a 40px row) | 44px (row 45px) |
| Link in a row head (`tbody th a`), which opens its record | its text | a target 44px tall around it, without moving the layout and never over a neighbouring control: the extension stays inside its row (45px under any coarse pointer), and inside a compact row it stops short of the row's edges |

**No dead space inside one control.** A list whose items read as one
control (a stacked navigation, the rows of a menu, a pagination, a
segmented choice) leaves no pixel between its items that belongs to no
item. A pointer moving from one item to the next never leaves them, so the
hover does not flicker, and a press between two items activates one of
them. Where such a list keeps a visual gap between its items (2px in a
stacked navigation, 4px in a pagination), the gap belongs to the item after
it: every item but the first extends its hit area over the gap before it
with a transparent `::before`, as wide as the item and exactly as tall (or
wide, in a row) as the gap, which paints nothing. Today's library tiles
these items edge to edge and has no such space; variant C adds the gaps
(D18). The rule does not cover separate controls (the buttons of
`.actions`, the groups of a `.toolbar`, the cards of a `.grid`) or a
breadcrumb, whose separators stand between different destinations.

### Marks, badges, tables, dialogs

- Checkbox and radio marks: a 16px visible mark, the 1.5em box at a 5/6rem
  font size (20px) minus its 2px clear band on each side. The band and the
  mark's margin are in rem, whole pixels, because engines round a
  fractional border down; a label's hanging indent is the box, the margin
  and a quarter of the label's em. The switch is 18px tall (at 12px).
- A control in a navigation is the control height, as anywhere else: the
  40px band of the navigation's own floor goes away.
- ~~In a compact table the selection label keeps the control height, not
  the 40px row's.~~ Withdrawn 2026-12-17 with `.compact`.
- Badges: 12px text on a 16px line, 1px vertical padding, side padding
  `py + (1lh − 1cap) / 2 + r × (1 − π/4) × r/R` (extra space beside the
  rounded end; `r` the radius, `R` half the height): 20px tall, 6.9px
  sides. In a table cell a badge aligns to the top of the line, so it adds
  no height (D9).
- Table cells: `padding-block: calc((2.5rem - 1lh - 1px) / 2)` →
  **40px rows**, 45px under `any-pointer: coarse`; side padding 12px, the first and last cells on the card's
  16px inner edge; in a region that scrolls (`.overflow-auto > table`) a
  cell keeps one line. The selection cell label fills the row and reaches
  the card's edge (D10). **Amended 2026-12-17** (question 2): the row is a
  token, `--cirth-table-row-height`, its rule included, **32px** at
  application density (the editorial layer gives it more, about 40px);
  `padding-block: calc((var(--cirth-table-row-height) - 1lh - 1px) / 2)`,
  at least 45px under `any-pointer: coarse`. Column heads are a band 4px
  under a row (28px). `table.compact` is removed: the row height is the
  one density knob. The selection label is as tall as the row and reaches
  30px past the container's inner edge, so 24px stand between the mark and
  the record's name under any pointer (question 5). **Amended 2026-12-24**
  (maintainer, Proposal B1): blanket `white-space: nowrap` on `tbody td`
  clipped descriptive cells in web apps and prose reference tables in the
  documentation on desktop and created multi-screen horizontal strips on
  mobile. Inside a scrolling wrapper (`.overflow-auto > table` and
  `figure:has(> table)`), `white-space: var(--cirth-table-head-white-space)`
  (`nowrap` in core; `normal` in `.editorial` and `@media print`) applies
  only to column headers (`thead :is(th, td)`) and row identifiers
  (`tbody > tr > th`, excluding cells holding `code` or `samp`). Body
  `tbody td` cells wrap normally (`white-space: normal`), while `.numeric`,
  `.selection`, `.badge` and `select` keep their own constraints. Row
  identifiers read `--cirth-table-row-head-min-width` (`10rem` / 160px in
  core, `7.5rem` / 120px in `.editorial`), and a row head holding code
  takes `max(var(--cirth-table-row-head-min-width), 8.5rem)`.
- Cards and dialogs: 16px inset.
- Dialog close button: as tall as a control and centred on the title's
  line box (D8).

### Metrics inside components

Values of variant C (`target/common.css`) that the tokens above do not
carry, each adopted:

| Element | Variant C | Today | Expressed as |
| --- | --- | --- | --- |
| Card header and footer bands | 12px block padding | 8px with the 16px inset (`src/components/_card.scss`) | three quarters of the card's block inset |
| Table column heads | 36px row, meta size, medium weight, 0.01em tracking | 40px, the body cells' formula | `padding-block: calc((2.25rem - 1lh - 1px) / 2)`; amended 2026-12-17: a band 4px under the row token (28px) |
| Field label to its field; help text below a field | 6px; help text 12px on a 16px line | 8px (`src/forms/_basics.scss`) | `0.375rem`; help text at the meta size |
| Weight of buttons, field labels, badges, column heads and navigation links | medium | regular | `--cirth-font-weight-medium` |
| `legend` | label size, semibold, 4px above the first field | 14px, the title weight | `--cirth-label-font-size`, `--cirth-font-weight-semibold` |
| Subtitle of a card: a paragraph right after the heading in the card's header | muted, 2px under the title | the body ink, about 6px under it | `margin-top: 0.125rem`, `--cirth-muted-color`; `hgroup > p` stays muted as before |
| Metadata in a row head (`tbody th small`): a version, an email, an ID | muted, 12px, 4px after the name | the head's ink and weight at 0.875em | `--cirth-muted-color`, `--cirth-meta-font-size`, `margin-inline-start: var(--cirth-space-1)` |

Two corrections of variant C were decided by the maintainer on
2026-12-10, after their first implementations were reverted (each traded
one defect for another):

- **D15.** Choice labels keep their natural distance from their own mark,
  so beside a switch they stand on two axes, as in C. A switch is a
  setting that acts at once and a checkbox a selection: the documentation
  puts a switch in a group of its own instead of correcting the axis in
  CSS (open question 4, alternatives (c) and (d)).
- **D16.** A table's spare width goes first to its row head, the first
  `tbody th` of each row, up to 30% of the table; the engine spreads the
  rest. A percentage column takes its share before the others grow; it is
  wider only where its content cannot break narrower. So a long name wraps
  within its 30%, where the engine alone gave it about half the table on
  one line, and the values keep one line each; in a region that scrolls,
  where every cell keeps one line, the name keeps its width. A percentage
  minimum would keep it whole everywhere, but Chromium 149 and WebKit 26.5
  ignore `min-inline-size` in percent on a cell (Firefox 151 honours it).
  A start-aligned cell after a
  `.numeric` one keeps twice the cell's start padding (24px at the
  default, in a compact table too), so the numbers' end edge and the next
  column's start edge do not read as one column (open question 3,
  alternative (d) and the padding).

The current navigation item and the current page are semibold
([navigation and links](navigation-and-links.md),
[application patterns](application-patterns.md)).

### Segmented

The thresholds that turn a group into a column (`6rem` and `6.5rem` per
option today) are measured again at 14px with the system font and with
DejaVu Sans (the CI's `system-ui`), and replaced by the smallest widths
that keep whole words. In a `.toolbar` the group takes its options' width
with the documented `container-type: normal`; a group in a form gets no
spacing between its options from form rules.

Amended 2026-12-19 (maintainer): the thresholds, 80px and 88px an option
at 14px, are written in em of the group, the query container, so they
follow its text under the editorial layer or another base; rem broke words
at 16px ([base size](base-size.md), evidence ledger).

### Not promised

- No density switch: one density, plus touch sizes.
- A laptop with a touch screen gets touch sizes even when used with a
  mouse; `(pointer: fine) and (any-pointer: coarse)` can single it out
  later.
- Under the editorial layer, controls follow its 16px text: about 42px.
- The dialog's close button is centred for the h2's line ratio, 22/15,
  written in its rule (D8): a theme that changes that ratio moves it.
- `--cirth-font-size-md` now equals `--cirth-font-size-sm` (0.875rem):
  the ladder keeps both names, and [spec 6](editorial-layer.md) restores
  md to 1rem for text.
- Under any coarse pointer a field's side padding is about 15px, the
  formula at its 16px text, against 16px on a button.

## Evidence ledger

Target values: variant C (`layered-*`) measurements recorded in
[application-first direction](application-first-direction.md#target),
measured 2026-12-05 on `dist/cirth.css` built from the
`src/` of `2b04d6433` (identical at `dd2799b1f`) plus the target CSS,
Chromium 149.0.7827.55, and reproduced from a clean copy the same day.
Today's values: `tools/measure-current.cjs`, 2026-12-04, three engines.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Text 14/20px, controls 36px with 7 × 12px padding, fields 36px, rows 40px, badges 20px, navigation links 32px, segmented options 34px with a fine pointer | `layered-light-1440` geometry | Chromium 149, 2026-12-05 | Verified (Chromium only) |
| 44px targets and rows of 45px under touch emulation | `layered-light-390` and `layered-light-1440-coarse`; the target uses `pointer: coarse` for heights, and touch emulation matches both `pointer` and `any-pointer` | Chromium 149, 2026-12-05 | Verified for emulated touch (Chromium only) |
| The same sizes for `(pointer: fine) and (any-pointer: coarse)` | Not measured: the hybrid case cannot be emulated by touch emulation alone | None | Reported |
| A link in a table cell gets a 44px target under touch emulation | `elementFromPoint` hits the link 21px above and below its centre; the row stays 45px | `tools/check-corrections.cjs`, Chromium 149, 2026-12-05 | Verified (Chromium only) |
| The extended target of a link does not take taps from its neighbours | Not measured | None | Reported; measured on 2026-12-09, rows below |
| A 19.19px choice box (16px visible mark) | `checkbox` in `measures.json` | Chromium 149 | Verified (Chromium only) |
| Variant C's metrics inside components: 12px bands, 36px column heads, 6px label gap, medium weights, a 13px semibold legend, muted subtitles | `target/common.css` | Target | Verified by reading; not in `measures.json` yet |
| Today: 16px text, 44px controls, 49px rows (41px in 0.17.0), 22px badges, 42px navigation links | `measure-current.cjs`, 2026-12-04 | Three engines | Verified |
| The library floors field text at 16px for every pointer | `font-size: max(var(--cirth-font-size-md), 16px)` with its iOS comment | `src/forms/_basics.scss` | Verified by reading |
| iOS zooms into a focused field below 16px | The library's comment | Not run on a device | Reported |
| `lh`, `cap` at the floor; `round()` from Chromium 125 | `@mdn/browser-compat-data` 8.1.12, read 2026-12-06 | Compatibility data | Verified against the data |
| D8: the dialog's close button centres 5.5px above the title | Close 370px, title 375.5px | `current` page, Chromium 149, 2026-12-05 | Verified (Chromium only) |
| D9: a 20px badge in a 20px line adds 1px to a row | 41px row until aligned top; observed 2026-12-05 on the target before its correction, Chromium 149 | None kept | Reported |
| D10: a 44px selection label grows a row to 64px at the new density | Observed 2026-12-04 on the target before its correction, Chromium 149 | None kept | Reported |
| In a fieldset with checkboxes and a switch, checkbox labels start at x 307 and the switch's at x 324.5; table columns at 1440px are 174, 118 and 190px apart, with 24px between an end-aligned and a start-aligned column | Pixels of `captures/screens/layered-light-1440-screen.png`, read by the visual audit of 2026-12-06 | Chromium 149 capture | Reported (measured by the audit, not reproduced) |
| Firefox and WebKit give the same sizes | Not measured for the target | None | Reported |
| Pixels outside every link along each list: variant C's sidebar 10 of 202, its pagination 9 to 12 of 153, its menu rows 0; today's library 0 in a stacked navigation, a bar and dropdown rows; a breadcrumb 120 of 206 (its separators) | `elementFromPoint` scanned pixel by pixel along the links' centre line, on `dist/cirth.css` `f32d8009` and `screen.html?variant=layered`, 1440px, 2026-12-07 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| With each gap given to the item after it (`::before`) in the target: 0 pixels outside an item in the sidebar and the pagination at 1440px, and in the sidebar's narrow row at 390px; a pointer in each gap hovers the item after it | The same scan, a pointer moved into each gap, and `tools/check-corrections.cjs`, 2026-12-07 | Chromium 149 and Firefox 151 at both widths; WebKit 26.5 at 1440px and in the unscrolled part of the narrow row | Verified |
| After the narrow row scrolls, WebKit reaches no link at all, gap or centre | Playwright WebKit 26.5, 2026-12-07; not run in Safari | None | Reported, unrelated to the rule |
| Implementation, fine pointer: text 14/20px; h1 22/28, h2 15/22, h3 14px; buttons, fields, selects, groups and the dropdown trigger 36px with 7 and 12px of padding; navigation links 32px, stacked rows tiled with no gap; dropdown rows 32px; card inset 16px, bands 12px; body rows 40px (39.5px for the last, whose rule is removed); column heads 35.5px (35px in WebKit: the collapsed border counts half); badge 20px with 6.9px sides; mark box 19.2px (before the mark moved to a 20px box, measured below); switch 18px; label to field 6px; help text 12/16px 6px below; legend 13px semibold 4px above the first field | Script on `dist/cirth.css` built from the working tree, 1440px, 2026-12-07 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| Implementation, touch (`hasTouch`, any coarse pointer): controls, rows and navigation 44px; field text 16px; padding 11 and 16px; choice label rows 44px; selection label 44px in a 44.5px row; a record link and a breadcrumb link hit 18px above and below their centre, and not with a fine pointer | Same script, touch contexts | Three engines | Verified (touch emulation; a hybrid pointer not run) |
| D8: the dialog's close button centred on the title, 0px apart; D9: a badge row 40px; D10: the selection label 39px, its mark on the 16px inner edge | Same script | Three engines | Verified |
| D15 and D16 as first implemented: checkbox and switch labels on one axis, 0px apart; in a scrolling table the row head took the spare width | Same script, 2026-12-07; both rules reverted on 2026-12-08 | Three engines | Verified for rules no longer in the source |
| D16 as decided: at 1440px the first row head takes 30% of a wide table; a start-aligned cell after a numeric one, and its column head, keep twice the cell's start padding, in a compact table too; a numeric cell after a numeric one and a control cell keep their own; a long name wraps within its 30% and the values keep one line each; in a scrolling region the name keeps its line and its width | `tests/density.spec.js`, the share and the padding failing on the build before, 2026-12-10 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| `min-inline-size: 30%` on a cell sets the column's minimum in Firefox only | The row head's share with each rule, short and long names, 768 to 1440px, 2026-12-10 | Firefox 151 honours it; Chromium 149 and WebKit 26.5 ignore it | Verified |
| With the 30% row head no cell wraps that did not, from 640 to 1440px | A first probe, 2026-12-10, that counted lines by `line-height`, which a cell computes as `normal`, so it never counted a second line | Chromium 149 | Invalid: recounted from the text's rectangles, a long name outside a scrolling region wraps (row above); inside one, today's and long names keep one line, with and without the rule |
| The first implementations opened new defects: about 570px between a record's name and its first value in a scrolling table at 1440px (about 180px in C, 160px before); a checkbox mark about 24px from its label beside a switch (about 9px before); a card subtitle in the body ink about 6px under its title (C: muted, 2px); row-head metadata in the head's ink and weight; the selection mark about 15px from the name (about 23px in C, 34px before, from the old 44px minimum) | `cirth-ux-reviewer` on captures of the working tree, 2026-12-07, read at a reduced scale (±2px) | Chromium 149 captures | Reported (read from captures, not measured) |
| Options 20px tall pass WCAG 2.5.8 only as direct siblings: an option in its own `div`, or a control followed by its `label for`, puts the 24px circles over each other | `cirth-a11y-reviewer`, by reading the source, 2026-12-07 | `src/content/_flow.scss`, `src/forms/_checkbox-radio-switch.scss` | Reported; the fix is measured in the next row |
| After the fix pass, fine pointer: text 14/20px; controls, the dropdown trigger and an accordion summary 36px; body rows 40px; badge 20px; navigation and menu rows 32px, a stacked navigation's rows tiled; a choice label 24px or more whether it wraps its control, follows it, sits in a `div` or names a switch either way; the selection label one pixel short of its row | `tests/density.spec.js` on `dist/cirth.css` built from the working tree, 1280px, 2026-12-09 | Chromium 149, Firefox 151, WebKit 26.5 (Playwright 1.61.1) | Verified |
| After the fix pass, any coarse pointer (`hasTouch`) at 390 and 320px: controls, the dropdown trigger, the accordion summary, navigation and menu rows, a segmented option, the selection label and every choice row at least 44px; a body row at least 44px; field text at least 16px | Same test | Same engines | Verified (touch emulation) |
| Extended targets take no neighbour's tap: under touch at 390 and 320px a record link hits 18px above and below its centre (21px in a table without a selection column), while the next row's link, the selection label beside it and a sort control above the first row keep their own taps; a search field under or right above a breadcrumb keeps its tap; a trail wrapped onto three lines has 44px rows that tile; in a compact table the link's reach stops inside its row; with a fine pointer neither link reaches past its text | Same test, `elementFromPoint` | Same engines | Verified (touch emulation) |
| A hybrid device, a fine primary pointer with a coarse one available: a field, a button, a navigation link and a choice row at least 44px | Same test, Chromium launched with `--blink-settings=primaryPointerType=4,availablePointerTypes=6` | Chromium 149 only: Firefox and WebKit cannot report the combination | Verified (Blink settings, not a device) |
| A two-level stacked navigation: 6px after a nested list (12px under touch) belonged to no link, the item's bottom padding, and the nested rows started 6px early; with the item ending on its list, 0 pixels outside a link and a 32px pitch (44px under touch), left to right and right to left | `elementFromPoint` along the links, then `tests/density.spec.js`, which failed without the fix, 2026-12-09 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| A compact table under touch: 33px rows; a record link's target stays in its own row, and the sort button above the first row keeps its tap | `elementFromPoint` 1px inside each edge of the row and 1px above it, 390px, 2026-12-09 | Same engines | Verified (touch emulation) |
| Card edges: a table card's bands, first cells and selection box on the 16px inner edge, as a plain card's bands and body, with Metro and Material too; the visible mark 18px from the edge (the box's 2px band), the row head's text 14px from the mark | Script on `dist/cirth.css` and `dist/presets/*.css`, 1280px, 2026-12-09 | Same engines | Verified |
| Under any coarse pointer a field's side padding is 15px at its 16px text, a button's 16px | Same script, touch contexts | Same engines | Verified |
| The verification round by the CSS and accessibility reviewers: a choice alone in a table cell grew its row to 44px (69px under touch); a navbar's links overhung their items under touch, so a wrapped bar's rows overlapped; options one per list item kept 8px; the summary's text sat at the top of its 44px row under touch; a field in a nav lost the height formula | Both reviewers, by reading the source, 2026-12-09 | Source | Reported; the first four reproduced by the tests of the next row, which failed before their fixes |
| After the verification round: a switch alone in a cell keeps a 40px row (45px under touch) and is a 24px (44px) target inside it, a checkbox before its `label for` within 1px (Firefox adds 0.57px through the bare mark's middle alignment); a switch alone in a navigation item keeps a link item's height; a navbar wrapped onto two rows under touch has 44px rows that tile, each link's first and last pixel its own; options one per list item 4px apart, tiled under touch; the summary's text centred in its 44px row; a summary with a role 36px; a mark's box 20px around a 16px mark; the default and the scoped builds alike | `tests/density.spec.js` on `dist/cirth.css` and `dist/cirth.scoped.css` built from the working tree, 2026-12-09; the navbar, list and summary cases failed before their fixes in Chromium | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| `li:has(> label:has(…))` for options one per list item | A `:has()` cannot hold another; inside the zero-weight `:where()` the selector was dropped without an error, and the options kept 8px | Three engines, 2026-12-09 | Invalid; rewritten with combinators, `li:has(> label:only-child > :is(…))` |
| Verification on new captures: the 570px gap is gone (about 181px from the version to the first value, C about 175px); the row-head metadata and the card subtitle muted, the subtitle 2px under its title; a mark about 7.5px from its label and a switch about 10.5px (C 7.2 and 10px); choice rows on a 44px step under touch and about 28px with a fine pointer (C 28px); a legend about 6px from its first option, against about 12px in C | `cirth-ux-reviewer` on `captures/screens/current-*` of the working tree, Chromium 149, 2026-12-09, read at a reduced scale (±2px) | Chromium 149 captures | Reported (read from captures, not measured) |
| Segmented groups at 14px with 12px of side padding: Monthly, Yearly and Lifetime 4.59rem per option in the system font and 4.75rem in DejaVu Sans; Small, Medium, Large 4.15 and 4.31rem; Overview, Activity, Settings, Members 5.07 and 5.27rem; thresholds set to 5rem up to three options and 5.5rem from four | Natural width with `container-type: normal`, DejaVu Sans 2.37 loaded by `@font-face`, 2026-12-07 | Three engines on macOS | Verified (DejaVu on macOS, not the CI) |
| A 0.125em band at a 12.8px mark (the first draft, and variant C) is 1.6px, which Chromium draws as 1px: the mark showed at 17.2px, the ring 1px from it, and the drawn corner 0.6px rounder | Computed `border-top-width` 1px on a 1.6px declaration, 2026-12-07 | Chromium 149 | Invalid; the band is now 0.125rem on a 20px box |
| Behavior suite after the implementation: Chromium 1,302 passed, 6 skipped, after updating the specs that pinned 44px controls, 16px text, 49px rows, 24px marks and 13px meta text to this contract | `npx playwright test --config=playwright.behavior.config.js --project=behavior-chromium` on the working tree, 2026-12-07 | Chromium 149 | Verified |
| Behavior suite after the verification round: 3,930 passed and 39 skipped across Chromium, Firefox and WebKit, none failed | `npx playwright test --config=playwright.behavior.config.js` (three behaviour projects, `--no-deps` after `docs:build`) on an isolated copy of the working tree, 2026-12-09; lint, `check:dist`, `check:prefix`, `check:exclusion` and `check:tokens` pass on the same copy | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| Amendment of 2026-12-17: a 32px row with a fine pointer and 45px under touch, a selection row alike; column heads 27 to 28px; 24px from the selection mark to the record's name and a 46px label under both pointers; h1 to h6 at 24, 18, 16, 14, 13 and 12px | A fixture on `dist/cirth.css` of 2026-12-17, touch emulated with `hasTouch` | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| The selection row grew to 48px under touch: an option label's block padding (13.5px a side, its 44px target elsewhere) applied to the selection label | Same fixture, before the label's `padding-block: 0` | Same engines | Verified; fixed |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Controls placed directly in a cell are compact, 4px under the row; under a coarse pointer they keep 44px. Rejected: accepting 45px rows of controls among 32px rows; a cell inset that follows the row with full-size controls (41px rows) | Maintainer, 2026-12-18 | A row of controls reads as a row of the table; the text size stays, so only the padding gives |
| A token per heading level; application steps 24, 18, 16, 14, 13, 12px. Rejected: a ratio token that derives the ladder | Maintainer, 2026-12-17 | An application ladder is not geometric (h3 to h6 sit near the body size); six tokens let a preset write its own |
| The table row is a token, 32px at application density; `.compact` removed. Rejected: keeping `.compact` beside a token | Maintainer, 2026-12-17 | One density knob, set by a preset or on one table; the class was never published |
| Column heads 4px under the row | Design, 2026-12-17 | Keeps the band under the rows that the 36px head over 40px rows had |
| The selection mark 24px from the record's name under any pointer | Delegated by the maintainer, 2026-12-17 | Variant C's distance; one axis for fine and coarse pointers; the label clears 44px in a card |
| 14px text including running text, 36px controls, 40px rows | Maintainer, 2026-12-01 and 2026-12-06 | Application density |
| No dead space between the items of one control: a gap belongs to the item after it. Rejected: removing the gaps, which lets two adjacent fills touch; giving each item half of each gap, which needs a pseudo-element on both sides | Maintainer, 2026-12-07 | The hover follows the pointer without flickering and every pixel of the control acts |
| Touch sizes under `any-pointer: coarse` for targets and field text alike | Maintainer, 2026-12-06 | One condition for every touch-capable device. Rejected: `pointer: coarse` for targets with `any-pointer` for text |
| Padding by formula in `em`, `lh` and `cap`. Rejected: fixed rem values per size | Design | A component keeps its balance at any text size |
| Rounding with `round()` as an enhancement | Constraint | `round()` is above the floor; the unrounded value is within a pixel |
| Keep the root font size. Rejected: an 87.5% root | Design | Rem tokens and the reader's preference stay stable |
| Two heading tokens. Rejected: retuning the ladder | Design | The editorial layer restores headings with tokens; other readers of the ladder stay put |
| h3 to h6 at 14, 13, 12 and 12px. Rejected: keeping the content ladder, which would put h3 and h4 above h2 | Implementation, 2026-12-07 | A title never outranks the card title above it |
| D15 and D16 keep the library's behaviour until the maintainer chooses between the alternatives of open questions 3 and 4. Rejected: keeping the first implementations, which opened a gap between a record and its values (D16) and moved a mark away from its label (D15) | UX review, 2026-12-07 | Each first implementation traded one defect for another, and the choice is one of composition |
| D15: natural distances on two axes, and the switch documented in a group of its own. Rejected: every label on the switch's axis; the mark centred in the switch's width | Maintainer, 2026-12-10, from the sheets of 2026-12-09 at 1440 and 390px, light and dark | Mixing a setting and a selection in one group is a composition the documentation can prevent; each CSS correction moved a mark or its label |
| D16: the first row head takes the spare width up to 30%, the rest is spread; a start-aligned cell after a `.numeric` one keeps twice the start padding. Rejected: the row head taking all of it; the engine alone; the last column taking it | Maintainer, 2026-12-10, from the sheets of 2026-12-09 at 1440 and 1024px | The record's name gets the room, the values stay together, and the end edge of numbers stands apart from the next column |
| A choice label is a 24px row by its own padding wherever it sits, and the margin between two options loses the same 4px, so their lines stay 8px apart. Rejected: relying on the spacing exception, which fails once a `div` or a `label for` changes the markup | Accessibility review, 2026-12-07 | WCAG 2.5.8 by size, with no change in appearance |
| A `legend` stands 6px from its first option, 4px of its own margin and the option's 2px, as a field's label stands from its field. Rejected: C's 12px, which came from a top margin on every option, the margin [application layout](application-layout.md) moves to the bottom (D7) | UX review, 2026-12-09; maintainer's D7 decision, 2026-12-07 | A group's name is a label; the options keep 8px between their lines |
| Under any coarse pointer, choice rows tile at 44px with no margin. Rejected: 44px rows plus the 8px margin, a 52px step | UX review, 2026-12-07 | The target is reached; the margin only lengthens a group (16px for three options) |
| A paragraph right after the heading in a card's header is the card's subtitle, and `small` in a row head is metadata: both muted, as in C. Rejected: making `hgroup` the only subtitle contract, which leaves the `h2 + p` a backend developer writes uncovered | UX review, 2026-12-07 | Two recognisable, bounded anatomies; no class or token |

## Acceptance

- [x] In three engines, fine pointer: text 14/20px, controls 36px, rows 40px, badges 20px, navigation links 32px; touch: every target in the table 44px and field text ≥ 16px (`tests/density.spec.js`, new), including a hybrid case built with `any-pointer` alone where an engine allows it (Chromium, through Blink's pointer settings).
- [x] Hit tests on the neighbours of extended link targets (the search field under a breadcrumb, adjacent rows, the selection label) at 390 and 320px (`tests/density.spec.js`).
- [ ] The values match the visual target's `measures.json` (`layered-*`) within 0.5px (box sizes as recorded there); the metrics inside components gain keys there (band padding, column head height, label gap, weights) before they are compared.
- [x] Segmented thresholds re-measured with the system font and DejaVu Sans; whole words at the threshold (DejaVu loaded on macOS, not on the CI).
- [x] D8, D9, D10, D15 and D16 fixed, each with a test that failed before. D8, D9 and D10 are fixed and measured (ledger); D16 is fixed with `tests/density.spec.js`; D15 is a documented composition, with no rule to test.
- [ ] Scanned along its axis, a stacked navigation, the rows of a menu, a pagination and a segmented choice have no pixel outside an item, with a fine and a coarse pointer, left to right and right to left, in three engines; a press in a gap activates the item after it (D18). A stacked navigation, nested lists included, is scanned in `tests/density.spec.js`; the gaps and the rest come with [spec 9](navigation-and-links.md).
- [x] Every test that pinned 44px or 2.75rem updated; `check:tokens` records the tokens that become `unrepresented`.
- [ ] Foundations, component pages and Upgrading updated.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Text 16px to 14px, running text included | Everyone | Text sites load the editorial layer |
| Controls 44px to 36px; 44px under any coarse pointer | Everyone | An application that wants 44px everywhere sets `--cirth-form-element-spacing-vertical` |
| Spacing tokens become `em` formulas | Authors who override them | Override in `em` to keep the balance, or in rem as before. The side padding is resolved where it is declared, on the root: an override of the vertical token on a descendant must set the side token there too |
| `--cirth-line-height` 1.5 to `20 / 14` | Authors who read it | Read it as the interface line height |
| Field text 14px without a coarse pointer | Everyone | Nothing |
| Rows 49px (branch) or 41px (0.17.0) to 40px; card insets 24px to 16px | Tables and cards | Nothing |
| `h1` reads `--cirth-h1-font-size`, no longer `--cirth-font-size-3xl` | Presets and authors that set the 3xl step to size the page title (Metro sets it to 2rem) | Set `--cirth-h1-font-size`; the presets move with [spec 7](application-presets.md) |
| Four tokens leave the typed DTCG export for its `unrepresented` list | Tools that read `dist/tokens/*.tokens.json` | Read their CSS from the list, or the computed value in a browser |

## Open questions

1. ~~**Heading ladder in the editorial layer.**~~ Closed 2026-12-17
   (maintainer): one token a level, `--cirth-h1-font-size` to
   `--cirth-h6-font-size`; application density takes slightly wider steps
   (24, 18, 16, 14, 13, 12px), the editorial preset a wider ladder (spec 6).
   Revised 2026-12-18 (maintainer): a major second from h6 at the size of
   running text, 26, 22, 20, 18, 16 and 14px; the editorial ladder a
   perfect fourth from 1rem (spec 6).
2. ~~**`.compact`.**~~ Closed 2026-12-17 (maintainer): removed; the row
   height is the token `--cirth-table-row-height`, 32px at application
   density, more in the editorial preset (spec 6 decides whether 40px).
   The class was never published (absent from 0.17.0).
3. ~~**D16, where a table's spare width goes.**~~ Decided 2026-12-10:
   alternative (d) and the padding after a numeric cell (Contract,
   Decisions).
4. ~~**D15, choice labels beside a switch.**~~ Decided 2026-12-10:
   alternatives (c) and (d) (Contract, Decisions).
5. ~~**The distance from the selection mark to the record's name.**~~
   Decided 2026-12-17 (the maintainer delegated the value): 24px under any
   pointer. The label reaches 30px past the container's inner edge, 46px
   in a card, which also clears the 44px touch target, so the column's
   axis no longer moves with the pointer; 24px is variant C's 23px on the
   scale (`--cirth-space-6`), against 15px at the fine pointer and 22px
   under touch before.

6. ~~**A row that holds a control.**~~ Closed 2026-12-18 (maintainer:
   compact controls in cells). A one-line control placed directly in a
   cell is 4px under the row (28px in a 32px row) at the same text size:
   the cells set `--cirth-form-element-spacing-vertical` on the control,
   the knob every control height derives from, and a cell of controls keeps
   a block inset of `(0.25rem − 1px) / 2`, 1.5px. A row of fields or
   buttons is then 32px, as a row of text. Under a coarse pointer the
   controls keep their 44px targets and the inset is 0, so such a row is
   45px, as every row there. A textarea keeps its rows. Measured in
   Chromium 149, Firefox 151 and WebKit 26.5 (`tests/table-controls.spec.js`,
   `tests/native-defaults-matrix.spec.js`).
