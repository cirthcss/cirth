# Density and metrics

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 1; maintainer decisions of 2026-12-01 and 2026-12-06 |
| Status | Draft, 2026-12-06 |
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
target (`docs/audits/2026-12-04-visual-target/`, variant C): forms, a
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
the `height` fixed on fields and on the dropdown trigger becomes `auto`;
`$control-block-size` loses its 2.75rem floor in its 13 uses
(`src/forms/_basics.scss`, `_input-range.scss`, `_segmented.scss`,
`src/layout/_actions.scss`, `src/content/_table.scss`, `_button.scss`,
`src/components/_card.scss`, `_dropdown.scss`, `_modal.scss`, through
`src/helpers/_metrics.scss`); the coarse value arrives through the spacing
token. Design tokens (DTCG) export: the spacing tokens become `em`, `lh` and `cap`
formulas, which `scripts/lib/tokens.js` cannot type: they become
`unrepresented`, and `check:tokens` loses their measured values. Test cost:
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
| `--cirth-nav-link-spacing-vertical` | 0.5rem | `calc((2rem - 1lh) / 2)`; coarse `calc((2.75rem - 1lh) / 2)` | navigation, pagination, dropdown rows |
| `--cirth-block-spacing-vertical` / `-horizontal`, set on the card rule | `--cirth-space-6` (24px) | `--cirth-space-4` (16px) | card and dialog insets |
| `--cirth-flow-line` | 8px | 8px, unchanged | |

Line heights of headings are unitless ratios, so they follow a reader's
minimum font size.

### Text

- Interface and running text: 14px on a 20px line. The root size stays
  100%, so rem tokens and the reader's preference are untouched.
- Headings: h1 22px, h2 15px (a card or dialog title). h3 to h6 must not
  exceed h2: today h3 and h4 are 20px and 18px, which would invert the
  hierarchy; their sizes are open question 1.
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
- Spacing inside a component (icon gaps, badge padding) in steps of 0.25em
  of the component's own text.

### Targets that are not controls

| Target | Fine pointer | Any coarse pointer |
| --- | --- | --- |
| Navigation link, pagination link, dropdown row | 32px | 44px |
| Segmented option (inside the 1px track) | 34px | 44px |
| Choice label (checkbox, radio, switch) | one line, 20px, 8px apart (WCAG 2.5.8 spacing exception) | 44px row |
| Selection cell label | the row, 39px (row 40px) | 44px (row 45px) |
| Link that opens a record in a table cell, breadcrumb link | its text | a target 44px tall around it, without moving the layout and never over a neighbouring control: the extension is limited to the free space around the link |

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

- Checkbox and radio marks: a 16px visible mark, the 1.5em box at a
  12.8px font size (19.2px) minus its 0.125em clear border on each side.
  The switch is 18px tall (at 12px).
- Badges: 12px text on a 16px line, 1px vertical padding, side padding
  `py + (1lh − 1cap) / 2 + r × (1 − π/4) × r/R` (extra space beside the
  rounded end; `r` the radius, `R` half the height): 20px tall, 6.9px
  sides. In a table cell a badge aligns to the top of the line, so it adds
  no height (D9).
- Table cells: `padding-block: calc((2.5rem - 1lh - 1px) / 2)` →
  **40px rows**; side padding 12px, the first and last cells on the card's
  16px inner edge; in a region that scrolls (`.overflow-auto > table`) a
  cell keeps one line. The selection cell label fills the row and reaches
  the card's edge (D10).
- Cards and dialogs: 16px inset.
- Dialog close button: as tall as a control and centred on the title's
  line box (D8).

### Metrics inside components

Values of variant C (`target/common.css`) that the tokens above do not
carry, each adopted:

| Element | Variant C | Today | Expressed as |
| --- | --- | --- | --- |
| Card header and footer bands | 12px block padding | 8px with the 16px inset (`src/components/_card.scss`) | three quarters of the card's block inset |
| Table column heads | 36px row, meta size, medium weight, 0.01em tracking | 40px, the body cells' formula | `padding-block: calc((2.25rem - 1lh - 1px) / 2)` |
| Field label to its field; help text below a field | 6px; help text 12px on a 16px line | 8px (`src/forms/_basics.scss`) | `0.375rem`; help text at the meta size |
| Weight of buttons, field labels, badges, column heads and navigation links | medium | regular | `--cirth-font-weight-medium` |
| `legend` | label size, semibold, 4px above the first field | 14px, the title weight | `--cirth-label-font-size`, `--cirth-font-weight-semibold` |
| Subtitle of a card or page (`hgroup > p`) | muted | not set | `--cirth-muted-color` |

- In a fieldset that holds a switch, checkbox and radio labels keep the
  switch's width for their mark, so every label starts on one axis (D15).
- A table's spare width goes to the column of row headers (`tbody th`),
  not across every column, so columns keep their content's width and
  their spacing (D16).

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

### Not promised

- No density switch: one density, plus touch sizes.
- A laptop with a touch screen gets touch sizes even when used with a
  mouse; `(pointer: fine) and (any-pointer: coarse)` can single it out
  later.
