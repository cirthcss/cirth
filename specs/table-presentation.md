# Editorial tables and card composition

| | |
| --- | --- |
| Issue | Maintainer table redesign, 2026-11-13; coordinates gh#146–150 |
| Status | Decisions recorded 2026-11-13 before source; branch implementation in the working tree of `docs/recipes-page` over `b75dec5cc`, committed in `7dff80b0d`, unreleased; revised 2026-11-14 by the API reduction (also in `7dff80b0d`) |
| Baseline | `b75dec5cc80052c0e62ccc06380032ea6e25f505` on `docs/recipes-page`, package `@cirthcss/cirth` 0.17.0; source inspection only |
| Breaking | Yes: default cell padding and terminal separators change; table-only cards lose their outer padding |
| Supersedes on implementation | Padding and terminal rules in [framed tables](framed-data-tables.md); table-body insets in [card composition](component-rhythm-and-card-composition.md) and [neutral cards](neutral-card-container.md) |

## Implemented direction, 2026-11-14

Implemented 2026-11-14 in the working tree over `b75dec5cc`, uncommitted:
the editorial base and zero-inset table-card body stay; the terminal rule
also steps over rows and row groups with `hidden`; the card's header,
footer and caption take the cells' inline inset (compact included);
`.table-frame` and `.controls` are removed, the second replaced by native
control cells; sticky headings are an application recipe. The "Existing
framed tables and modifiers" section and the frame decisions below are
history. Current clauses and evidence: [native defaults and API reduction](native-defaults-and-api-reduction.md).

The rules and acceptance below are the earlier candidate, kept as history;
where they differ, the reduction spec owns the current clause. Their
Verified/Reported/Invalid evidence keeps its original scope and artifact.

Make the native table a readable editorial object: open sides, horizontal
separators, stronger headings and more breathing room. A card dedicated to a
table supplies the perimeter once; its table body reaches the inner edges.
The existing `.table-frame` remains a supported opt-in. The five related
proposals add presentation without adding a data-grid runtime.

## Contract

### Base table, every selector build

- `table` remains full width with native table layout and collapsed borders.
  No perimeter, vertical rules, shadow, radius or header fill is added.
- Cell block padding becomes `calc(var(--cirth-spacing) * 0.75)`, from
  `0.5`; inline padding stays `var(--cirth-spacing)`. At the default 16px
  spacing this is 12px/16px. A one-line body row with the default 24px line
  box has about 49px height including its 1px separator, instead of 41px.
  This is an expected calculation to verify, not a rendered measurement.
  Metro follows its 20px spacing input: 15px/20px.
- Body text, tabular numbers, meta-size semibold column heads and footers,
  medium-weight strong-ink row heads and the stronger head rule remain as
  in [typographic roles](typographic-roles.md).
- Only internal horizontal rules are drawn: the head/body boundary, body
  row boundaries and the body/footer boundary. The final rendered row has
  no bottom rule, including a table without a footer or head. Adjacent
  `tbody` groups retain one separating rule. Never suppress a boundary
  just because it is the final row of an intermediate group.
- `caption` remains visible, aligned to the start and outside data rows.
  Empty tables retain native semantics; author an empty-state message
  outside the table instead of an inert fake record.
- `.striped` remains optional in class builds. Resting cells remain
  transparent otherwise; hover does not imply selection or clickability.

### A table as a card body

An eligible table card has one body: either a direct `table`, or a direct
`.overflow-auto` whose only rendered child is a table. Optional direct
`header` and `footer` bands are allowed; other rendered siblings disqualify
the automatic table-only treatment. Ignore the same unrendered elements as
Cirth's existing flow rules, including `[hidden]`, scripts and templates.
Descendant tables inside prose, a nested card, dialog or popover do not
trigger the outer card. A table alone in a header/footer is not the body.

- In every build `article` qualifies by this anatomy. In class builds,
  `.card` qualifies identically, retaining the zero-weight class branch
  of the [neutral card](neutral-card-container.md) selector contract.
  Classless builds recognize the direct-table anatomy only; `.card` and
  `.overflow-auto` remain class-build features.
- The qualifying card has zero outer padding. The scroller and table have
  no margin or inset. Row rules span the full width between the card's
  inner borders, within 1px. Text remains inset by cell padding.
