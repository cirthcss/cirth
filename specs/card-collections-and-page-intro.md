# Card collections and the page introduction

| | |
| --- | --- |
| Issue | None yet: UX/UI audit of 2026-11-05, items A1, A5 and A6 (audit) |
| Status | Branch implementation in `392b87aca`; unreleased. Dated sections retain their historical implementation and verification state |
| Baseline | `171ac1052420ce7dce08a63606f3aea65d644f13` on `docs/recipes-page`, package `@cirthcss/cirth` 0.17.0, with the local diff recorded in [component rhythm and card composition](component-rhythm-and-card-composition.md) |
| Breaking | Yes: in a `.grid`, a card with a direct `footer` lays out its children in a column and puts the footer on its bottom edge; the first block after a page's `main > header` gains the section step |

## Next direction, 2026-11-14

[Native defaults and API reduction](native-defaults-and-api-reduction.md)
selects the next contract. Retain grid/footer stretching and document flow
while allowing the reduction draft to own table-card insets and native
command-footer layout. Do not restore padding/gaps removed by the qualifying
body contract.

The implemented rules and acceptance below describe the existing candidate,
not approval of the next API. Historical Verified/Reported/Invalid evidence
retains its original scope; this edit changes no stylesheet.

Current scope, 2026-11-13: The [table presentation draft](table-presentation.md) proposes a table-only
card-body exception. It preserves grid stretching and footer placement;
those layouts must not restore outer padding or gaps in a qualifying table
card once that draft is implemented.

A card in a `.grid` used to stretch to the height of the tallest card in its
row while its content kept the normal block flow, so a closing `footer` band
ended wherever the content ended and the frame carried an empty zone below
it: 105, 243 and 483px in the fixtures below. After this change the cards
of a row still share its height, and a card with a footer puts that footer
on the row's bottom edge: the band closes the card, the footers of a row
line up, and the row's spare height sits between content and footer.
Separately, a page's introduction (`main > header`) touched the first block
after it (0px), while later top-level sections were 80px apart; the block
after the introduction now opens at the section step, 48px. Both are
library defaults, reproduced with `dist/cirth.min.css` alone, and neither
changes a token or the palette. The first changes the formatting context of
a card with a footer inside a `.grid`, and only of that card.

## Contract

After this lands:

### In a `.grid`, a card with a footer closes on its bottom edge (class builds)

- Cards in a `.grid` keep the grid's stretch: the cards of a row share its
  height. Cirth sets no `align-self` on them, so `align-items` or
  `place-items` on the grid reaches cards like any other cell.
- A direct `article` child of `.grid` with a direct `footer`, unless it is
  `[hidden]`, is a column flex container. The child just before the footer
  takes `margin-block-end: auto`, so it absorbs the row's spare height and
  the footer sits on the card's bottom edge, bleeding into the padding as
  before. The footer keeps its own `margin-top`, so in the tallest card of a
  row the band stays at its usual distance from the body (24px at the
  default). When the element just before the footer is never rendered (a
  `script`, `template`, `style`, hidden input, `[hidden]` element, or a
  closed dialog or popover), the one before it takes the auto margin.
- Selectors: `.grid > :where(article:has(> footer):not([hidden]))` and
  `> :where(:has(+ footer), :has(+ :is(…unrendered…) + footer))`. Nothing
  weighs more than `.grid`. The rules sit in `@layer cirth`, so an author's
  rule on the card or its children wins, unlayered or in a layer after
  `cirth`. In the block flow an auto margin is zero, so
  `.grid > article { display: block; }` gives the card exactly its previous
  layout.
- In such a card, every child is a flex item. Text or an inline element
  written straight into the article, without a paragraph, takes a line of
  its own; a direct `button` or `img` is as wide as the card; a direct float
  does not float, and an image with only a `height` attribute is stretched.
  Margins between children are one-sided relations, so the flow inside the
  card measures as before.
- A card without a footer is unchanged: block flow, content at the top,
  spare height at the bottom. So are cards outside a `.grid` and cards inside
  a grid cell (`.grid > li > article`).
