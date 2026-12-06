# Opt-in framed data tables

| | |
| --- | --- |
| Issue | No issue yet; audit of 2026-11-09, N3/N7 and table presentation proposal |
| Status | Branch implementation in `392b87aca`; **removed before release 2026-11-14** (committed in `7dff80b0d`), superseded by the table card and a container-independent `.numeric`. Dated sections retain their historical implementation and verification state |
| Baseline | `aa3c8e988869be04d39fc0b4116fe295cc2b07db` on `docs/recipes-page` plus local actions/notice/responsive changes; package 0.17.0; `dist/cirth.min.css` SHA-256 `a2bcbbd18b1ddb42112022f7e2033dac4ddc80074a9d2b39a0791096b355d20b` |
| Breaking | Yes, narrowly: new `.table-frame` wrapper class and a scoped numeric-cell modifier; ordinary tables keep their existing presentation |

## Implemented direction, 2026-11-14

Removed before release, 2026-11-14, in the working tree over `b75dec5cc`
(uncommitted): `.table-frame` is in no build. The table card is the one
data-table container: its `header` and `footer` are the bands, a band with
two groups is a `.toolbar`, a nav list in a card band wraps, and the bands
take the cells' inline inset. `.numeric` applies to any explicitly marked
cell in the class builds. The recessed head and shadowless perimeter are a
labelled application-CSS example on the Table page. See [native defaults and API reduction](native-defaults-and-api-reduction.md); the
contract and evidence below are history.

The rules and acceptance below are the earlier candidate, kept as history;
where they differ, the reduction spec owns the current clause. Their
Verified/Reported/Invalid evidence keeps its original scope and artifact.

Current scope, 2026-11-13: The 2026-11-12 revision below owns the branch implementation; it supersedes
older statements that ordinary headings stay unchanged and that filter
layout is still pending. [Editorial tables and card composition](table-presentation.md)
changes default rhythm and table-card insets while retaining this frame
API; it and gh#146–150 are implemented in the working tree over
`b75dec5cc` (uncommitted). The frame's own "no rule under the last row"
rule is removed there because every table now has it. The overlap of the
8.5rem code-cell and 10rem row-head minima now resolves to 10rem through an
explicit rule at the code cell's weight (table presentation, decision 3).

Add an optional presentation for application data tables: a restrained
frame, a distinct column header band and optional surrounding table-level
controls. It is not a data-grid widget and does not supply filtering,
sorting, pagination or selection behaviour.

## Contract

In class-enabled default and scoped builds:

- `.table-frame` is a wrapper around a native table, normally inside a
  direct `.overflow-auto` child. An optional header/footer can hold title,
  explanation, GET filters, actions or pagination. Do not require a wrapper
  article solely to obtain a border. Record the canonical supported child
  structure before implementation.
- Select wrapper elements by meaning: div for a merely presentational
  frame; section/header/footer only when their content fulfils those roles.
  Native table elements carry data relationships. See the
  [markup review](../docs/semantic-markup-review.md); styling must not force
  a false article, landmark or section.
- Reuse existing surface, table-border and radius roles. The wrapper has a
  light perimeter, with no card shadow by default. Column headers have a
  subtle distinct surface and stronger hierarchy than data cells. A plain
  table outside the wrapper keeps its current default.
- Native caption, row headers and column scopes remain meaningful. Do not
  hide the caption or duplicate accessible names automatically. Show how a
  visible title and optional caption identify the table without needless
  repetition. Title/header, filter, table body and pagination have a common
  alignment and deliberate spacing using existing layout/type roles.
- `.numeric` on th/td within `.table-frame` aligns the cell content to the
  logical end, with existing tabular numerals. It has no effect on cells
  outside the frame or on non-cell elements. Do not infer numerical data
  from a column index or apply end alignment to every cell.
- Keep the existing readable body scale and editable controls at least
  16px. Density is unchanged by this revision; a later opt-in is specified in
  [compact tables](compact-tables.md). Interactive controls retain their targets.
- The table may scroll internally at narrow widths without widening the
  page. The documented scroll region is focusable and named when needed;
  its focus ring and those of cell controls must not be clipped by radius
  or overflow rules. Keyboard users can reach hidden columns.
- Preserve `.striped`, `table.controls`, code cells and public token
  overrides. Do not bypass [table code cells](table-code-cells.md). If its
  minimum width needs changing, update that contract before implementation.
- Nothing from this opt-in is emitted in classless builds. Scoped selectors
  stay in `.cirth`. Ordinary table semantics and CSS-only delivery remain.

### Structure and values, closed 2026-11-09