- Header/footer bands keep their own existing insets, surfaces and type
  roles. Cancel the negative margins and body-facing flow gaps that assumed
  a padded card, without zeroing inherited block-spacing tokens: nested
  controls, cards and overlays retain their geometry.
- Card perimeter, surface, shadow and radius retain their existing roles.
  The base header stays unfilled even in a card. `.table-frame` alone owns
  its recessed header treatment.
- No double rule at the head/body, band/body or body/footer boundary. One
  card edge or band rule closes the composition. Caption and `colgroup`
  must not move corner painting to the wrong cells.
- Do not use `overflow: hidden` or `clip` on the card to obtain rounded
  corners. Paint outer cell corners where needed; keep the scroller's
  focus ring and interactive corner-cell focus visible.
- Mixed prose/table cards retain their normal padding. To obtain the table
  card treatment, place introductory text in the direct header and closing
  content in the direct footer, or use a separate table card.

### Existing framed tables and modifiers

- `.table-frame` remains a padded-band, zero-inset table-body wrapper.
  Preserve its recessed header, raised surface, no-shadow perimeter,
  `.numeric` alignment and empty-state bands. Do not require migration
  to `.card` and do not nest a frame inside a card for decoration.
- Base padding changes apply inside frames too. `.controls` retains its
  quarter-spacing control-cell padding and control states. Code-cell
  8.5rem and scrolling row-head 10rem minima remain, taking the greater
  applicable minimum on cells matching both rules.
- Compact density, sorting, selection and sticky headers are separately
  opt-in. Their exact precedence is recorded in the linked specs below.
  They do not turn a table into a grid or a row into a click target.

### Canonical card example

```html
<section class="card">
  <header><h2 id="records-title">Records</h2></header>
  <div class="overflow-auto" tabindex="0" role="region"
       aria-labelledby="records-title">
    <table aria-labelledby="records-title">
      <thead><tr><th scope="col">Name</th><th scope="col">Status</th></tr></thead>
      <tbody>
        <tr><th scope="row">First record</th><td>Ready</td></tr>
        <tr><th scope="row">Second record</th><td>Pending</td></tr>
      </tbody>
    </table>
  </div>
  <footer><p>2 records</p></footer>
</section>
```

This example needs only Cirth CSS and native HTML. The heading names the
table and scroll region without duplicating a caption. Use `article` only
for self-contained content. A classless example uses that semantic element
with a direct table; wide classless tables need author-provided overflow
handling, as before.

## Dependencies and implementation order

| Order | Spec | Responsibility |
| --- | --- | --- |
| 1 | This spec | Default rhythm, internal rules, card body and retained frame |
| 2 | [Action bar](action-bar.md), gh#146 | General start/end groups, reused by filter and bulk actions |
| 3 | [Compact tables](compact-tables.md), gh#150 | Local cell density with unchanged interactive floors |
| 4 | [Sortable heads](sortable-table-headers.md), gh#147 | Native control and `aria-sort` presentation |
| 5 | [Selected rows](selected-table-rows.md), gh#148 | Checkbox-owned selection; reuse action bar |
| 6 | [Sticky heads](sticky-table-headers.md), gh#149 | Scroll geometry, opaque head and print reset |

The additive issue requirement to preserve default tables applies outside
each opt-in relative to the new base after step 1. It does not veto the
maintainer's explicit default redesign. None of these drafts changes the
current implementation until its own source work and acceptance pass.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Cells currently use half-spacing block padding and a bottom rule | Source declarations inspected | `src/content/_table.scss` at `b75dec5cc`, package 0.17.0; `sed -n '1,150p' src/content/_table.scss`, 2026-11-13 | Verified |
| Cards currently pad the body and use negative margins on bands | Source declarations inspected; table-only exception absent | `src/components/_card.scss` at the same commit; `cat src/components/_card.scss`, 2026-11-13 | Verified |
| Frames already have a zero-inset scroller, raised fill and corner painting on cells | Source declarations inspected | `src/content/_table.scss` at the same commit; source only, 2026-11-13 | Verified |
| More vertical cell space and a zero-inset card body satisfy the intended design | Maintainer direction, 2026-11-13 | Proposed geometry above; no candidate CSS or browser render | Reported |
| Source selectors for code-cell and row-head minima have different specificity | Code-cell `(0,1,2)` is stronger than row-head `(0,1,1)`; the latter appearing later does not establish a 10rem minimum for the overlap | `src/content/_table.scss` at `b75dec5cc`, selector inspection 2026-11-13; browser result not measured | Verified (source only) |
| All six proposals compose across engines and presets | Not implemented or rendered | Pending acceptance matrix below | Reported |

