# Application layout

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 5; visual target variant C |
| Status | Draft, 2026-12-06; maintainer decision of 2026-12-11 on where the flow applies (Contract, open question 1) |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes: the flow tokens and the container cap change value; choice options take a bottom margin instead of a top one; running text and form fields take a measure on wide screens; in a block container a `div` next to a flow block gets space and a card is a group away from the block beside it; a form inside `search` lays out as a row; the cap loses its DTCG type |
| Related / supersedes | Revises the values of [container-owned flow](container-owned-flow.md) and the cap of [grid and row](grid-and-row.md)'s containers; branch †: the flow clauses of [card collections](card-collections-and-page-intro.md), [component rhythm](component-rhythm-and-card-composition.md), [natural-width actions](natural-width-actions.md), [page notices](page-notices.md) |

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
Selector cost: four zero-weight relations limited to block containers, and
one layout rule on `search > form`. Design tokens (DTCG) export:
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
builds), `main`, `article`, `section`, `aside`, `form`, `fieldset`,
`dialog` or a card. Among the children of a block container, with the
`+` combinator:

- a `div` directly after a flow block (an element the flow module treats
  as a block: paragraphs, lists, tables, forms, cards and the others listed
  in `src/content/_flow.scss`), and a flow block directly after a `div`,
  take the element step (today 0px); two `div` siblings take none;
- a card and the flow block or `div` beside it, in either order, take the
  group step, as two cards already do anywhere.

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
block container the flow is unchanged. What a `div` used as a plain
wrapper inside a block container gets is open question 1.

### Choice options and grids that own their gap (D7)

Today the flow spaces siblings with a top margin on the second of two: a
choice label after a choice label gets 8px (`--cirth-flow-line`). The rule
cannot see how the parent lays its children out, so when an author puts
the same labels in a row with their own `display: grid` or `flex`, the
first option sits at 0 and every following one 8px lower (D7).

Choice options (`label:has(> [type="checkbox"], > [type="radio"])`) take a
bottom margin instead: every option gets `--cirth-flow-line` at its block
end, and an option directly after an option gets no top margin. In a
column nothing changes (8px between options, and the last option's margin
collapses into the space before the next block); in an author's grid or
flex row every option has the same margin, so the row is aligned.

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
- a search field grows (basis 12rem); other fields, selects and dropdowns
  keep their natural width; buttons keep it too, even alone on a line;
- under 48rem the search field takes a line of its own and the other
  fields share the following lines, growing to fill them.

Fields keep the labels their authors write; Cirth adds none.

In a `.toolbar` (an existing primitive), the `search` element grows (basis
24rem) beside the toolbar's other groups; controls inside a group are 8px
apart and the groups 16px; when the groups wrap, each line starts at the
inline start, so an item alone on a line does not stay at the end.

### Width

`--cirth-container-max-width` becomes `100%`: `.container` and the
classless landmarks keep their gutters, their named lines and their grid,
and stop capping. The token sits inside `minmax(0, …)`, where `none` is not
a valid track size. `.container-fluid` stays as it is. The editorial layer
restores `60rem`.

**Measures for wide screens.** Uncapped, a field in a form reaches 1824px
at 1920px and a paragraph more than 200 characters a line. So, in every
build:

- running text (`p`, `ul`, `ol`, `dl`, `blockquote`) takes at most `75ch`,
  about 88 characters of 14px system text, except inside `nav`, `details`,
  `menu`, table cells and `.toolbar`, where lists and text belong to a
  component;
- a field in a form (text-like inputs, `select`, `textarea`) takes at most
  `40rem`, except inside `.grid`, `.row`, `.group`, `.toolbar` and the
  filter form, which size their fields themselves;
- tables, toolbars, `.grid`, `.row` and cards keep the full width.

Both are `max-inline-size`, so nothing narrower changes: variant C at
1440px keeps every box.

### Shell recipe

A documented recipe, with its CSS in the open, from the visual target's
`app.css` and `layered.css`:

- `body` as a grid: a 15rem sidebar spanning the rows, a sticky top bar, a
  work area (`main`) with 24px of padding; the grid owns its gap and
  resets its children's margins;