- The classless builds emit no `.grid`, so they emit nothing new.

It does **not** promise:

- a void-free row. How much spare height a card shows depends on its
  content and on how many columns the grid has at that width; both are the
  author's. `.grid { align-items: start; }` gives every card its own height;
- footers on the edge outside a `.grid` (a `.row`, an author's flex or grid);
- a masonry arrangement. CSS cannot place a short card under another one
  within Cirth's browser floor.

### The page introduction relates to what follows it (all builds)

- The first element after `main > header` takes
  `margin-block-start: var(--cirth-flow-section)` (48px at the default),
  at zero specificity, unless it is an overlay.
- An overlay there (`dialog`, `[popover]`) keeps its own margins. One
  element that is never rendered between the header and the content (a
  `script`, `template`, `style`, hidden input, `[hidden]` element, or a
  closed dialog or popover) is stepped over, so the content still opens at
  the step.
- The step is the one a block already takes before an `h2` in unsectioned
  content, so wrapping the page's chapters in `section` no longer moves the
  first heading: `main > h1 + p + h2` and `main > header + section > h2` put
  the `h2` at the same distance from the introduction.
- `main > section + section` keeps the chapter step (80px). The introduction
  is not a chapter, and other headers are untouched: a card's bands
  (`article > header`), a dialog's header (`dialog > article > header`), a
  popover's content and a `section > header` keep their own context.
- Only that first element is affected (`+`, not `~`): a `div` or a button
  further on gets no new space.
- In the scoped builds the relation applies to a `main` inside the scope
  root, as the chapter relation does; a `main` that is itself the
  `.cirth` root does not take it.

## Evidence ledger

The 2026-11-05 fixture files, captures and logs below lived in a session
scratchpad and in `/private/tmp`; an overnight reboot on 2026-11-06 deleted
them. The rows keep their verdicts as runs of that day; their artifacts are
no longer available, and the paths stay only as references.

Fixtures: `cards.body.html` and the four prototype variants in the session
scratchpad `fixtures/` folder, rendered over `dist/cirth.min.css` 0.17.0 at
the baseline with the local diff, SHA-256
`a8d268b655bbc6db22f3e18b6597956744ad9e05d56c1545baa65e1d3fb790bc`, Chromium
149.0.7827.55, 1440×900, 390×900 and 320×900, light and dark. A prototype is
a `<style>` element in the fixture page, not library code.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| A footer band ends far above a stretched card's edge | 1440px: 105px (`t-banded`), 243.1px (`f-actions`), 483.6px (`p-inline`) between the footer and the card's inner bottom edge; 0px for the tallest card of each row | `proto/measurements.json`, variant `base` | Verified |
| The audit's 195.1px and 220.1px footer gaps | Measured by the audit on its own fixture, same artifact and browser | `/private/tmp/cirth-ux-audit-2026-11-05/geometry.json` | Reported |
| The voids disappear at 390 and 320px | One column: every card has its own row, footer-to-edge 0px in all variants | `proto/measurements.json`, 390 and 320px | Verified |
| Natural height removes every internal void | `align-self: start`: footer-to-edge 0px and no space after the last child, every card, every width | Variant `A-natural` | Verified |
| Aligned closures move the void instead of removing it | Flex column with `margin-block-start: auto` on the footer: the footer reaches the edge, but 129, 146, 267.1, 486.6 and 524.6px open between the body and the band; footer-less cards keep 170, 179 and 369.1px under their content | Variants `B-aligned-all`, `C-aligned-footer` | Verified |
| Aligned closures change the article's formatting context | A link and a `small` written straight into the article stop sharing a line (`inlineSameLine` false); the gap above the link drops from 3 to 0px | Same variants, card `p-inline` | Verified |
| Flow inside a card is the same in every variant | List, table, figure, quote and fieldset gaps 8, 16, 16, 16, 32 and 24px in all four variants | Card `p-flow` | Verified |
| A flex article would stretch a direct `button` to full width and stop direct floats | Follows from flex layout; not rendered | UX review of the captures, 2026-11-05 | Reported |
| The page introduction touches the first section | `main > header + section`: 0px; `section + section`: 80px | Variant `base`, all widths; the audit's fixture measured the same | Verified |
| The section step keeps the first heading where unsectioned content puts it | Prototype `main > header + section` at 48px; `p + h2` is 48px by the existing relation | `proto/measurements-a6.json`, `top-A6-*.png` | Verified |

First implementation, 2026-11-05, with natural heights in a `.grid`; the
maintainer replaced that part of the contract on 2026-11-06 (see the
revision below). Artifact: `dist/cirth.min.css` built
from the working tree with this change, SHA-256
`5c66728c191a38f095516f2aad8be9bf0c6bca3f78508b0e740baccb9baf7251` for the
first implementation and
`23f97757adde0276c8ff72f58b0cc6438e31e83380f0d0298a8df546eefd9f43` after the
correction below, built in an isolated copy of the sources (the
maintainer's dev server keeps the working tree's own `dist/`). Chromium
149.0.7827.55, Firefox 151.0, WebKit 26.5.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The new layout and flow tests fail on the previous artifact | 8 failures: cards at 960 and 600px in the default and scoped builds (footer 96px above the edge), and the introduction at 0px in all four builds; 390/320px and the restoring override already pass, as guards | `tests/layout.spec.js`, `tests/flow-spacing.spec.js`, Chromium, before the source change | Verified |
| They pass on the new artifact | 171 tests of both files pass in three engines, including every earlier layout and flow case | Same files, three engines | Verified |
| The fixture keeps no void and the inline content | Every card at 1440, 390 and 320px: footer-to-edge 0px, no space after the last child, inline children on one line, introduction 48px, chapters 80px, no document overflow | Fixture over the new artifact, `fixtures/after/measurements.json`, Chromium | Verified |
| Stylesheet gates pass | `lint`, `build`, `check:dist`, `check:size`, `check:tokens` (717 colour comparisons, three engines), `docs:build`; default build 17,417 B gzip against 17,500 | Isolated copy, terminal logs | Verified |
| The first form of the introduction relation was safe for any next element | It was not: an independent review found that a dialog or popover right after the header would lose its own margins, and a script in between would take the relation from the content. A test with a script, template, hidden input, closed dialog and popover in between, and an open modal after the header, failed in the default and classless builds (0px instead of 48px) | `tests/flow-spacing.spec.js`, Chromium; first implementation | Invalid |
| The corrected relation skips overlays and one unrendered element | The same test and every earlier layout and flow case pass: 177 tests in three engines | Same file, `dist/cirth.min.css` after the correction | Verified |
| The optional aligned closures documented on the Card page behave as described (superseded on 2026-11-06: no longer optional, no longer documented as a customization) | Over the new artifact: footers at the edge, 129 to 267px moved above the band, footer-less cards at their own height (147px beside 317px), inline children no longer on one line | Variant `C-documented`, `fixtures/after-customization/measurements.json`, Chromium | Verified |
| The copied full HTML of every demo reproduces its preview | Copy button, then a page with only `dist/cirth.min.css`: same elements, attributes, computed look and boxes within 1px; every page with a demo, light and dark; the staged modal excluded. Fails on the previous site for Text inputs and Typography | `tests/docs-boundary.spec.js`, three engines | Verified |
| The repository's visual suite tells this change apart | Not by itself: against the local baselines, with updates disabled, the previous and the new site both give 0 passes, 624 mismatches and 682 missing expectations. Comparing the actual images of the two runs: 398 identical, 226 changed, all on pages this work edits or on a search index and a size figure that follow from it, plus four caret-only home captures. Routes without an expectation (Card, Recipes, Grid) write no image and rest on the captures above | `evidence/visual-compare-dirs.json`; baselines and manifest unchanged | Invalid |
| The final artifact passes the repository's gates | `lint`, `build`, `check:dist`, `check:size` (default 17,457 B gzip against 17,500), `check:tokens`, `docs:build`; `check:behavior` 2,772 passed, 18 skipped, 1 failed: a Firefox search-results wait in `tests/shell-overlays.spec.js` that passes 15 of 15 times alone in three engines and with its whole file; `check:a11y` reports no new WCAG 2.0–2.2 A/AA violation over 127 pages, four themes and three modes | Final artifact above, isolated copy, `evidence/final/` | Verified |
| No colour moved | 12,912 resolved custom properties and computed colours of the root and a card, before against after, default and three presets, light and dark, three engines: no difference. No theme or preset source changed in this intervention | `evidence/palette-compare.json` | Verified |

Revision, 2026-11-06. The maintainer kept equal heights in a `.grid`,
attributing a row's spare height to its content and to the grid's column
count, and chose footers on the bottom edge for cards that have one
(variant C of the comparison above), without any `align-self` on cards.
Artifacts: `dist/cirth.min.css` original
`a8d268b655bbc6db22f3e18b6597956744ad9e05d56c1545baa65e1d3fb790bc`
(rebuilt from the original grid and flow sources, identical), first
implementation `23f97757adde0276c8ff72f58b0cc6438e31e83380f0d0298a8df546eefd9f43`,
revision `49832bae14b8ccbbcf52bd63af193640b93f88d9dac6f70b353a186b8374e5a9`
and, after the review below, `31e8ffacc2f7d2d509b037af59c3b817a1eca65c845c8eb025d7f6c0c2cef2fc`,
each built in an isolated copy of the sources. Chromium 149.0.7827.55,
Firefox 151.0, WebKit 26.5. Evidence in this session's scratchpad, which is
temporary.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The revised grid tests fail on the first implementation | 8 failures (a card with a footer stays in block flow and at its own height, default and scoped builds, 960/600/390/320px) and the `align-items: end` test (cards kept their own `align-self`) | `tests/layout.spec.js`, Chromium, over `23f97757…` | Verified |
| A same-line check that compares the tops of `a` and `small` is reliable | It is not: Firefox draws a 14px `small` 2px below the 16px link on the same line. The check now asks for vertical overlap and order | `tests/layout.spec.js`, Firefox 151.0 | Invalid |
| The revised tests pass, with every earlier layout and flow case | 177 tests in three engines | `tests/layout.spec.js`, `tests/flow-spacing.spec.js` over `49832bae…` | Verified |
| A card with a footer closes on the row's edge, footers line up, the flow inside is unchanged | Fixture at 1440, 390 and 320px: footer-to-edge 0px for every card with a footer; the three plan cards' calls to action at the same height at 1440px (32px apart from one plan to the next on the original and on the first implementation); list, table, figure, quote and fieldset gaps 8, 16, 16, 16, 32 and 24px as before; introduction 48px; no document overflow. Identical in three engines | Recreated fixture, `fixtures/rev2/measurements.json` against `orig/` and `iter1/` | Verified |
| The formatting-context cost is limited to cards with a footer | A link and a `small` written straight into the article share a line in a card without a footer and do not in one with a footer | Same fixture, cards `x-inline-nofooter` and `x-inline` | Verified |
| The first revision kept the band's distance in every case | It did not: an independent review found that a `template` just before the footer, or `display: block` on a card with inline content before it, left 0px between body and footer. Tests with a template before the footer (all widths, default and scoped) and with `display: block` and inline content failed | `tests/layout.spec.js` over `49832bae…`, Chromium | Invalid |
| The corrected rule keeps the distance, skips unrendered elements and restores the old layout under `display: block` | The same tests, a hidden card with a footer, `align-items` in the scoped build and every earlier layout and flow case: 183 tests in three engines. With `display: block`, a direct button (59px), a 48px-high image (80×48) and the footer's position (130px from the card's top) equal the original's in three engines | `tests/layout.spec.js`, `tests/flow-spacing.spec.js` and a probe over the corrected artifact | Verified |
| A direct button or height-only image fills a card with a footer | Button 59 → 422px, image 80×48 → 422×48 in a 472px card, three engines; previously a `Reported` inference of the UX review | Same probe | Verified |
| The final artifact passes the repository's gates | `lint`, `build`, `check:dist`, `check:size` (default 17,527 B against 17,800), `check:tokens`, `docs:build`; `check:behavior` 2,780 passed, 17 skipped, 0 failed, including copy-path parity for every demo with the modal also compared open; `check:a11y` reports no new WCAG 2.0–2.2 A/AA violation; resolved colours unchanged against the original (12,912 values, three engines); the visual suite, run without updates and without machine load, gives 624 mismatches, 682 missing expectations, 122 skips and no error, with changed actual images only on edited pages; baselines and manifest unchanged | `31e8ffac…`, isolated copy | Verified |
| The default and scoped builds stay within their gzip budgets | They do not: 17,527 B against 17,500 and 17,785 B against 17,750. Both budgets rise to 17,800 and 18,050 B in `scripts/check-css-size.js`, as that file asks for a deliberate default, and the maintainer does not want size to steer this decision | Corrected artifact, `npm run build` | Invalid |
| The revision passes the repository's gates | `lint`, `build`, `check:dist`, `check:size` (default 17,490 B gzip against 17,500), `check:tokens`, `docs:build`; `check:behavior` 2,774 passed, 17 skipped, 0 failed, including copy-path parity for every demo, the modal now included; `check:a11y` reports no new WCAG 2.0–2.2 A/AA violation over 127 pages, four themes and three modes | `49832bae…`, isolated copy | Verified |
| No colour moved since the original | 12,912 resolved custom properties and computed colours, original against revision, default and three presets, light and dark, three engines: no difference | `evidence/palette-compare.json` | Verified |
| The visual suite separates the revision from the first implementation | Partly. Both runs, with updates disabled against the unchanged local sets, give 0 passes; under heavy machine load 23 and 52 tests timed out, and the 52 rerun alone end as mismatches or missing expectations, none as an error. Of the actual images both runs wrote, 416 are identical and 164 differ: the pages whose listings or snippets changed, the open modal, search results and a size figure, plus 6 to 35 pixels at an edge on six untouched pages, which is rasterisation noise. Routes without an expectation write no image; their captures are compared directly | `evidence/visual-compare-iter1-rev2.json`, `evidence/pages-iter1`, `evidence/pages-rev2`; baselines and manifest unchanged | Invalid |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Equal heights in a `.grid`; a card with a footer closes on its bottom edge (variant C) | Maintainer, 2026-11-06 | A row's spare height comes from its content and from the column count, both the author's. A collection reads as one when its cards and their closing bands line up, as in the Pricing recipe. Footer-less cards look the same under variants B and C, so the flex context is limited to cards with a footer, whose documented patterns already wrap inline content in a paragraph |
| No `align-self` on cards | Maintainer, 2026-11-06; independent CSS review | `align-items` on the grid is the control an author expects; a per-card `align-self` silently overrode it |
| Superseded: natural height by default | First implementation, 2026-11-05 | Removed every void without a new formatting context, but rows became ragged, the Pricing calls to action sat at different heights and the grid's `align-items` no longer reached cards. Replaced on 2026-11-06 |
| Rejected: aligned closures for every card in a grid (variant B) | Rendered comparison | The same look as variant C for cards without a footer, with the formatting-context cost on all of them |
| Superseded: rejecting variant C for "two behaviors in one row" | First implementation, 2026-11-05 | Under equal heights, cards with and without a footer differ only in where their spare height sits; the Card page asks for one anatomy per collection |
| Superseded: `> :where(article)` with `align-self: start` | First implementation, 2026-11-05 | It overrode the grid's `align-items`; no rule now sets the cards' alignment |
| The auto margin on the child before the footer, not on the footer | Independent CSS review, 2026-11-06 | The footer keeps its own distance from the body, an unrendered element before it cannot remove that distance, and `display: block` restores the previous layout exactly |
| Rejected: a class or token for aligned closures | Prompt | It became the default for cards with a footer; an opt-out is plain CSS (`display: block` or `align-items`) |
| Section step after the introduction | Prototype and review | Equal to `p + h2`, so markup with and without `section` agrees; the chapter step made the introduction weigh like a chapter and pushed the first card 32px down at 390px |
| Rejected: chapter step after the introduction | Same | Wrapping chapters in `section` would move the first heading 32px further than unsectioned content puts it |
| Rejected: making `header` a flow block | Design | Card, dialog and popover headers would take relations they do not have today |
| Metadata in a `small` paragraph, actions or operational state in a `footer` band | UX review; Card page | A band costs about 75px at the default; for one line of metadata it is about a fifth of a media card. The global band treatment stays; the documented patterns change |