```html
<div class="table-frame">
  <div>…title, explanation, a GET form…</div>   <!-- optional bands -->
  <div class="overflow-auto" tabindex="0" role="region" aria-labelledby="t">
    <table aria-labelledby="t">…</table>
  </div>
  <div>…pagination…</div>                        <!-- optional bands -->
</div>
```

- The body is one `.overflow-auto` holding the table, or none: a frame of
  bands only is how a list says it is empty, matched nothing or failed to
  load, keeping its title and filters (the Patterns pages show it). A
  table that is a direct child of the frame is not supported: it would
  widen the page at 320px, miss the table-code-cells minimum and leave its
  corners outside the radius.
- Every other rendered child is a **band**: padding `--cirth-space-3`
  block and `--cirth-spacing` inline, at the weight of
  `.table-frame > :where(…)`, (0,1,0), so a band that is itself a `.row`,
  `.actions`, `.group` or a form keeps its own layout. Inside a band
  `--cirth-nav-element-spacing-vertical` is `--cirth-space-1`, so a pager
  sits on the band's padding (a band of at most 64px) while its links keep
  their 40px band. Bands are div by default; form and nav are fine when the
  band is one. Header and footer outside sectioning content map to page
  landmarks, so they are not the documented bands.
- A rendered child after another rendered child draws a
  `--cirth-table-border-color` rule on its block-start edge. Elements that
  are never rendered (`script`, `template`, `style`, a hidden input,
  `[hidden]`, a closed `dialog`, a `[popover]`) are stepped over.