### Implementation results, 2026-11-13

Over the working tree over `b75dec5cc` (uncommitted), package `@cirthcss/cirth` 0.17.0, `dist/cirth.min.css` SHA-256 `173a37b8661b90513451a7e46a4178365dbddb3da27dacccc796a11ffeb6270c` (`dist/cirth.css` `f31352a9…`), built in an isolated copy; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 (Playwright 1.61.1, macOS 26.7.1).

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Cells 12px/16px, one-line body row 49px, head 43.5–45px; Metro 15px/20px | `tests/table-presentation.spec.js` | Three engines | Verified |
| Rules between rows only: plain, footer (two rows), two bodies, headless, head-only, caption with colgroup | Same file, row-by-row bottom rules | Three engines | Verified |
| No perimeter, vertical rule, head fill or radius on the base | Same file | Three engines | Verified |
| Rhythm and terminal rule in default, scoped (inside `.cirth` only), classless and classless-scoped builds; `article` qualifies as a table card everywhere, `.card` in class builds; classless builds emit no table or toolbar class | Same file, one test per build | Three engines | Verified |
| Table card, LTR and RTL: zero padding and band margins, bands keep 16px/24px and their surface, body flush with the bands, cells within 1px of both inner edges, text 16px in, one closing rule (the footer's) | Same file | Three engines | Verified |
| Corner cells take the inner radius after a colgroup, not under a caption or a header band; the card does not clip | Same file | Three engines | Verified |
| Only the documented anatomy qualifies: mixed prose, two tables, a scroller with other content, a table in a header, a nested or wrapped table keep 24px; hidden and unrendered siblings do not disqualify | Same file | Three engines | Verified |
| The scroller's ring is painted on both inline edges over the card's edge; at 320px under WCAG 1.4.12 spacing, LTR and RTL, the table scrolls and the page does not widen | Same file, ring pixels sampled from captures | Three engines | Verified |
| A row head holding code keeps 160px; a code cell 136px | Same file | Three engines | Verified |
| Rules and padding keep in forced colours; `.no-cirth` tables are excluded | Same file | Three engines | Verified |
| The new tests detect the old contract | 44 of 63 new tests fail on the baseline `445e6242…` (Chromium); the 19 that pass assert absences in classless builds or behaviour the baseline already had | `tests/table-*.spec.js`, `tests/toolbar.spec.js` against the baseline `dist/` | Verified |
| `npm run lint && npm run build && npm run check:dist`; `check:tokens`, `check:prefix`, `check:package`, `check:consumer`, `check:tooling`, `docs:build` | All exit 0; `check:size` passes after raising the four main budgets (`cirth.min.css` 19,899 → 21,425 B gzip, +1,526 B; classless 15,637 → 15,995 B, +358 B; same `check-css-size` measure on both) | Isolated copy, 2026-11-13 | Verified |

| No new WCAG 2.0–2.2 A/AA violation on the documentation | `npm run check:a11y`: 142 pages × 4 themes × 3 modes plus open states, specimens and surface matrices | Docs built from this tree, Chromium 149.0.7827.55 | Verified |
| Only the intended card in the current documentation becomes a table card | Every built page scanned for `article`/`.card` holding a direct table or scroller at 0px padding: the Card page's table demo only (the archived v0.15/v0.16 pages load their own frozen CSS and were already at 0px) | 527 built pages, Chromium | Verified |
| Visual differential, not a baseline update | The visual suite run twice with throwaway snapshots in scratch copies of `b75dec5cc` and of this tree, Chromium light/dark × desktop/mobile: 496 captures, 134 identical, 362 changed (79 capture names). 336 are pages grown taller by table rows; the rest are a token table in the documentation chrome and the home and Delivery pages' CSS size figures (19.4 → 20.9 KB gzip). Firefox and WebKit differentials not run. No baseline updated or pushed; `tests/visual-baselines.json` unchanged | Scratch copies, 2026-11-13 | Verified (Chromium only) |
| Full behavior suite on this artifact | `playwright test --config=playwright.behavior.config.js --workers=6`: 3,673 passed, 27 skipped, 3 failed, the three engines' copy of the Recipes preview check in `tests/docs-recipes.spec.js`, stale because the stylesheet changed. After `scripts/capture-recipes.js` regenerated the previews, that file passed 78 of 78 (27 skipped) | Same | Verified |
| Announced sort and selection state in a screen reader | Not run: no assistive technology was driven in this change; native semantics were checked through the accessibility tree (roles, names, `aria-sort`) only | — | Reported (not established) |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| 0.75-spacing base block padding | Design | A modest increase with readable text and no fixed row height |
| Automatic treatment for a table-only card | Maintainer direction | Native anatomy identifies the body without a new flush class |
| Retain padding on mixed-content cards | Composition | An incidental descendant table must not collapse prose insets |
| Retain `.table-frame` | Existing contract | Preserve its dedicated frame and numerical-cell API |
| Reject a perimeter on every table | Editorial direction | Content tables need internal structure without a surrounding box |
| Reject clipping for corner shape | Focus contract | A decorative corner must not remove control focus |

## Acceptance

All new table specs inherit this matrix. Unchecked items are future gates,
not test results from this documentation change.

- [ ] Extend `tests/table-frame.spec.js`, `tests/flow-spacing.spec.js` and
      `tests/card-class.spec.js`: base rhythm, terminal rules, multiple
      bodies, code within a row head (greater minimum on overlap),
      headless/footer-only tables, captions, `colgroup`, hidden
      siblings, direct/scrolled cards, bands and mixed/nested content.
- [ ] Measure table rules at both inner card edges and preserve focus on
      the first/last control cells and scroll region; visually inspect
      corner captures rather than checking outline declarations alone.
- [ ] Test default, scoped, classless and classless-scoped builds; only
      native rules apply classlessly, scoped rules remain inside `.cirth`.
      Preserve `.no-cirth` exclusion and configurable token prefixes.
- [ ] Render Default, Plain, Material and Metro, light/dark, forced colors,
      increased contrast and reduced motion; LTR/RTL; 1440/390/320px and
      narrow containers on desktop. Include empty, single-row, multiline,
      long unbroken data, code, numbers and text-spacing overrides.
- [ ] Verify 200% text resizing and 400% zoom/reflow; only the named region
      scrolls horizontally. Controls keep native keyboard behavior and
      their existing targets; selection and sort controls meet their
      additional 44px target contracts.
- [ ] Cover `.striped`, `.controls`, frame/card, and all five new opt-ins
      individually and together, including overlays nested in bands.
- [ ] Check print with the main stylesheet only: readable ink, static
      headings, no scroll clipping, native repeatable table heads and
      meaningful selection indicators with backgrounds disabled.
- [ ] Run `npm run lint && npm run build && npm run check:dist`, followed
      by size, token, package/consumer, docs, relevant behavior and a11y
      checks. Use an isolated copy when another session builds this tree.
- [ ] Inspect before/after screenshots. Visual suite and baseline changes
      follow the repository policy; publication is a separately requested
      task, and no baseline is updated by this spec cleanup.
- [ ] Update `docs/src/pages/content/table.md`,
      `docs/src/pages/components/card.md`, `docs/src/pages/patterns/data-table.md`,
      relevant demos and `docs/src/pages/upgrading.md`; show native Cirth
      examples with no external design or behavior dependency.
- [ ] Record the source commit and package when implementation starts. Add
      compiled CSS SHA-256, browser versions and actual outcomes before
      marking a branch implementation complete. Do not infer browser support
      from source reads.

Acceptance status, 2026-11-13 (implementation ledger above): covered are
the base rhythm and terminal rules with multiple bodies, headless,
head-only, caption and `colgroup`; a row head with code; direct and scrolled
cards, bands, hidden siblings and mixed or nested content; the four builds,
`.no-cirth` and the prefix check; Metro's spacing, forced colours, RTL,
320px with text spacing; the scroller's ring sampled from pixels; print of
a sticky table; lint, build, dist, size, tokens, package, consumer, docs,
the full behavior suite and `check:a11y`; documentation pages and demos.
Still open: an empty and a single-row table in every preset, a focused
control in a card's corner cell captured, 400% zoom on a real page, a
screen-reader run, and visual baselines (none updated; see the visual
differential in the change report).

## Migration

| Existing dependency | Action when implemented |
| --- | --- |
| Half-spacing base cell padding | Override cell `padding-block: calc(var(--cirth-spacing) * 0.5)` outside `@layer cirth`, or opt into compact only if its full contract is wanted |
| Bottom rule on the final body row | Restore that rule explicitly in author CSS |
| Table-only card with padded body | Put the table in a neutral body wrapper to retain the ordinary card anatomy, or restore padding and band margins together |
| Mixed prose/table card | Normal card padding remains |
| `.table-frame`, `.controls`, code-cell minima | Keep markup; review increased base padding and final rule |

## Decisions recorded before source, 2026-11-13

Rendered with isolated fixtures over `dist/cirth.css` built from
`b75dec5cc` (package 0.17.0, `dist/cirth.min.css` SHA-256
`445e6242fa3e06210c947d067e527e5f9bdd7a916fdc36cb26ab7d0868364a1d`) plus a
candidate layer, then over a prototype build of the same tree in an
isolated copy. Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5
(Playwright 1.61.1, macOS 26.7.1). Fixture scripts and captures were
temporary (`$SCRATCH/fx/`); the numbers are reproduced by the tests named
in the implementation ledger below.

1. **Geometry: 0.75 kept.** One-line body rows measure 49px (41px before),
   column heads 44px (36px; 43.5px in WebKit), in all three engines; Metro
   55px (45px). A 1440px capture of plain, card, frame and
   sortable/selectable tables reads as intended; no ratio change.
2. **Rules.** Every row draws its bottom rule; the final rendered row
   (`tfoot` last row, else the last `tbody`'s, else a lone head's) has
   none. The footer's former top rule is now the last body row's bottom
   rule, same width and role, so the body/footer boundary is unchanged in
   appearance and also holds when borders are separated (sticky heads).
3. **Overlap of minima.** On the baseline artifact a row head whose column
   holds code in every row is 136px at 320px: the code-cell rule (0,1,2)
   outweighs the row-head rule (0,1,1). An explicit rule at (0,1,2), after
   the code-cell rule, gives 160px (10rem). Existing weights stay.
4. **Card qualification.** `:has()` cannot nest, so "a scroller holding
   only a table" is expressed as an exclusion
   (`:not(:has(> .overflow-auto > :not(table, …)))`) beside the sibling
   and double-body exclusions, all inside `:where()` so `.card` and
   `article` keep the card selector's weight. Classless builds list only
   `table`.
5. **Caption in a table card** is inset like the frame's
   (`--cirth-space-3` above, `--cirth-spacing` inline); in a compact
   table its inline inset follows the compact cells.
6. **Header text inset.** Per contract the header band keeps its 24px
   inline inset while cell text sits at 16px. The 8px offset is visible in
   captures and accepted for this change; aligning them would amend either
   the band or the cell contract.
7. **Corners** reuse the frame's cell-painting selectors; nothing clips.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Base rows 49px, heads 44px, Metro 55px at 0.75 spacing | Row heights over the candidate layer in a 1100px column | Baseline `445e6242…` + candidate, three engines, 2026-11-13 | Verified (prototype) |
| The baseline lets 8.5rem win for a row head holding code | 136px in all three engines when every row head of the column holds code | Same baseline, 320px viewport | Verified |
| Row heads of mixed content show the overlap | First fixture had one plain row head in the same column; the column took 10rem from it, 160px either way | Same | Invalid (confounded; kept to explain the second fixture) |
| The overlap rule restores 10rem | 160px in three engines | Candidate layer | Verified (prototype) |

## Open questions

1. **Geometry.** Closed 2026-11-13: 0.75 kept (decision 1).
2. **Corner behavior.** Closed 2026-11-13: cell painting, as in the frame
   (decision 7); no clipping.
