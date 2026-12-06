# Sticky table headers

| | |
| --- | --- |
| Issue | gh#149 |
| Status | Decisions recorded 2026-11-13 before source; branch implementation in the working tree of `docs/recipes-page` over `b75dec5cc`, committed in `7dff80b0d`, unreleased; **withdrawn from the core 2026-11-14**, replaced by an application recipe (also in `7dff80b0d`) |
| Baseline | `b75dec5cc` on `docs/recipes-page`, package 0.17.0; source inspection only |
| Breaking | Additive opt-in; adds `--cirth-table-sticky-inset`; `.sticky-header` collisions need review |
| Depends on | [Table presentation](table-presentation.md); composes with [sortable headers](sortable-table-headers.md) |

## Implemented direction, 2026-11-14

Withdrawn from the core 2026-11-14, in the working tree over `b75dec5cc`
(uncommitted): `table.sticky-header`, `--cirth-table-sticky-inset`, the
separated-border rule, the scroll margins, the focus raise and the print
compensation are in no build. Sticky headings are an application recipe on
the Data table pattern page, with its own CSS and script, its scroll region,
measured head clearance, focus handling and print behaviour, checked by
`tests/table-sticky-recipe.spec.js`; the native table is the fallback. The
focus-over-head workaround was not carried over. See [native defaults and API reduction](native-defaults-and-api-reduction.md) (decision
9); the contract and evidence below are history.

The rules and acceptance below are the earlier candidate, kept as history;
where they differ, the reduction spec owns the current clause. Their
Verified/Reported/Invalid evidence keeps its original scope and artifact.

Keep column headings visible in a declared scrolling context without
changing table semantics. The table opts in with `.sticky-header`. Cirth
owns sticky presentation; the application owns scroll height and shell inset.

## Contract

- Class builds only: `table.sticky-header > thead` is one sticky group at
  `inset-block-start: var(--cirth-table-sticky-inset)`, default `0px` from a
  public theme role. Stick the group rather than each `th` independently so
  multiline and multiple header rows keep their native relative positions.
- `--cirth-table-sticky-inset` accepts a nonnegative CSS length and inherits
  from the local region/table context; declare its default on theme roots,
  not unconditionally on each table. It follows configurable token prefixes
  and is included in exports and documentation like other public roles.
  It offsets the active scrollport, not the document in every anatomy.
- Element scrolling: place the table directly in `.overflow-auto` with an
  application-defined maximum block size. That region is the scrollport;
  keep inset zero unless that region itself contains overlaid chrome.
  Adding a page-shell height here would leave an unintended gap.
- Page scrolling: use a table without an intervening overflow ancestor;
  inset may match sticky page chrome. An unconstrained `.overflow-auto`
  still captures sticky positioning and does not promise viewport sticking.
  Document these as separate supported compositions.
- Ordinary/card heads paint an opaque current surface, using the inherited
  Cirth surface role; frame heads retain their opaque recessed surface.
  The group sits above scrolling cells in a local stacking context, below
  dialogs/popovers. It must not cover its own sort controls or their focus.
- A group's lower rule remains continuous while scrolling. Collapsed
  borders cannot do it in any engine, so a sticky-header table separates
  its borders at zero spacing (decided 2026-11-13, below).
  No clone of the header, absolute-positioned replacement or JS sync.
- At rest, text alignment, padding and width match the non-sticky table.
  Native column associations, RTL and multirow `scope`/`headers` remain.
  Ensure a focused body control can scroll fully clear of the sticky head;
  account for actual header height, including wrapped/multiple rows.
  CSS-only geometry must establish this, or document a narrower supported
  anatomy here before coding; do not silently permit obscured focus.
- Under print in every main build, reset sticky positioning, inset and
  stacking; remove the scroll container's height/overflow constraints.
  Keep the native `thead` group eligible to repeat on printed pages.
  No separate print stylesheet is required or reintroduced.

```html
<div class="overflow-auto" style="max-block-size: 24rem"
     tabindex="0" role="region" aria-labelledby="sticky-caption">
  <table class="sticky-header">
    <caption id="sticky-caption">Records in a scrolling region</caption>
    <thead><tr><th scope="col">Name</th><th scope="col">Status</th></tr></thead>
    <tbody><tr><th scope="row">First record</th><td>Ready</td></tr></tbody>
  </table>
</div>
```

The single inline dimension defines application viewport geometry. All table
appearance comes from Cirth. Populate enough records to demonstrate vertical
scrolling; one-row content correctly has nothing to stick during local
scrolling. The page-scroll specimen omits this wrapper and applies any shell
inset through the public token.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Current table source contains no sticky-heading opt-in | Source inspected | `src/content/_table.scss` at `b75dec5cc`, package 0.17.0; `rg -n 'sticky' src/content/_table.scss` has no matches, 2026-11-13 | Verified |
| Main builds already own print behavior | Local print contract and entry points inspected | [Print in main builds](print-in-main-build.md), `src/cirth.scss`, `src/utilities/_print.scss` at the same commit; source only | Verified |
| Group sticking, focus clearance and border painting work across maintained engines | Issue request and proposed anatomy; no browser run yet | Pending acceptance, not a compatibility claim | Reported |