- The frame: a `--cirth-border-width` edge in `--cirth-card-border-color`,
  `--cirth-card-border-radius`, the raised level as its fill
  (`--cirth-surface-raised`, with `--cirth-surface` rebound to it, as a card
  does), no shadow and no clipping of its own, so no focus ring inside it
  is cut. It is a block of the flow, like `.notice`. The fill was added on
  2026-11-10: without it the recessed header band vanished on a recessed
  surface (the documentation's stage) and was faint in dark; on the raised
  level the band reads on every surface the frame sits on.
- The column header band paints `--cirth-surface-recessed` and rebinds
  `--cirth-surface` to it; text weights stay the theme's slots. The
  scroller is `.overflow-auto`, which clips its own content as any scroller
  does; it is not rounded, so its focus ring is drawn square over the
  frame's rounded corner, whole but not following the radius. A body
  row's rule is kept except on the last row.
- The corners: when the scroller is the first rendered child and the
  table starts with its `thead` or `tbody` (no caption), the first row's
  outer cells take the inner radius
  (`--cirth-card-border-radius` less the border width); the same for the
  last row when the scroller is the last child. The scroller itself is
  never rounded or clipped further, so cell controls and the region's
  ring are whole.
- A caption inside the frame keeps the caption role, padded to align with
  the cells.
- `.numeric` on a th/td in the frame: `text-align: end` and
  `white-space: nowrap`, tabular numerals as every cell already has.
  Selector `.table-frame :is(th, td).numeric`, (0,2,1).
- The navbar selector excludes a nav inside a frame's header at zero
  weight.
- Names: one visible name per table. Either a band's heading named by
  `aria-labelledby` on both the table and its region, or a caption with
  the region `aria-labelledby` the caption; not both a heading and a
  caption with the same text.

Sorting/filtering/pagination must use real links/forms or application code.
No default row click, fake sort arrows, inert select-all checkbox, ARIA grid,
JS runtime or new icon dependency is part of this contract.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Current tables have separators and a muted metadata header, without a framing opt-in | Source declarations in `src/content/_table.scss` | Source inspection, 2026-11-09, baseline plus local changes | Verified |
| The code-cell minimum is currently 8.5rem inside a direct scroll-wrapper table | Explicit selector and value in the table source | Same source inspection; [existing contract](table-code-cells.md) | Verified |
| Two Colors tables scroll in a 704px desktop reading column | Scroll widths 807px and 733px in the audit | Audit N7; Chromium 149.0.7827.55 over the docs CSS, not rerun for this draft | Reported |
| A framed pattern and explicit numerical alignment will improve scanning | Cirth design proposal for framed tables | Design proposal, not a user study or implemented component | Reported |
| New structure preserves radius, focus, native semantics and current variants | No candidate artifact yet | Acceptance work below | Reported |
| Rounded cell corners follow the frame without clipping | The first header cell's `border-start-start-radius` paints a rounded fill under `border-collapse: collapse`; the region's focus ring is whole | Prototype, default dark, Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5, 4× captures | Verified (prototype) |
| The band surface (`--cirth-card-sectioning-background-color`) marks the header | 1.02–1.07:1 against the body; lighter than the body in light | Prototype, 4 presets × 2 schemes | Invalid |
| The recessed surface marks the header | 1.12–1.13:1 in light, 1.04–1.07:1 in dark; an ink tint (5%) only reached 1.06–1.08 in dark | Same | Verified (prototype; the dark step is small, the meta header text and the rule carry the rest) |
| Bands at (0,2,0) leave inner layouts alone | They beat `.actions:not(td, th) > * { margin: 0 }`; an `.actions` band got an 8px margin on its second item | CSS review of the prototype selectors | Invalid |
| The pager band is compact | 82px with the nav's 16px item padding; at the navbar's 8px it is at most 64px | UX review; prototype | Verified (prototype) |

Implementation results, 2026-11-10, over `dist/cirth.min.css` SHA-256 `69b249afce3addb16b1e7c15e0fb9282dab28339fb7df32bacb17bb74726c975`; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| A plain table is untouched | Header fill, numeric alignment, last rule, radius as before | `tests/table-frame.spec.js` | Verified |
| Frame, bands, separators (an unrendered first child stepped over), a line of actions as a band, recessed header, last row, `.numeric`, striped, code-cell minimum, corner radii, pager band ≤ 64px, navbar exclusion | Same file | `tests/table-frame.spec.js` | Verified |
| At 320px the table scrolls in its region and the page does not widen; the region keeps keyboard focus | Same file; final fixture with WCAG 1.4.12 text spacing, LTR and RTL, three engines: 0px overflow | `tests/table-frame.spec.js`; fixture (temporary) | Verified |
| The region's ring and a cell control's ring are whole | Inspected 2× captures, three engines; the region's ring is square over the frame's rounded edge (the scroller is deliberately not rounded) | Final fixture captures (temporary) | Verified |
| No table scrolls at 1440px on Colors, Tokens, Foundations, Table, Patterns, Badge | Scroll width against client width in the 704px column | Built site, Chromium | Verified |

Final review fixes, 2026-11-10, over `dist/cirth.min.css` SHA-256 `3f68716d7b2a86a5603256338ddfaf946ce70943fe3c5a55abace0631f1b1bae`; each test failed on the
previous artifact and passes now, in Chromium 149.0.7827.55, Firefox 151.0
and WebKit 26.5:

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| A `colgroup` before the first row group no longer moves the corner; a caption is the top edge; corners follow RTL | `tests/table-frame.spec.js` "the first row group rounds its corners…" | Three engines | Verified |
| A pager band wraps inside its band at 320px under WCAG 1.4.12 text spacing, LTR and RTL | "a pager band wraps at 320px…" | Three engines | Verified |
| The frame paints the raised level, so the recessed header is distinct on a recessed stage | "the frame paints the raised level…" | Three engines | Verified |
| Scoped inside `.cirth` only; `table.controls` keeps its 4px cell padding inside the frame | "scoped inside .cirth only…" | Three engines | Verified |
| The region's ring is "whole and following the radius" | It is whole but square over the rounded corner: the scroller is deliberately not rounded | 2× captures, three engines | Invalid |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Wrapper opt-in rather than a global table redesign | Framework neutrality | Editorial and simple tables should remain lightweight |
| `.table-frame` rather than a data-grid API | CSS-only contract | Names presentation without implying application behaviour |
| Numeric modifier scoped to framed table cells | Content semantics | CSS cannot reliably identify numerical data; avoid a global utility collision |
| Rejected: every table inside an article | Semantics and composition | A decorative frame does not make content an independent article |
| Rejected: shrink text or force nowrap everywhere | Accessibility and reflow | Fixing one example must not make general content unreadable |
| Recessed header band | Rendered comparison | The card band was lighter than the body in light, the reverse of a header |
| Raised fill for the frame, 2026-11-10 | Final UX review | The recessed band was invisible on the documentation's recessed stage; a frame on the raised level keeps the band visible anywhere |
| Rejected: rounding the scroller to make its ring follow the corner | Focus | The rounded clip would cut the rings of controls in the corner cells; a square whole ring was preferred |
| Corner radius on cells, not clipping | Focus | Clipping the frame or the scroller would cut rings at the corners |
| Div bands | Accessibility review | Header and footer in a div map to banner and contentinfo outside main |
| Rejected: `.row-actions` | CSS review | A public class no contract described; action cells keep the default alignment |

## Acceptance

- [x] Native comparison fixes supported structure, hierarchy, role mapping
      and spacing in this draft before source changes.
- [x] Plain/framed/striped/controls tables, caption, optional toolbar/footer,
      badges, long identifiers and numeric columns are demonstrated.
- [x] 1440/390/320px, both schemes, all presets, RTL, text spacing and
      zoom/reflow checks preserve content and keyboard access to scrollers.
- [x] Focus rings are actually inspected, including scroll-region focus;
      no assertion based only on a computed outline property.
- [x] Default/scoped/classless boundaries and ordinary tables are tested;
      module exclusion and token inventory remain correct.
- [x] Table reference, a complete server-rendered pattern, and Next release
      migration document styling versus application behaviour.

## Migration

| Existing use | Action |
| --- | --- |
| Plain table | No change required |
| Table using a private card wrapper for decoration | May opt into the frame using its documented child structure |
| Existing `.table-frame`, or `.numeric` on framed cells | Review the new presentation and rename or override conflicting classes |
| A code-cell width override | Verify it against the existing table-code contract; do not discard it silently |

## Open questions

1. Closed: structure above.
2. Closed: yes, by rounding the corner cells.
3. Closed: no token.

## Decisions after the independent audit, 2026-11-11

Recorded before any code, from the independent audit
(A6, A12) and the Cirth refinement plan.
Nothing below is implemented yet.

**A6, the filter's select fills its band.** Measured by the audit on
`dist/cirth.min.css` `3f68716d…`: the `select` takes 85% of the band at
1440px in the fixture and 79% in the documentation, because `.group` fills
its row by contract. Decision: a `.group` inside a band of a frame takes
its content's width, up to the band (proposed selector
`.table-frame > :not(.overflow-auto) .group`, `inline-size: fit-content`
and `max-inline-size: 100%`, at a weight a consumer's own `.group` rule
still beats). Before the code, this section grows a contract and a
rendered comparison at 1440 and 390px (the filter's width, the button
beside it, a long option, RTL); the demos and `tests/table-frame.spec.js`
follow. Rejected for now: an authored width in the demo only, which would
leave every consumer's band with the same 85% select. Status: decided,
not specified, scheduled for phase 2 of the plan (T5).

