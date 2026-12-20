# Application layout

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 5; visual target variant C |
| Status | Implemented in the working tree, 2026-12-11 (phase 3, uncommitted, on top of specs 1 to 4). Maintainer decisions of 2026-12-11: the flow only in block containers, and text relations in every other parent (open question 1, answer Q); the docs' example body a block container; one `div` per field documented, not spaced. Maintainer decisions of 2026-12-17: a `div` is a block for what follows it (question 2); the measure is on the stacked form (question 4, b). Draft of 2026-12-06 below, amended where marked |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes: the flow tokens and the container cap change value; the flow applies in full only among the children of a block container, and in any other parent only where it ends on text, so fields, buttons, options and cards in a `div` take no flow space; choice options take a bottom margin instead of a top one; running text, list items and form fields take a measure on wide screens; in a block container a `div` next to a flow block gets space and a card is a group away from the block beside it; a form inside `search` lays out as a row, and an element with the search role that holds a form is no longer a joined group; the cap loses its DTCG type. On this branch only (†): a `.toolbar` group that wraps starts its line, and the toolbar's groups are 16px apart |
| Related / supersedes | Revises the values and the reach of [container-owned flow](container-owned-flow.md) and the cap of [grid and row](grid-and-row.md)'s containers; the joined group of `[role="search"]` in [group](../src/components/_group.scss) when it holds a form; branch †: the flow clauses of [card collections](card-collections-and-page-intro.md), [component rhythm](component-rhythm-and-card-composition.md), [natural-width actions](natural-width-actions.md), [page notices](page-notices.md); the wrapping and the gap of [action bar](action-bar.md) |

Application screens get application spacing and width: the sibling rhythm
keeps its rules but takes tighter steps, the container stops capping
screens at 60rem, a `div` after a card is no longer glued to it, and a
filter form in a toolbar is a row. The shell (sidebar, top bar, work area)
is a documented recipe, not a class. The rhythm and the cap stay tokens,
so the editorial layer restores the reading presentation with tokens
alone. If your page relied on the chapter rhythm or the 60rem cap, load
the editorial layer.

## Scope and API review

Outcome: **Native default** for spacing, width and the filter form;
**Recipe** for the shell and for side-by-side labels; **Existing
primitive** for grids and rows that own their gap (`.grid`, `.row`).

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| A `.stack` primitive that owns a gap | Variant C's work area is a stack in the recipe (one 24px gap). Measured without it, the flow gives 16px between a card and the grid after it; with a card relation it gives 24px everywhere, in three engines (ledger). A second spacing system for one gap is not needed | Rejected |
| Keep the flow rules, retune the tokens, and relate a `div` and a card to the blocks beside them | The flow uses `--cirth-flow-*` tokens; the relations reproduce C's work area | **Chosen** |
| An application shell class (`.app`, `.shell`) | Shells vary: sidebar width, collapsible or not, sticky bar, a second toolbar; one contract would fit few applications | Rejected; **recipe** from the target's `app.css` and `layered.css` |
| `.container` stays at 60rem; screens use `.container-fluid` | Classless pages have no class and would keep the cap | Rejected: the cap token becomes the full width |
| The filter form as a recipe | Every list screen has one; each application would rewrite the row, the growing field and the narrow layout (UX review, 2026-12-06) | Rejected |
| The filter form as a class (`.filters`) | `search` already names the purpose, and its form is a row of few controls in every case met | Rejected: **native default** on `search > form` |
| Side-by-side form labels as a class | Markup varies (label around the field, or `for`/`id`); a subgrid recipe states its own structure | **Recipe** |

API cost: no class or token added. Token values change:
`--cirth-flow-group`, `-section`, `-chapter`, `--cirth-container-max-width`.
Selector cost: every flow relation limited to the children of a block
container, a text-only copy of four of them for every other parent, the
`div` and card relations, all at zero weight; one layout rule on
`search > form`; two zero-weight measures; `[role="search"]` narrowed by a
zero-weight `:not(:has(> form))`. Design tokens (DTCG) export:
`--cirth-container-max-width` becomes a percentage, which
`scripts/lib/tokens.js` does not type: it stays in the export under
`unrepresented`, with its CSS value, and loses its `dimension` type.

## Contract

### Rhythm

The flow relations of `src/content/_flow.scss` stay; their steps tighten
and stay derived from `--cirth-spacing` (16px by default):

| Token | Today | Applications |
| --- | --- | --- |
| `--cirth-flow-line` | 0.5 × spacing, 8px | unchanged |
| `--cirth-flow-element` | 1 ×, 16px | unchanged |
| `--cirth-flow-group` | 2 ×, 32px | 1.5 ×, 24px |
| `--cirth-flow-section` | 3 ×, 48px | 1.5 ×, 24px |
| `--cirth-flow-chapter` | 5 ×, 80px | 2 ×, 32px |

The rule that each step is at least 1.5 times the one below no longer holds
above the group step: group and section become equal and the chapter is
1.33 times the section. An application screen separates groups of fields,
sections and parts of a page by nearly the same space. The editorial layer
restores 2, 3 and 5 times.

### Relations in block containers