### Implementation results, 2026-11-13

Over the working tree over `b75dec5cc` (uncommitted), package `@cirthcss/cirth` 0.17.0, `dist/cirth.min.css` SHA-256 `173a37b8661b90513451a7e46a4178365dbddb3da27dacccc796a11ffeb6270c` (`dist/cirth.css` `f31352a9…`), built in an isolated copy; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 (Playwright 1.61.1, macOS 26.7.1).

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| In a constrained region the head sticks at the inset (0px, then 8px set on the region), on the opaque inherited surface, the caption scrolling away; the rule's pixels lie under the stuck head | `tests/table-sticky.spec.js` | Three engines | Verified |
| At rest every cell's width, padding and alignment equal the same table without the opt-in | Same file | Three engines | Verified |
| Page scrolling sticks under a 48px application bar with the inset at 48px; an unconstrained region keeps the head in its own scrollport | Same file | Three engines | Verified |
| Two header rows stick as one group; horizontal scrolling keeps head and body columns aligned | Same file | Three engines | Verified |
| Walking back with Shift+Tab through 24 rows, no focused control is hidden by a one-line, a wrapped or a two-row head | Same file (`elementFromPoint` at the control) | Three engines | Verified |
| A sort control in the stuck head stays on top; frame heads keep the recessed level, card heads the card surface | Same file | Three engines | Verified |
| Forced colours keep the stuck head opaque (Canvas) | Fixture over this artifact | Chromium 149.0.7827.55 | Verified |
| Print: head static, `z-index` and isolation reset, region printed as a table box as tall as the table and aligned with the paragraph before it | Same file under print emulation | Three engines | Verified |
| Printed PDF of a 90-row table in an 18rem region: 5 A4 pages, 90 of 90 rows, the head the first line of every page | `page.pdf()` and `pdftotext`/`pdftoppm` over this artifact | Chromium 149.0.7827.55 | Verified |
| `--cirth-table-sticky-inset` is 0px on the root and on `.cirth`, exported by `check:tokens`, renamed by `check:prefix`, absent from classless builds | Same file; `npm run check:tokens`, `npm run check:prefix` | Three engines | Verified |

| Full behavior suite on this artifact | `playwright test --config=playwright.behavior.config.js --workers=6`: 3,673 passed, 27 skipped, 3 failed, the three engines' copy of the Recipes preview check in `tests/docs-recipes.spec.js`, stale because the stylesheet changed. After `scripts/capture-recipes.js` regenerated the previews, that file passed 78 of 78 (27 skipped) | Same | Verified |
| Announced sort and selection state in a screen reader | Not run: no assistive technology was driven in this change; native semantics were checked through the accessibility tree (roles, names, `aria-sort`) only | — | Reported (not established) |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| One sticky `thead` group | Native layout | Multiple header rows need one relative coordinate system |
| Local inherited inset | Shell ownership | Cirth cannot infer application chrome height |
| Reject frozen columns and cloned headers | Scope | Separate overlap, sizing and reading-order problems |
| Reject a separate print sheet | Existing contract | Since v0.17.0 the main stylesheet owns the print pass |

## Acceptance