## Acceptance

- [x] `tests/layout.spec.js`: in the default and scoped builds, in a
      three-column grid (960px), a two-column one (600px), and at 390 and
      320px, a card with a footer closes on its bottom edge, the tallest one
      keeps the band's distance from its body, cards without a footer keep
      the block flow and their inline content on one line, every cell takes
      the row's height, and `align-items` on the grid reaches the cards; the
      classless builds emit no `.grid` (existing test).
- [x] `tests/flow-spacing.spec.js`: `main > header + *` measures the section
      step in all four builds, `main > section + section` stays at chapter,
      and card, dialog and `section` headers are unchanged; an overlay keeps
      its margins, an unrendered element in between is stepped over, and a
      later element takes nothing.
- [x] Every card variant of the fixture: no space after the footer, flow
      inside the card unchanged, overrides (zero and raised padding tokens)
      unchanged. Fixture in Chromium; builds and presets through the card
      band test in `tests/flow-spacing.spec.js` and the full behavior suite.
- [x] The Card, Grid and Upgrading pages describe the default, its cost in
      a card with a footer, `align-items` for cards at their own height and
      `display: block` for the previous flow.
- [x] Before/after captures of the fixture and the affected pages,
      palette compared with the baseline.

## Migration

| If you | Then |
| --- | --- |
| Wrote text, links or buttons straight into a card with a footer in a `.grid` | Wrap them in a `p`, or keep the block flow with `.grid > article { display: block; }` |
| Relied on a card's footer ending where its content ends, in a `.grid` | `.grid > article { display: block; }` |
| Want every card at the height of its own content | `.grid { align-items: start; }` |
| Spaced a page introduction yourself (`main > header { margin-block-end: … }`) | Remove it, or zero the new relation: `main > header + * { margin-block-start: 0; }` |
| Built a card grid as `.grid > li > article` | Nothing: those cards are not direct children of the grid |