**A12, the region's ring is square over the rounded corner.** Accepted and
kept as the contract says ("whole but not following the radius"): rounding
or clipping the scroller would cut the rings of controls in the corner
cells, which costs more than a square corner of a ring that is whole. The
`Invalid` ledger row above stays as the record of the earlier wording.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The filter's select fills 79–85% of its band | Audit measurements | `docs/audits/2026-11-10/evidence/measures.json`, key `frame` | Reported (not re-measured for this note) |
| The region's ring is whole and square on the rounded corner | Audit capture, three engines | `docs/audits/2026-11-10/evidence/frame-focus-corner-chromium-1440@3x.png` | Reported |

## Revision 2026-11-12: tables as one system

Status: **contract written before the code, implemented locally on
2026-11-12; not landed.** The row-head width and the scoping of the band
rules to the documented anatomy were added after the review of the same
day.
Source: R2 of the audit of 2026-11-12
and the task brief `docs/prompts/contrast-and-visual-completion.md`, which
authorises changing ordinary tables as well as the frame. This revision
**reopens "a plain table outside the wrapper keeps its current default"**
and implements A6 above.

The bench (`docs/audits/2026-11-12-visual-completion/scripts/bench.cjs`,
distributed CSS plus a candidate layer, 1440 and 390px, both schemes)
compared three directions: before; the native hierarchy alone; the native
hierarchy with a toolbar and a pager band. At 1440px the framed demo's
title band was 81px and its filter band 106px above about 160px of
header and rows; with the toolbar the two become one band of 68px, and
the pager band says where the reader is.

### Contract, ordinary tables (every build)