- [ ] Apply the [shared matrix](table-presentation.md#acceptance); add
      `tests/table-sticky.spec.js` for page and constrained-element scroll,
      nonzero inset, caption, multiple heads, horizontal scroll, row spans,
      sort/selection/controls, cards and frames in all three engines.
- [ ] Inspect actual scrolled pixels: opaque fill, continuous separator,
      local stacking and focus on the first body row. Test Tab and
      `scrollIntoView` with wrapped/multiple-row headers at zoom.
- [ ] Verify the public token and prefix/export checks. Record engine and
      OS versions; do not infer floor-browser verification from Playwright's
      current engine versions.
- [ ] Print through the main build only, with a constrained scroller;
      verify complete rows and native repeated heads in generated output,
      not only computed `position: static`.
- [ ] Update `docs/src/pages/content/table.md`,
      `docs/src/pages/layout/overflow-auto.md`, token reference and
      `docs/src/pages/upgrading.md`, explaining both scroll contexts.

Acceptance status, 2026-11-13: covered by `tests/table-sticky.spec.js` in
three engines and a Chromium PDF; documented in Table, Overflow auto, the
token reference and Upgrading. Not run: Tab through wrapped heads at 400%
zoom on a real page, and floor-browser versions (only Playwright's current
engines were used).

## Migration

| Existing use | Action when implemented |
| --- | --- |
| `.sticky-header` consumer class | Review new sticky presentation or rename |
| Page shell above a scrolling element | Keep local inset zero; size the region below shell chrome |
| Ordinary table | No change outside the opt-in |

## Decisions recorded before source, 2026-11-13

Fixtures over the baseline artifact (`b75dec5cc`, `dist/cirth.min.css`
`445e6242…`) plus a candidate layer with the proposed 0.75 cell padding;
Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 (Playwright 1.61.1,
macOS 26.7.1). A one-row head of one line is 44.5px; a wrapped head at
420px 103px; two header rows 89px.

1. **Paint method: separated borders at zero spacing.** With
   `border-collapse: collapse` the head's lower rule disappears as soon as
   the scroller moves (scrollTop 7 and 200, element and page scroll) in
   all three engines: the rule is painted at the head's original place and
   leaves with the content. With `border-collapse: separate;
   border-spacing: 0` on `table.sticky-header` the rule stays under the
   stuck head in all three. Cirth draws only bottom rules (see
   [table presentation](table-presentation.md) decision 2), so the
   separated model draws the same rules and column widths; an inset
   `box-shadow` also travels but is removed in forced colours, so it was
   rejected. The contract's "with collapsed borders" is replaced by this.
2. **Focus clearance: margin plus raise, a documented narrower anatomy.**
   CSS cannot read the head's height. Body descendants get
   `scroll-margin-block-start` equal to the inset plus a head of one row
   whose labels take up to two lines (cell block padding twice, two meta
   lines, one rule: 64px default, 52px compact). Focused descendants of
   the body or footer are raised above the head (`position: relative;
   z-index: 2` inside the table's own stacking context, isolated), so a
   taller head can overlap a focused control but never hide it.
   Measured walking backwards with Shift+Tab through 24 rows:
   - Chromium and Firefox honour the margin in keyboard scrolling: one-line
     heads 0 hidden and 0 partly covered with the margin alone; wrapped and
     two-row heads are partly covered by the margin alone, and 0 hidden
     with margin plus raise.
   - WebKit ignores scroll margins in keyboard focus scrolling: it scrolls
     asynchronously and centres an element only when it is not wholly
     inside the scrollport, so an element under the head is not moved.
     With the raise, 0 hidden in element scrolling for all three heads.
   - Without either, every engine hid focused controls (6 to 15 per walk).
3. **Page and element scrolling are separate compositions.** Both stick
   in all three engines. In page scrolling, the 4 to 5 WebKit cases still
   reported hidden were under the application's fixed page bar, not the
   head; with the application's own `scroll-padding-block-start` on the
   root they fell to 0. Page chrome is the application's: the docs show
   the inset and the root scroll padding together.
4. **Print.** Main builds reset position, inset, stacking and isolation.
   An application block size on the region (inline, or unlayered) cannot
   be outranked by a layered rule without `!important`, which this
   project's lint refuses, so the region of a sticky table prints as
   `display: table` with `inline-size: 100%`: all three engines size a
   table box to its content whatever its maximum block size, and the box
   keeps its grid placement and flow margin. The table keeps its native
   `thead` group, repeated by the print pass. A first choice,
   `display: contents`, removed the region's box and with it the
   container's `grid-column: content`: the table fell into the next grid
   track, shifted right and cut off in the Chromium PDF (see ledger).
5. **Token.** `--cirth-table-sticky-inset: 0px` on the theme roots of the
   class builds only; the table reads it, so a region or table can rebind
   it locally.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Collapsed head rule stays continuous under a sticky `thead` | No rule pixel under the stuck head after scrolling, three engines, element and page scroll | Baseline + candidate, 2026-11-13 | Invalid (the behaviour the contract assumed does not exist) |
| Separated zero-spacing borders keep the rule continuous | Rule pixel at the head's bottom edge at scrollTop 0, 7 and 200, three engines | Same | Verified (prototype) |
| Margin plus raise leaves no focused control hidden by the head | 0 hidden in 9 element-scroll cases (3 heads × 3 engines) and in Chromium/Firefox page scroll | Same, padding 0.75 | Verified (prototype) |
| WebKit honours `scroll-margin` during keyboard focus scrolling | Margin alone left 8 to 10 hidden; `scrollIntoView()` does honour it (76px from the top with a 60px margin) | Same, WebKit 26.5 | Invalid |
| First WebKit focus walk | Measured before WebKit's asynchronous scroll; repeated with a 250ms wait | Same | Invalid (method) |
| Remaining WebKit page-scroll cases are the page bar's | `elementFromPoint` hits the fixed bar; 0 with the application's root scroll padding | Same | Verified |
| `display: contents` on the region prints every row in place | All 90 rows printed over 3 A4 pages, but the table left `.container`'s content track: shifted right and cut off on the page | Chromium 149.0.7827.55 `page.pdf()`, prototype build, 2026-11-13 | Invalid |
| `display: table` on the region prints every row in place, the head repeated | 90 of 90 rows over 5 A4 pages, the head the first line of every page (`pdftotext`); region as tall as the table and aligned with the paragraph before it under print emulation in all three engines | Same, plus Firefox 151.0 and WebKit 26.5 with `emulateMedia({ media: "print" })` | Verified (prototype) |

## Open questions

1. **Focus clearance with variable header height.** Closed 2026-11-13:
   decision 2, with its narrower anatomy.
2. **Collapsed-border paint.** Closed 2026-11-13: decision 1; collapsed
   borders cannot do it, separated zero-spacing borders do.