## Open questions

None blocks this change. Three are left to later changes, each with its own
evidence:

1. **Columns that suit the content.** The maintainer notes that a grid can
   keep two long cards beside a short one where a narrower layout would read
   better. Column count follows `--cirth-grid-min-column` and
   `--cirth-grid-max-columns`, per grid; whether a collection needs another
   default belongs to [grid-and-row](grid-and-row.md), with its own evidence.
2. **A line of natural-width actions that wraps with a gap.** Buttons written
   into a paragraph wrap with 0px between lines: 320px with short labels,
   any card width with long ones (`fixtures/actions.cjs`, Chromium
   149.0.7827.55). `.row` wraps 16px apart but always fills, and in a
   three-column card it always stacks. Card footers, form actions and
   possibly dialog footers (same inline mechanism, not measured) would use
   it. No API is added here; the Card page recommends `.row`.
   Closed on 2026-11-08 by [natural-width actions](natural-width-actions.md):
   `.actions`, 8px on both axes; the Card page now uses `footer.actions`.
3. A `section > header` followed by content still gets no relation; the
   documentation site spaces its own. Whether it should take the group step
   needs evidence of its own.
4. **Printing a card with a footer.** Firefox fragments flex containers less
   gracefully than blocks across pages. Not rendered here; print rules may
   want `display: block` for these cards. Reported by the independent CSS
   review, 2026-11-06.