- Under the editorial layer, controls follow its 16px text: about 42px.

## Evidence ledger

Target values: `docs/audits/2026-12-04-visual-target/captures/measures.json`,
keys `layered-*`, measured 2026-12-05 on `dist/cirth.css` built from the
`src/` of `2b04d6433` (identical at `dd2799b1f`) plus the target CSS,
Chromium 149.0.7827.55, and reproduced from a clean copy the same day.
Today's values: `tools/measure-current.cjs`, 2026-12-04, three engines.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Text 14/20px, controls 36px with 7 × 12px padding, fields 36px, rows 40px, badges 20px, navigation links 32px, segmented options 34px with a fine pointer | `layered-light-1440` geometry | Chromium 149, 2026-12-05 | Verified (Chromium only) |
| 44px targets and rows of 45px under touch emulation | `layered-light-390` and `layered-light-1440-coarse`; the target uses `pointer: coarse` for heights, and touch emulation matches both `pointer` and `any-pointer` | Chromium 149, 2026-12-05 | Verified for emulated touch (Chromium only) |
| The same sizes for `(pointer: fine) and (any-pointer: coarse)` | Not measured: the hybrid case cannot be emulated by touch emulation alone | None | Reported |
| A link in a table cell gets a 44px target under touch emulation | `elementFromPoint` hits the link 21px above and below its centre; the row stays 45px | `tools/check-corrections.cjs`, Chromium 149, 2026-12-05 | Verified (Chromium only) |
| The extended target of a link does not take taps from its neighbours | Not measured | None | Reported |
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

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| 14px text including running text, 36px controls, 40px rows | Maintainer, 2026-12-01 and 2026-12-06 | Application density |
| No dead space between the items of one control: a gap belongs to the item after it. Rejected: removing the gaps, which lets two adjacent fills touch; giving each item half of each gap, which needs a pseudo-element on both sides | Maintainer, 2026-12-07 | The hover follows the pointer without flickering and every pixel of the control acts |
| Touch sizes under `any-pointer: coarse` for targets and field text alike | Maintainer, 2026-12-06 | One condition for every touch-capable device. Rejected: `pointer: coarse` for targets with `any-pointer` for text |
| Padding by formula in `em`, `lh` and `cap`. Rejected: fixed rem values per size | Design | A component keeps its balance at any text size |
| Rounding with `round()` as an enhancement | Constraint | `round()` is above the floor; the unrounded value is within a pixel |
| Keep the root font size. Rejected: an 87.5% root | Design | Rem tokens and the reader's preference stay stable |
| Two heading tokens. Rejected: retuning the ladder | Design | The editorial layer restores headings with tokens; other readers of the ladder stay put |

## Acceptance

- [ ] In three engines, fine pointer: text 14/20px, controls 36px, rows 40px, badges 20px, navigation links 32px; touch: every target in the table 44px and field text ≥ 16px (`tests/density.spec.js`, new), including a hybrid case built with `any-pointer` alone where an engine allows it.
- [ ] Hit tests on the neighbours of extended link targets (the search field above a breadcrumb, adjacent rows, the selection label) at 390 and 320px.
- [ ] The values match the visual target's `measures.json` (`layered-*`) within 0.5px (box sizes as recorded there); the metrics inside components gain keys there (band padding, column head height, label gap, weights) before they are compared.
- [ ] Segmented thresholds re-measured with the system font and DejaVu Sans; whole words at the threshold.
- [ ] D8, D9, D10, D15 and D16 fixed, each with a test that failed before.
- [ ] Scanned along its axis, a stacked navigation, the rows of a menu, a pagination and a segmented choice have no pixel outside an item, with a fine and a coarse pointer, left to right and right to left, in three engines; a press in a gap activates the item after it (D18).
- [ ] Every test that pinned 44px or 2.75rem updated; `check:tokens` records the tokens that become `unrepresented`.
- [ ] Foundations, component pages and Upgrading updated.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Text 16px to 14px, running text included | Everyone | Text sites load the editorial layer |
| Controls 44px to 36px; 44px under any coarse pointer | Everyone | An application that wants 44px everywhere sets `--cirth-form-element-spacing-vertical` |
| Spacing tokens become `em` formulas | Authors who override them | Override in `em` to keep the balance, or in rem as before |
| `--cirth-line-height` 1.5 to `20 / 14` | Authors who read it | Read it as the interface line height |
| Field text 14px without a coarse pointer | Everyone | Nothing |
| Rows 49px (branch) or 41px (0.17.0) to 40px; card insets 24px to 16px | Tables and cards | Nothing |

## Open questions

1. **Heading ladder.** h1 22px and h2 15px come from the target's single
   screen. h3 to h6 need sizes at or below h2 (today 20, 18, 16 and 14px
   on the ladder), measured in running text before implementation, and
   tokens if the editorial preset must restore today's ladder.
2. **`.compact`.** Default rows near 40px make `.compact` (37px) a near
   duplicate: keep it as a 32px row, or retire it with a migration.