- the sidebar sits on the canvas without an edge;
- the top bar is the canvas, mixed with transparency over what scrolls
  beneath and blurred (`blur(16px) saturate(1.4)`); its mix follows the
  translucency floor of [depth and light](depth-and-light.md), so its link
  and muted text hold 4.5:1 at the worst scroll position (variant C's 72%
  falls near 3.6:1 under a primary button by the audit's estimate, and
  needs about 95%); opaque in forced colors, with more contrast and with
  reduced transparency;
- its bottom edge, at 60% of the muted edge, starts at the work area's
  content edge, not at the sidebar's, since the sidebar has no edge;
- the work area needs no stack: the relations above space its children;
- under 48rem: the sidebar becomes a scrolling row under the top bar, with
  a static fade at its inline end and the current item's bar on its bottom
  edge; the breadcrumb keeps its own line; scrolled, only the search row of
  the top bar stays (`inset-block-start` negative by the breadcrumb line);
- `scroll-padding-block-start` keeps focus out from under the top bar.

### Side-by-side labels recipe

A form whose labels sit beside their fields: a two-column grid,
`max-content` for the labels and `minmax(0, 1fr)` for the fields, each row
on `subgrid`; 12px between a label and its field, 28px between rows; no
breakpoint, because the longest label sizes the column. `subgrid` is at
the floor (Chrome 117, Firefox 71, Safari 16). The recipe resets its rows'
margins, as a grid that owns its gap.

### Not promised

No shell class, no collapsing sidebar behavior, no sticky positioning in
the core. No maximum width for very wide screens.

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
| The side-by-side recipe holds with long translated labels | Not built | None | Reported |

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

## Acceptance

- [ ] Flow steps and the new relations in three engines (`tests/flow-spacing.spec.js`, updated): C's work area at 24px without a stack; an author's flex row and grid of `div` and blocks keep 0; a `form { display: grid }` with a `div` shows the documented limit.
- [ ] The filter form at 1440, 768, 390 and 320px equal to C within 0.5px on heights, no overflow with long labels, both directions; with a visible `label > select` and a `label for` field, every control on one bottom edge and no label alone at a line's end; 16px between toolbar groups; a wrapped item at the line's start.
- [ ] Containers uncapped with seven tracks and their gutters in four builds; a classless page and `main.container` at 1440, 1920 and 2560px: paragraphs within `75ch`, fields within `40rem`, tables at the full track, variant C unchanged; the editorial preset restores 60rem with the token alone.
- [ ] The shell and side-label recipes published with complete CSS, checked at 1440, 768 and 390px, light, dark and forced colors.
- [ ] D7 fixed: options in an author's grid and flex row aligned, in three engines, with a test that failed before; 8px between options in a column unchanged; the extra 8px at the end of a fieldset and a card documented on the Forms and Layout pages with its remedy (application CSS, `.row`, `.grid`).
- [ ] Upgrading updated; the DTCG change listed.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Group, section and chapter steps tighten | Pages built on the rhythm | Load the editorial layer, or set the tokens |
| The container no longer caps | Pages that relied on 60rem | Set `--cirth-container-max-width: 60rem`, or load the editorial layer |
| In a block container a `div` gets space next to a block, and a card a group step | Layouts that relied on 0px or 16px | Set `margin-block-start` on the element |
| Choice options take a bottom margin: 8px more after the last option in a fieldset or a card | Forms with options at the end of a padded container | Remove it in application CSS, or lay the options out with `.row` or `.grid` |
| A form inside `search` is a row | Pages with a stacked search form | Move the fields out of `search`, or lay the form out in application CSS |
| `--cirth-container-max-width` loses its DTCG type | Tools that read its type from `tokens.json` | Read it as `unrepresented`; its CSS value is kept |

## Open questions

D7 was decided by the maintainer on 2026-12-07.

1. **A `div` used as a wrapper.** With the flow only in block containers,
   the children of a `div` take no flow space: in
   `<article><div><p>…</p><p>…</p></div></article>` the paragraphs would
   touch. Proposed: inside a `div`, keep the relations of text blocks
   (paragraphs, lists, headings, tables, quotes, figures) and drop those
   of controls (fields, buttons and choice options), which are the ones
   that stand side by side in an author's row. To be measured on rows,
   wrappers and the docs pages before it is decided.