- Column heads and footers (`thead`, `tfoot` cells) keep the meta size and
  the muted ink, and take the semibold weight
  (`--cirth-font-weight-semibold`, was the meta role's 500; see the
  [typographic roles revision](typographic-roles.md#revision-2026-11-12-table-heads-at-the-semibold-weight)). The heads' bottom
  rule is the container edge (`--cirth-card-border-color`), one step
  stronger than the row rules, so the head reads as one band.
- A row head (`th` in `tbody`) is set in the strong ink
  (`--cirth-ink-strong`) at the medium weight: the identifier of the row
  reads before its values. A link in it keeps its own colour.
- In a table that is the direct child of `.overflow-auto` (class builds),
  a row head is at least 10rem wide, about fifteen characters of the body
  face with the cell's padding, as a code cell keeps its twelve of the
  code face ([table code cells](table-code-cells.md)): a hyphenated
  identifier is not broken on a phone, the table scrolls instead. 8.5rem,
  the code cell's value, still broke "checkout-api" at the medium weight.
- Row rules, padding, tabular numerals, captions, `.striped`,
  `table.controls`, code cells and `.numeric` are unchanged.

### Contract, the frame's bands (class builds)

- A band whose children include a `search`, a `form`, a `nav` or an
  `.actions` line is a **toolbar**: its children share one line, wrapping
  when they do not fit; the other children come first and grow from
  14rem, the controls keep their own width and sit at the end. A band that
  is itself a `.row`, `.actions`, `.group`, `form`, `search` or `nav` keeps
  its own layout, as before. Selectors stay at (0,1,0) or lower beyond
  `.table-frame`, so a consumer's own rule wins.
- Inside a band, a form lays its labels and controls on one line that
  wraps; a label sits beside its control with no margin. This reaches only
  the documented anatomy (the band or its `search` is the form, or holds
  it as a child; headings that are a band's child or its `hgroup`'s), so a
  dialog or a popover inside a band keeps its own layout. A band that is
  itself `[role="search"]` keeps its layout too. A `.group` (or
  `[role="search"]`) takes its content's width, up to the band (A6): a
  short select no longer fills the band.
- A heading in a band is set at `--cirth-font-size-lg`; in an `hgroup` its
  subtitle, and the paragraph right before a band's `nav` (the pager's
  position), at `--cirth-font-size-sm` in the muted ink. Any other
  paragraph in a band, such as an empty state's message, keeps the body
  size and ink. The documented title band is
  `div > hgroup + search`, the pager band `div > p + nav`, where the
  paragraph states the page or the range the server knows ("Page 1 of 2",
  "1–3 of 6"); nothing is counted that the example does not have.
- Targets: controls keep their sizes (the 44px control floor, the pager's
  40px band); focus rings are not clipped (no overflow on bands).

It does **not** promise:

- a data grid: no sort, filter or pagination behaviour; the server does
  that through the GET form and the links;
- a band layout for markup other than the documented ones;
- a different density: the body size and row height stay at this revision's Cirth values; see [compact tables](compact-tables.md) for the later proposal.

### Migration

Ordinary tables look different: heads semibold, row heads in the strong
ink at medium weight, a stronger rule under the heads. To restore the
previous look:
`:is(thead, tfoot) :is(th, td) { font-weight: var(--cirth-font-weight); }
thead :is(th, td) { border-bottom-color: var(--cirth-table-border-color); }
tbody th { color: inherit; font-weight: var(--cirth-font-weight); }`.
`.table-frame` is unreleased, so its band layout needs no migration.

### Evidence ledger, 2026-11-12

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Before: title 81px, filter 106px, header and three rows 160px, pager 59px | Bench at 1440px, Chromium, distributed CSS only; 105/106/208/59px at 390px | `dist/cirth.css` from `8d1f9b35…`, Chromium 149.0.7827.55, 2026-11-12 | Verified (matches the audit's numbers) |
| The toolbar puts title and filter in one 68px band; the select keeps its own width | Bench with the candidate layer: 68 / 160 / 59px at 1440; 120 / 208 / 88px at 390 (the toolbar wraps) | Same, candidate layer | Verified (prototype); re-measured on the built artifact in `tests/table-frame.spec.js` |
| The 2026-11-12 contract, as built | `tests/table-frame.spec.js`: plain table heads 600 over the container edge, row heads 500 in the strong ink; toolbar at 1280 LTR and RTL, 390 and 320 (one line at 1280, group = select + button, label beside its control, targets kept, nothing outside the frame, page not widened); a dialog in a band keeps its layout; a scrolling row head ≥ 10rem keeps "checkout-api" on one line. `tests/native-element-defaults.spec.js` holds heads and foots at 600 in the default, scoped, classless and classless scoped builds. All in the full behavior suite on this artifact: 3,477 passed, 28 skipped (prefers-contrast not exposed, engine-specific), 0 failed, 0 flaky; RED on `67d013e4…` (5 in Chromium) and, for the review additions, on `88c2a18a…` | `dist/cirth.min.css` `445e6242…`, Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5, 2026-11-12 | Verified |
| Built bands | 68 / 160 / 59px at 1440 (title and filter band, header and three rows, pager); 120 / 208 / 88px at 390 | Bench script on `88c2a18a…`; unchanged by the later fixes, which touch row heads and nested overlays | Verified |
| 8.5rem keeps a hyphenated row head whole | "checkout-api" at the medium weight still wrapped with the cell's padding | Chromium 149.0.7827.55, 2026-11-12 | Invalid (kept: why the minimum is 10rem) |