A **block container** here is `body` (the scope root in the scoped
builds, a shadow host for a shadow tree's top level), `main`, `article`,
`section`, `aside`, `form`, `fieldset`, `dialog`, a card, or in the classes
build `.container` and `.container-fluid`, whose children stack in one
track by construction (CSS review, 2026-12-11: the Container page shows
`.container` on a `div`). Among the children of a block container, with
the `+` combinator:

- a `div` directly after a flow block (an element the flow module treats
  as a block: paragraphs, lists, tables, forms, `search`, cards and the
  others listed in `src/content/_flow.scss`), and a flow block directly
  after a `div`, take the element step (today 0px); two `div` siblings take
  none; a `div` after a fieldset takes the group step, as a block does; a
  `div` that is not rendered (`hidden`, a closed popover) takes part in no
  relation, so a hidden slot first in a form moves nothing (CSS review);
- a card and the flow block or `div` beside it, in either order, take the
  group step, as two cards do.

Children of any other parent (an author's row or grid, usually a `div`)
take none of these, so rows and grids built from `div` stay as they are.
In variant C's work area these relations give 24px between the page
header, a card and the grid after it, as the recipe's stack does.

### The flow only in block containers (maintainer, 2026-12-11)

Every flow relation, not only the `div` and card ones above, applies
among the children of a block container and nowhere else. Today a field
after a field and the first button after a field take a top margin in any
parent, so in an author's row built from a `div` with `display: flex` a
`select` and the button after it stand 16px lower than the field before
them (measured 2026-12-11: `tmp/captures/2026-12-11/flex-margin.png`,
untracked); in `.toolbar` they do not, because it resets its children. In a
block container the flow is unchanged.

In the scoped builds the scope's root stands for `body`, as in the
landmarks.

### Text in every other parent (maintainer, 2026-12-11)

Among the children of any element that is not a block container (a `div`,
a `header`, a `footer`, a list item, a cell, a quote, a disclosure), the
relations that end on text still apply: the second of the two siblings is a
text block (`p`, `ul`, `ol`, `dl`, `pre`, `table`, `blockquote`, `figure`,
`hr`, `address`, `details` that is not a dropdown, `hgroup`; in the classes
build `.notice` and `.overflow-auto`) or a heading. So a block before text
gives it the element step, a fieldset before text the group step, a block
before a heading the heading's step, and a heading the line step to the
text or heading after it. Fields, labels, buttons, options, forms,
fieldsets, sections, cards and the layout primitives take none of these
there: they are what an author lays side by side. The relations HTML fixes
(`li + li`, `dd + dt`, `blockquote > footer`, options listed one per item)
apply in any parent.

What this costs, measured: in a `div`, a form after a paragraph, fields in
a stack and cards in a stack touch, and two paragraphs an author puts in a
flex row stay offset by the element step. A wrapper whose children stack
should be a block container: the documentation's example body and page
content are unnamed `section` elements (a section without a name has the
generic role). A form built from one `div` per field, with `label for`,
keeps 0px between its fields and before its button; the Forms page
recommends putting each field inside its label (maintainer, 2026-12-11).

### Choice options and grids that own their gap (D7)

Today the flow spaces siblings with a top margin on the second of two: a
choice label after a choice label gets 8px (`--cirth-flow-line`). The rule
cannot see how the parent lays its children out, so when an author puts
the same labels in a row with their own `display: grid` or `flex`, the
first option sits at 0 and every following one 8px lower (D7).

Choice options (`label:has(> [type="checkbox"], > [type="radio"])`) take a
bottom margin instead: every option gets the space options already had
between them, `--cirth-flow-line` less what its label's padding adds to
reach a 24px target (4px at 14px text on a 20px line, 0 wherever any coarse
pointer exists), and an option directly after an option gets no top margin.
This applies in any parent. In a column nothing changes (the same space
between options, and the last option's margin collapses into the space
before the next block); in an author's grid or flex row every option has
the same margin, so the row is aligned.

The cost, accepted by the maintainer: inside a container with padding or a
border (a fieldset, a card) the last option adds 8px at the end. An author
who does not want it removes it in application CSS, or lays the options
out with `.row` or `.grid`, which reset their children's margins and own
the gap. Removing it on the last option in the library would offset that
option again in a centred flex row.

The other relations keep the top margin: inside a block container that an
author turns into a grid (a `form { display: grid }`, a `body` grid without
the shell recipe), the `div` and card relations above add their space. The
same answer applies: `.grid`, `.row`, or one declaration on the grid's
children (`margin-block: 0`).

### Filter form

A form inside a search landmark (`:is(search, [role="search"]) > form`), in
every build, is a row of its controls:

- the controls wrap onto new lines, 8px apart, aligned on their bottom
  edge, so a control with a visible label above it shares the line's axis
  with one without; no flow margins between them;
- a label that wraps its control is one item, so a line never breaks
  between a label and its field; with `label for`, the documentation
  recommends wrapping the field instead;
- a search field grows (basis 12rem); other fields and selects keep their
  natural width; buttons keep it too, even alone on a line;
- under 48rem the search field takes a line of its own and the other
  fields share the following lines, growing to fill them;
- a choice among values in a filter is a native `select`; a dropdown
  (`details.dropdown`) is not a filter field and the filter form does not
  lay it out as one (maintainer, 2026-12-12: the select's own picker is
  styled instead, [application patterns](application-patterns.md), styled
  select);
- a field keeps no margin in the row, not even the 6px that sets a field
  under its own `label for` (implementation, 2026-12-11: a visually hidden
  label lowered the band by 6px);
- a segmented choice in the row is as wide as its options and stays a row
  (`container-type: normal`, the mode `forms/_segmented.scss` already
  offers), so it shares a line with the fields as in variant C.

An element with the search role that holds a form is that form's landmark,
not a joined group: the group's rules, which reach its descendant fields,
no longer apply to it. `form[role="search"]` stays a joined group.

Fields keep the labels their authors write; Cirth adds none.

In a `.toolbar` (an existing primitive), a `search` element that holds a
search field grows (basis 24rem) beside the toolbar's other groups; one
that holds only a select and a button keeps its width (implementation,
2026-12-11: the table card's filter grew to 1039px). Controls inside a
group are 8px apart and the groups 16px (8px between wrapped lines); when
the groups wrap, each line starts at the inline start, so an item alone on
a line does not stay at the end: the end group's `auto` margin is removed
and `space-between` places a lone group at the start.

### Width

`--cirth-container-max-width` becomes `100%`: `.container` and the
classless landmarks keep their gutters, their named lines and their grid,
and stop capping. The token sits inside `minmax(0, …)`, where `none` is not
a valid track size. `.container-fluid` stays as it is. The editorial layer
restores `60rem`.

**Measures for wide screens.** Uncapped, a field in a form reaches 1824px
at 1920px and a paragraph more than 200 characters a line. So, in every
build:

- running text (`p`, `dl`, `blockquote`, list items) takes at most `75ch`,
  about 88 characters of 14px system text, except inside `nav`, `details`,
  `menu`, table cells and `.toolbar`, where lists and text belong to a
  component. A list takes the measure on its items, not on itself, so a
  `ul` an author lays out as a grid keeps its width (amended 2026-12-11:
  on `ul` and `ol` the measure narrowed the docs' grids of guides from 704
  to 661px); the items of `.grid`, `.row`, `.actions` and `.group` are
  excluded;
- a stacked form takes at most `40rem`, and its fields fill it, so an
  error summary, a pair of fields in `.row` and a `.group` share its edges;
  a filter form and a form that holds a table or cards (`article`, `.card`)
  keep their width (amended 2026-12-17, question 4, alternative b: the
  draft and the first implementation capped each field at `40rem`, inside
  its label, and left `.grid`, `.row`, `.group` and `.toolbar` at full
  width, so a form's right edges disagreed);
- in a block container a `div` is a block for whatever follows it: a
  block, a heading, the first button, a fieldset and a section take their
  usual step after it, and `div + div` stays 0 (amended 2026-12-17,
  question 2);
- tables, toolbars, `.grid`, `.row` and cards keep the full width.

Both are `max-inline-size`, so nothing narrower changes: variant C at
1440px keeps every box.

### Shell recipe

A documented recipe, with its CSS in the open, from the visual target's
`app.css` and `layered.css`:

- `body` as a grid: a 15rem sidebar spanning the rows, a sticky top bar, a
  work area (`main`) with 24px of padding; the grid owns its gap and
  resets its children's margins; the markup reads top bar, sidebar, work
  area, the order the narrow layout shows, and each area is placed
  explicitly (accessibility review, 2026-12-11: with the sidebar first, Tab
  and a screen reader met the narrow row of links before the bar drawn
  above it);
- the sidebar sits on the canvas without an edge;
- the top bar is the canvas, mixed with transparency over what scrolls
  beneath and blurred; its mix follows the translucency floor of
  [depth and light](depth-and-light.md), so its link and muted text hold
  4.5:1 at the worst scroll position (variant C's 72% falls near 3.6:1
  under a primary button by the audit's estimate, and needs about 95%).
  As implemented: `max(95%, var(--cirth-floating-background-mix))` and
  `var(--cirth-floating-backdrop-filter)`, so the bar is opaque wherever
  Cirth makes its floating surfaces opaque (the dark scheme, more
  contrast, Material and Metro) and blurs as they do; the library's 88%
  holds on a panel but not on the canvas (ledger); opaque in forced colors
  and with reduced transparency;
- its bottom edge, at 60% of the muted edge, starts at the work area's
  content edge, not at the sidebar's, since the sidebar has no edge;
- the work area needs no stack: the relations above space its children;
- under 48rem: the sidebar becomes a scrolling row under the top bar, with
  a static fade at its inline end (`:dir(rtl)` turns it), a scroll padding
  as wide as the fade so a focused item stops before it, and the current
  item's bar on its bottom edge; in forced colors no fade, and the canvas
  hides the inline-start edge the row moved; the breadcrumb keeps its own
  line; scrolled, only the search row of
  the top bar stays (`inset-block-start` negative by the breadcrumb's row,
  `1lh` and its links' padding above and below, and the gap after it, so
  the bar's padding stays around the search);
- `scroll-padding-block-start` keeps focus out from under the top bar;
- in print the sidebar is left out and the bar no longer sticks.

Published as the Application shell page (`/layout/shell`), with the
example on its own page (`/layout/shell/example`), where the CSS lays out a
real `body`; the snippet is `docs/src/content/demos/recipe-app-shell.html`.

### Side-by-side labels recipe

A form whose labels sit beside their fields: a two-column grid,
`fit-content(40%)` for the labels and `minmax(0, 1fr)` for the fields, each
row on `subgrid`; three quarters of `--cirth-spacing` between a label and
its field (12px) and the group step between rows (24px; UX review,
2026-12-11: 28px, fixed, was more than the group and section steps); no
breakpoint, because the longest label sizes the column up to 40% of the
form, where a longer one wraps (accessibility review, 2026-12-11:
`max-content` cannot shrink, so at 320px with text spacing a long label
would push the fields out). `subgrid` is at
the floor (Chrome 117, Firefox 71, Safari 16). The recipe resets its rows'
margins, as a grid that owns its gap. Help text, options and the actions
take the field column; text and fields share a baseline. Published on the
Forms page, "Labels beside their fields"; the snippet is
`docs/src/content/demos/recipe-side-labels.html`.

### Not promised

No shell class, no collapsing sidebar behavior, no sticky positioning in
the core. No maximum width for very wide screens. No space for a `div` used
as a wrapper of controls, cards or forms outside a block container, and
none between two `div` siblings. A `div` that is not rendered is left out
of the `div` relations, not stepped over: in `p + div[hidden] + div` the
second `div` takes no space. A heading, a fieldset or a button directly
after a `div` in a block container takes no space either: only a flow block
takes the `div` relation (open question 2).

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| A `div` after a `.card` gets no space today | Gap 0px, `measure-current.cjs`, 2026-12-04 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| C's work area is a stack: one 24px gap, children's margins reset | `app.css` | Target | Verified by reading |
| Without the stack, with the new steps: header to card 24px, card to grid 16px; with the card relation added: 24px and 24px, as in C | `screen.html?variant=layered` with the stack reverted and the relations injected, on `dist/cirth.css` `f32d8009` plus the target CSS, 1440px, 2026-12-06 | Chromium 149, Firefox 151, WebKit 26.5 | Verified (the relations simulated with injected CSS) |
| `--cirth-container-max-width: none` breaks the container: two tracks instead of seven, content 735px from x 705 | `minmax(0, none)` invalid at computed time; script on `dist/cirth.min.css` `f32d8009` at 1440px | Chromium 149, Firefox 151, WebKit 26.5, 2026-12-06 | Verified; the first draft of this spec proposed `none` |
| `100%` keeps seven tracks, 48px gutters and 1344px of content at 1440px | Same script | Three engines, 2026-12-06 | Verified |
| D7: three choice labels in an author's grid sit at 0, 8 and 8px; in `.grid` and `.row` at 0, 0 and 0 | Same build, 1000px | Three engines, 2026-12-06 | Verified |
| With bottom margins: options in an author's grid and flex row at 0, 0, 0 (today 0, 8, 8 and 4, 8, 8); 8px between options in a column and 16px from a wrapper to the next paragraph, as today; 8px more at the end of a fieldset (0 to 8px) and of a card (25 to 33px) | `dist/cirth.css` `f32d8009` with the two rules injected, 1000px, 2026-12-07 | Chromium 149, Firefox 151, WebKit 26.5 | Verified (the rules simulated with injected CSS) |
| The `div` relation does not reach an author's grid when it applies only in block containers | The second draft of this spec; a `form` or `body` made a grid is a block container | Review, 2026-12-06 | Invalid; recorded as part of the D7 limit |
| `.grid`, `.row`, `.actions` and `.toolbar` reset their children's margins | `src/layout/_grid.scss`, `_row.scss`, `_actions.scss`, `_toolbar.scss` | Source | Verified by reading |
| The scoped builds put the scope root where the classless build has `body` | `$container-root-selector` | `src/layout/_landmarks.scss` | Verified by reading |
| C's filter form: one row at 1440px, four aligned rows at 390px; the same markup stacks today | `screens/layered-light-1440-screen.png`, `layered-light-390-screen.png`, `current-light-1440-screen.png`; `target/common.css` | Chromium 149, 2026-12-05 | Verified (Chromium only) |
| C hides the filter labels, so its captures do not show a visible label; a `label > select` 6px above its field, centred on a 36px line, would shift its control by 13px | `screen.html`; arithmetic by the visual audit, 2026-12-06 | None | Reported |
| At 390px C's wrapped header actions stay at the line's end (x 141 to 374, title at x 16); the top bar's edge starts at x 240 beside an edgeless sidebar; the breadcrumb link falls near 3.6:1 under the 72% bar | Pixels of the C captures, read by the visual audit of 2026-12-06 | Chromium 149 captures | Reported (measured by the audit, not reproduced) |
| `.container-fluid` exists with gutters and no cap | `src/layout/_container.scss` | Source | Verified by reading |
| The shell recipe at 390px: 71px sticky bar, toast 55px clear of the last control, breadcrumb kept | `tools/check-corrections.cjs`, 2026-12-05 | Target, Chromium 149 | Verified (Chromium only) |
| `subgrid` at the floor | `@mdn/browser-compat-data` 8.1.12 | Compatibility data | Verified against the data |
| With the measures, a classless page at 1440, 1920 and 2560px: paragraphs 756px (732px in WebKit), about 88 characters a line; fields 640px; the table at the full track (1344, 1824, 2464px); uncapped, paragraphs and fields span the track | Script on `dist/cirth.classless.css` `f32d8009` with the density tokens and the measures injected, 2026-12-07 | Chromium 149, Firefox 151, WebKit 26.5 | Verified (the measures simulated with injected CSS) |
| Variant C at 1440px with the measures: 0 of 169 boxes in `main` change | `screen.html?variant=layered`, same date | Three engines | Verified |
| The side-by-side recipe holds with long translated labels | First recorded unbuilt. Built 2026-12-11: with German labels ("Zeitzone für Benachrichtigungen") at 390px the label column is 205px, the fields 141px, no overflow; at 1440px the fields stop at 640px; rows 28px apart, fields on one edge (`tests/layout-recipes.spec.js`). Superseded the same day by the review fixes: the column on `fit-content(40%)` and the rows at the group step give, at 390px, fields of 203px and labels that wrap, at 320px fields of 150px, rows 24px apart | `dist/cirth.css` from the working tree, Chromium 149, Firefox 151, WebKit 26.5 | Verified, for each state |
| Open question 1, four answers on the same build (today's tokens, D7 in the three new ones): T today, S block containers only, P S plus text relations in a `div`, Q S plus text relations in every other parent. Rows of controls, cards and options built from a `div` (R1 to R6): offset 4 to 32px under T, aligned under S, P and Q; two paragraphs in a flex row: 16px under T, P and Q, 0 under S; text in a `div` in a card: 8/16/16px under T, P and Q, 0 under S; text in a `header`, `blockquote`, `li`, open `details` and a cell: 8 or 16px under T and Q, 0 under S and P; in a `div`, a form after a paragraph, stacked fields and stacked cards: 0 under S, P and Q; one `div` per field: 0 under all four | `tmp/captures/scripts/q1/fixtures.cjs` (untracked), variant sources in the same folder; captures `tmp/captures/2026-12-11/q1-*.png` | Chromium 149, Firefox 151, WebKit 26.5 (no difference above 1px) | Verified |
| The same four answers on the 164 current docs pages at 1440px: S changes 2435 elements on 162 pages (the page text is in `div.docs-content`; `/upgrading` 936px shorter); P 314; Q 268; P loses the paragraphs of `details` and of page headers that Q keeps; P and Q take the controls' space from eight live examples, because the example body is a `div`; as a `section` they match today except D7 | `census.cjs`, `census-swap.cjs`, `analyze.cjs` in the same folder; `q1-census.txt` | Chromium 149 | Verified |
| Variant C's screen under P and Q: 0 of 239 boxes move at 1440px and 0 of 238 at 390px; in `states.html` only the options move, into one row (D7) | `target.cjs` in the same folder | Chromium 149 | Verified |
| Q2, Q with a `div` treated as a block among a block container's children, gives one `div` per field 16px; it also moves `div.docs-layout` 16px down on 140 pages, through a hidden sibling in `main.container`, and spaces the items of a flex card and a grid section | `census-q2.json`, `fixtures-q2.cjs`, `q1-wrappers-q2.png` | Chromium 149; fixtures in three engines | Verified; not adopted (W4 documented, maintainer 2026-12-11) |
| The implementation: the flow in block containers and text elsewhere, the `div` and card relations, the steps, D7, the filter form, the search landmark, the toolbar, the uncapped containers and the measures in four builds | `tests/application-layout.spec.js`, new: 150 tests; on the build of `09edea832` 111 of the first 147 fail (every new behavior, in each engine), the text relations and the editorial cap pass, as they must; on the working tree all pass | `dist/*.css` built from the working tree, `cirth.min.css` `8797ad86…79a1f7`, and after the reviews `3c5173a5…6a8dd6`; Chromium 149, Firefox 151, WebKit 26.5; Playwright 1.61.1 | Verified |
| A `select` and the buttons after it in an author's flex row: 16px lower than the field before them; after: 0px | `tmp/captures/scripts/flex-margin.cjs`, `flex-margin.png` (before) and `spec5/flex-margin-after.png` | Chromium 149, same builds | Verified |
| The filter band of variant C's card, library alone (`screen.html?variant=current`) against C: 60, 148, 192 and 192px at 1440, 768, 390 and 320px in both, controls on the same edges; differences are the spec's own: the toolbar's 16px gap, the button and the dropdown at their own width | `tmp/captures/scripts/spec5/filter-band.cjs`, `spec5-filter-band.png` | Chromium 149 | Verified (Chromium only) |
| The same band after the dropdown removal and the styled select (2026-12-12): 61 and 193px at 1440 and 390px, the select 121px wide (it follows the option it shows), C's "Actions" `details.dropdown` drawn as the disclosure it now is | Same script, `tmp/captures/2026-12-12/spec5-filter-band.png` | Chromium 149 | Verified; variant C's markup predates the removal |
| Before two fixes the band was 66px at 1440px and 204 and 248px at 390 and 320px: a visually hidden `label for` gave its field 6px, and the segmented choice took its 240px threshold as its width | Same script, first run | Chromium 149 | Verified; fixed, with a test that fails on `09edea832` |
| The library's floating mix (88%) on the canvas, light: muted text 4.19:1 and links 4.12:1 over black content; at 92% 4.63 and 4.55; at 95% 4.94 and 4.86; over white 5.57 and 5.47; dark is opaque (100%) | `bar-contrast.cjs`, composite of the painted colours | Chromium 149 | Verified |
| `max()` of two percentages inside `color-mix()` | Computed `oklab(… / 0.95)` for `max(95%, 88%)` | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| The shell recipe: sidebar 240px, the bar's edge from the content's start (264px), no overflow at 1440, 768, 390 and 320px; under 48rem a scrolling row with the current item's bar on its bottom edge; scrolled, the breadcrumb out of view and 8px of the bar above the search; text on the bar 4.5:1 over black and white in both schemes; opaque in forced colors, with the current item's bar | `tests/layout-recipes.spec.js`, new; captures `spec5/` | Chromium 149, Firefox 151, WebKit 26.5 | Verified (forced colors emulated) |
| With the measure on `ul` and `ol`, lists an author lays out as grids narrow: the docs' `ul.docs-guide-grid`, `ul.docs-reference-index`, `ul.docs-foundation-index` 704 to 661px, and the example caption band 704 to 567px | `spec5/measure-census.cjs` on HEAD and the working tree, 1440 and 1920px | Chromium 149 | Verified; the measure moved to list items, and the caption band, a docs part, takes `max-inline-size: none` |
| The docs' columns do not move: content 704px and outline 208px at 1440 and 1920px, before and after; running text 704 to 661px | `spec5/docs-pages.cjs` | Chromium 149 | Verified; the site's prose takes the column's own measure (`docs/src/styles/style.css`, outside previews), which `tests/docs-stack.spec.js` asks for |
| The pasted code of an example matches its preview only in a block container: in the test's `div` it loses its controls' space, as the preview does not | `tests/docs-boundary.spec.js`, "the full HTML copied", 11 pages, full suite of 2026-12-11 | Three engines | Verified; the test's box is now a `section`, like the preview's body |
| The full behavior suite on the final state (spec 5, the dropdown removal and the styled select; `cirth.min.css` `b799f16c…16079c`): 4238 passed, 53 skipped, 48 failed, every failure a timeout of the 16 "every docs page" resilience tests in three engines. Cause: the shell's example page has no docs controls for the page audit to wait for; excluded from the page audits like the CRUD screens (`scripts/lib/docs-site.js`), the resilience file then passes alone, 72 tests in 3.7 minutes; `check:tooling`, `check:package` and `check:consumer` pass | `--workers=6`, 2026-12-12; load average 11 to 16 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| CSS review, 2026-12-11: `search` was not a flow block (`main > header + search + table` put the table against the filter); a hidden `div` first in a form or a card, and a closed manual popover after a paragraph, took the `div` relation; a shadow tree's top level took no relation at all, where `09edea832`'s parent-free relations applied; `div.container`'s children took only the text relations; a `div` after a fieldset took the element step where a block takes the group step | `tests/application-layout.spec.js`: 15 new cases fail on the build before the fixes and pass after; `:where(body, main, :host) > …` applies at zero weight in a shadow tree | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| D7 makes a table cell with an option 4px taller in the classless build | Rows with an option: 39.56px before and after, classless and default | `cellopt.cjs`, Chromium 149 | Invalid: no growth |
| D7 moves an option in an author's centred flex row | An option beside a button in `align-items: center`: its centre 8px off the button's on `09edea832`, 2px off now | Same script | Verified in Chromium 149 only; improved against `09edea832`; Firefox and WebKit not measured |
| A field capped at 40rem inside its label rises beside the label's text when the container is wider than the label's text plus 40rem | Fields at x 375 instead of 264 in a 1152px work area at 1440px; in the docs' 656px previews the line was too short to show it | `spec5/questions.cjs` before the fix; the width test now also checks the field's position, which fails on the earlier build in 36 cases | Chromium 149; the test in three engines | Verified; the measure moved to the label that holds the field |
| UX review: in a `.toolbar`, a title beside a filter whose field has a visible label centres on the label and the field together, 12.3px above the field's text; the page header's title is 10px above its buttons' centre | `spec5/questions.cjs`, `spec5-question-toolbar.png`, 1440 and 768px | Chromium 149 | Verified; open question 3 |
| UX review: at 40rem per field, single fields end at 904px while the error summary, a pair in `.row` and a `.group` end at 1416px (1440) and 1896px (1920) | Same script, `spec5-question-measure.png` | Chromium 149 | Verified; open question 4 |
| Shell recipe, accessibility round: the markup reads top bar, sidebar, work area; the first Tab lands in the bar; moving focus back up with Shift+Tab never stops under the bar at 1440x480, 390x640 and 320x600; the row's fade is at its end in both directions and a scrolled-to item stops 47px or more before it; in forced colors one bar on the current item and no fade | `tests/layout-recipes.spec.js` | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| `focus()` scrolls the narrow row to the focused item | Chromium and Firefox scroll it; WebKit 26.5 does not scroll the row on a programmatic focus (the item stays 162px past the row's end); `scrollIntoView()` reads the scroll padding in all three | Same test | Verified for Chromium and Firefox; Invalid for WebKit's programmatic focus; keyboard focus with Safari's "Tab to links" not run |
| Side labels at 320px with German labels and WCAG text spacing: no overflow; the label column is the longest word's width when that exceeds 40%; the narrowest field is 43% of the form | Same test | Three engines | Verified |
| In an element with the search role that holds a form, a field reached by Tab draws its own ring; on `09edea832` the group's rule removed it | `tests/application-layout.spec.js`, the landmark test | Three engines | Verified; fails on `09edea832` |
| Amendment of 2026-12-17, census: every page of the built documentation (429, redirects skipped) read before and after, at 1440px, element by element. The `div` relation moves no element of the documentation (the six margins that differ are on two pages whose text changed between the builds). The form measure narrows forms of 1310px to 640px in the specimens, cards and the shell page, rows of fields from 316px to 203px a field, and the documentation's preset menu from 99px to 128px (the select's floor) | `tmp/captures/scripts/spec5/census-div.cjs`, report `tmp/captures/2026-12-17/census-div.json` | Chromium 149 | Verified |
| Amendment of 2026-12-17, fixtures: in a block container two field wrappers touch, the submit button after them stands an element away, a heading after a div takes the section or group step, a fieldset the group step, a section the section step; in an author's flex row the button keeps the line; a stacked form is 640px wide and its summary, field, grid, row and group end on its edge, a filter and a form with a table keep their width | `tests/application-layout.spec.js`; both checks fail on the build before (the button at 0px, a form of 2464px) | Chromium 149, Firefox 151, WebKit 26.5 | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Keep the flow rules and retune their tokens | Design; keeps the editorial layer token-only (framework, 2026-12-06) | The editorial preset restores 32, 48 and 80px with tokens |
| A card is a group away from the block beside it, in block containers. Rejected: a `.stack` primitive; a stack in the shell recipe | Three-engine measurement above; UX review, 2026-12-06 | The flow alone reproduces C's work area, in and out of the shell |
| The cap becomes `100%`. Rejected: `none`, invalid inside `minmax()` | Measurement, three engines | Screens use the width they have and keep their gutters |
| The filter form as a native default on `search > form` | UX review, 2026-12-06; frequency | Every list screen has one, and `search` names it |
| Measures for wide screens: `75ch` for running text, `40rem` for form fields. Rejected: a cap on the container, which would also narrow tables and grids | Maintainer, 2026-12-07; visual audit, 2026-12-06 | Text and fields stay readable; dense content keeps the width |
| Shell and side labels as recipes | Scope review | Variations exceed one contract |
| The `div` and card relations with `+`, in block containers only. Rejected: `div` in the block list, which would space the items of every author row built from `div` | CSS review, 2026-12-06; the comment in `src/content/_flow.scss` | A wrapper must not glue blocks together, and rows of `div` stay intact |
| D7 fixed with a bottom margin on every choice option, and 8px at the end of a padded container accepted. Rejected: an accepted limit; restricting the option relation to known containers, which would take the 8px from options in a plain `div`; removing the last option's margin, which would offset it in a centred flex row | Maintainer, 2026-12-07; three-engine measurement above | Options align in any row, and the remedy for the extra space is application CSS, `.row` or `.grid` |
| The flow applies only among the children of a block container. Rejected: documenting `.toolbar` and `.actions` as the only way to lay controls in a row | Maintainer, 2026-12-11, from the capture of a `select` and a button in an author's flex row | An author's row of controls built from a `div` stays aligned without a class; the stacked form keeps its rhythm |
| In every other parent the relations that end on text apply (Q). Rejected: none outside block containers (S), which empties the docs' pages; text relations in a `div` only (P), which drops them in headers, quotes, list items, disclosures and cells; Q2, a `div` as a block among a block container's children | Maintainer, 2026-12-11, on the measurements above | Text keeps its rhythm wherever it is; what an author puts side by side never moves |
| The docs' example body and page content are unnamed `section` elements, block containers. Rejected: restating the flow in the docs' CSS, which crosses the example boundary | Maintainer, 2026-12-11, for the example body; the page content for the same reason (implementation) | An example's body stands for `body`; eight examples otherwise lose their fields' space |
| One `div` per field is documented, not spaced: the Forms page recommends the label that wraps its field | Maintainer, 2026-12-11 | Spacing two `div` siblings reaches every author grid built on a block container |
| A list takes the measure on its items | Implementation, 2026-12-11, from the docs census | A list laid out as a grid keeps its width; text in a list still wraps at the measure |
| In the filter form a field keeps no margin under a `label for`, and a segmented choice is as wide as its options | Implementation, 2026-12-11, comparing the band with variant C | The band matches C's heights at four widths |
| A `search` in a toolbar grows only when it holds a search field | Implementation, 2026-12-11, from `tests/table-card.spec.js` | A filter of a select and a button keeps its width |
| An element with the search role that holds a form is not a joined group | Implementation, 2026-12-11 | The group's descendant rules would square the filter's controls and remove their focus rings |
| The shell's bar mixes `max(95%, --cirth-floating-background-mix)` and blurs with the floating token. Rejected: the floating mix alone (88% fails on the canvas), a fixed 95% (translucent where Cirth's panels are opaque) | Implementation, 2026-12-11, measured | 4.5:1 at the worst scroll position, and the bar follows the presets and the schemes |
| `search`, the shadow host and the containers among the block containers; unrendered `div` elements out of the relations; a `div` after a fieldset at the group step | CSS review, 2026-12-11 | The list of what stacks follows what stacks; a hidden slot or a closed popover moves nothing |
| The field measure on the label that holds the field; the side labels' gaps derived (the group step and three quarters of the spacing); the docs' page outline placed explicitly 16px under the title's top, as it sat by accident before | Implementation and UX review, 2026-12-11 | A field never rises beside its label; the recipe's rows are no wider apart than the page's groups |
| A dropdown is not a filter field: the filter form lays out fields, selects and buttons, and a choice among values is a native `select` | Maintainer, 2026-12-12, removing the dropdown ([dropdown removal](dropdown-removal.md)) | The select keeps its semantics, and its picker is styled where the engine allows it |
| The shell's markup in reading order, with explicit placement; the narrow row's fade turned in RTL, a scroll padding before it, no fade and one bar in forced colors; a print rule; side labels on `fit-content(40%)` | Accessibility review, 2026-12-11 | The reading and Tab order match what the narrow layout shows; reflow holds at 320px with text spacing |

## Acceptance

- [x] Flow steps and the new relations in three engines (`tests/application-layout.spec.js`, new; `tests/flow-spacing.spec.js`, updated): C's work area at 24px without a stack; an author's flex row and grid of `div` and blocks keep 0; text keeps its relations in a `div` and every other parent; a `form { display: grid }` with a `div` shows the documented limit.
- [x] The filter form: equal to C on heights at 1440, 768, 390 and 320px (ledger, Chromium); no overflow with long labels, both directions, and every control on one bottom edge with a visible `label > select` and a hidden `label for` (tests, three engines); 16px between toolbar groups; a wrapped item at the line's start.
- [x] Containers uncapped in four builds; at 1440, 1920 and 2560px: paragraphs and list items within `75ch`, fields within `40rem`, tables and a grid of list items at the full track; variant C unchanged; the cap comes back with the token alone (the editorial preset itself is spec 6).
- [x] The shell and side-label recipes published with complete CSS, checked at 1440, 768, 390 and 320px, light, dark and forced colors (emulated).
- [x] D7 fixed: options in an author's grid and flex row aligned, in three engines, with a test that failed before; the space between options in a column unchanged; the extra space at the end of a fieldset documented on the Forms page with its remedy. The Layout pages' account of the flow is phase 4.
- [ ] Upgrading updated; the DTCG change listed (phase 4).

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Group, section and chapter steps tighten | Pages built on the rhythm | Load the editorial layer, or set the tokens |
| The container no longer caps | Pages that relied on 60rem | Set `--cirth-container-max-width: 60rem`, or load the editorial layer |
| In a block container a `div` gets space next to a block, and a card a group step | Layouts that relied on 0px or 16px | Set `margin-block-start` on the element |
| Choice options take a bottom margin: 8px more after the last option in a fieldset or a card | Forms with options at the end of a padded container | Remove it in application CSS, or lay the options out with `.row` or `.grid` |
| A form inside `search` is a row | Pages with a stacked search form | Move the fields out of `search`, or lay the form out in application CSS |
| `--cirth-container-max-width` loses its DTCG type | Tools that read its type from `tokens.json` | Read it as `unrepresented`; its CSS value is kept |
| Fields, buttons, options, forms and cards inside a `div` take no flow space | Pages that stack controls in a wrapper `div` | Put each field inside its label, or space the wrapper in application CSS; use a `section` only where the content is a section, and a `fieldset` only with its `legend` |
| An element with the search role that holds a form is no longer a joined group | Pages with `<div role="search"><form>…` styled as one control | Put the role on the form, or use `.group` inside it |
| List items take the reading measure | Lists of long items on wide screens, and lists of application rows with an action at the end, which stop at 75ch | Set `max-inline-size: none` on the items (open question 4) |

## Open questions

D7 was decided by the maintainer on 2026-12-07.

1. **A `div` used as a wrapper.** Closed 2026-12-11: in every parent that
   is not a block container the relations that end on text apply (Q);
   the docs' example body is a `section`; one `div` per field is
   documented, not spaced.
2. ~~**What follows a `div` in a block container.**~~ Closed 2026-12-17
   (maintainer): in a block container a `div` is a block for whatever
   follows it (a block, a heading, the first button, a fieldset, a
   section), and `div + div` stays 0. Implemented; the census of every
   docs page found no element of the documentation that moves, and the
   fixtures are in `tests/application-layout.spec.js`.
3. ~~**A toolbar's title beside a filter with visible labels.**~~ Closed
   2026-12-18 (maintainer, alternative b, after the captures in
   `tmp/captures/2026-12-17/decisions/decision-toolbar-title.png`): in a
   toolbar that holds a search, its headings, `hgroup` and search align on
   their last baseline, so the title sits on the fields' text; every other
   toolbar keeps its groups centred. Implemented, with a test.
4. ~~**The 40rem measure in a mixed form.**~~ Closed 2026-12-17
   (maintainer, alternative b): the measure is on the stacked form, and
   its fields fill it, so an error summary, a pair of fields in `.row` and
   a `.group` share its edges. A filter form and a form that holds a table
   or cards (`article`, `.card`) keep their width. Implemented. The two
   cases left from the same question, closed 2026-12-18 (maintainer): a
   list item that holds a control (a button, a form, a field, `.actions`)
   is an application row and keeps the list's width, its action at the
   end of the line; the filter's search field stops at
   `min(40rem, 100%)`. Implemented, with tests. In a toolbar the filter
   form of a search group keeps to the end (`justify-content: flex-end`),
   so the free space stays between it and the title. That rule reaches
   inside a group, against the toolbar's scope of
   [a semantic action bar](action-bar.md) ("the bar and its direct groups
   only"): the maintainer chose it as a documented exception on
   2026-12-18, and `tests/toolbar.spec.js` lists it as the only one.
