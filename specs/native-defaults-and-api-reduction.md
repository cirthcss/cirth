# Native defaults and a smaller public API

| | |
| --- | --- |
| Issue | Maintainer direction, 2026-11-14; revises the approach to gh#146–150 |
| Status | Draft 2026-11-14, then branch implementation the same day in the working tree of `docs/recipes-page` over `b75dec5cc`, committed in `7dff80b0d`, unreleased; package version unchanged |
| Baseline | `b75dec5cc80052c0e62ccc06380032ea6e25f505` plus the current table working tree on `docs/recipes-page`, package 0.17.0; audited `dist/cirth.min.css` SHA-256 `173a37b8661b90513451a7e46a4178365dbddb3da27dacccc796a11ffeb6270c` |
| Breaking | Yes: `table.controls` (present at `v0.17.0`) removed for a native default in every build; card footers of commands and table-card band insets change existing markup's rendering; four unreleased classes and one unreleased token removed |
| Supersedes on implementation | The precise clauses listed below; historical contracts and ledgers remain until implementation/migration |

Keep native HTML useful by default, a few composition primitives and small
utilities for frequent needs in the core, and application patterns in recipes. Remove five classes from the
planned core surface. Implemented on the branch on 2026-11-14 (see the
decisions and the implementation ledger below); the installed 0.17.0
package is unchanged.

## Scope and API review

Outcome: native defaults and reuse of existing primitives; application
recipes replace the removed context-dependent application patterns. No new core
class, token, data attribute or distribution build is introduced.

The use cases include independent form commands, card footers and table-cell
actions; joined input/submit controls retain their separate group contract.
Other cases are native action footers, editable table cells, ordering,
checkbox selection, readable tables in a card and application-specific
filter/sticky layouts. The [scope policy](README.md#scope-and-api-review)
applies to their future evaluation and all unrelated work as well.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Native defaults | Controls already identify editable cells; native footer anatomy identifies bounded command layouts | Prefer these defaults, preserving mixed-content boundaries |
| Existing primitives | `.card`, `.actions`, `.row`, `.grid`, `.group` have different existing responsibilities | Reuse the smallest suitable one; do not use joined controls for unrelated actions |
| Existing general layout | Forms plus commands, selection status plus bulk commands, title plus search all need two independent start/end groups | Keep a small `.toolbar` alongside `.actions`, without form/control normalization |
| Application recipe | Sticky application chrome and product-specific filtering/request behavior depend on context | Keep their complete example and application CSS together, explicitly labelled |
| More core API | Parent/child gates duplicate intent; frame/card and duplicated band-specific layout repeat composition; unnecessary container gates expand contracts | Remove the selected surfaces rather than add replacements with new names |

The targeted prototypes establish overlap and behavior differences, not
complete acceptance of the reduced cascade. A reported issue or an authored
spec is evidence of a request; it is not by itself proof that every proposed
class belongs in the core.

## Contract

### Selected removal list

This is the complete removal list selected for this reduction. Any addition
or revision must update this table and the audit before implementation.

| Class | Replacement in the target contract | Baseline / migration boundary |
| --- | --- | --- |
| `.sortable` | Explicit `.sort` on each native sort control; `aria-sort` on the owning header supplies state | Unreleased gate; delete it from new table markup and selectors |
| `.selectable` | Explicit `.selection` cell and native checkbox state | Unreleased gate; delete it from new table markup and selectors |
| `.table-frame` | One canonical table card using the semantically appropriate `.card` element, its native bands and `.overflow-auto` when needed | Unreleased container; migrate bands and names together; decorative differences can be recipe CSS |
| `.sticky-header` | Optional application sticky-table recipe with explicit scroll geometry and focus clearance | Unreleased feature; remove its core token and compensating print/stacking rules when moving it |
| `.controls` | Native styling of direct cell controls, without a table modifier | Present at local `v0.17.0`; breaking default/removal requires migration |

### Retained utilities and treatments

The earlier removal proposal for `.truncate` and `.full-line` is withdrawn.
They cover frequent, clearly named needs without a native HTML equivalent
and avoid recurring author CSS. Keep their current contracts, including
`.full-line` limited to a direct child of `.row` and truncation with the
complete text available as required by the application. A three-declaration
CSS recipe is not an adequate reason to remove a useful utility.

Also retain `.ghost` and `.contrast` and their existing combinations in this
implementation scope. Their useful distinctions have not been disproved;
a smaller variant catalog alone does not justify forcing common treatments
into application CSS. Any later removal needs a concrete use-case comparison
and a migration preserving useful authoring choices. This is a scope
correction, not new browser evidence or a claim that variants are identical.

The selected removal list now contains four unreleased gates/patterns
and the published `.controls` modifier, whose replacement is a native default
without additional author CSS. `.toolbar` is retained as the small layout
primitive specified next. The earlier removal recommendation is withdrawn;
the current form-normalizing implementation must still be reduced. No numeric
class quota is imposed.

### Small toolbar primitive

Keep `.toolbar` in class-enabled builds as one explicit layout intention:
two independent groups at logical start/end. Its general uses include a
filter form with commands, selection status with bulk commands, and a title
with search. `.actions` remains one natural-width cluster; `.group` joins
controls; `.row` fills lines. These are not substitutes with identical roles.

- Use wrapping flex layout, centered cross-axis alignment, space between
  the groups and a half-spacing gap. The first rendered direct child is the
  start group; the second takes an auto inline-start margin and stays at
  the end when wrapped. A single group stays at the start. Unrendered
  direct children do not consume a slot; more than two rendered groups are
  outside this contract.
- Direct groups get zero flow margin, `min-inline-size: 0` and
  `max-inline-size: 100%`. Their own content layout belongs to the group,
  existing primitives or normal form styling. Preserve source/Tab order.
- Add no padding, border, fill, typography, ARIA role or keyboard behavior.
  Remove the special rules for descendant forms, labels, fields, selects
  and joined groups from the current toolbar implementation. In particular
  do not clip a select's text as a supposed overflow fix.
- A form may use `.actions` for independent controls, `.group` for a joined
  control, another existing layout, or its normal vertical flow. Being a
  toolbar child does not promise that all fields become a horizontal form.
  Product-specific filter composition remains application-owned.
- Card headers/footers own their band padding; `.toolbar` owns only group
  placement. Keep it available independently of the table component, with
  scoped/prefix/exclusion boundaries following existing layout conventions.
  Nothing is emitted classlessly, and no role-based alternative is added.
- Narrow widths, long labels and 200% text require rendered acceptance of
  group wrapping and controls. Repair the markup or application-specific
  composition when needed; do not restore removed normalization/clipping
  just to preserve old tests that asserted a broader contract.

### Native defaults and retained intent

- A native card footer containing only commands lays them out without
  `.actions`: wrap with the existing half-spacing gap, retaining document
  order and target sizes. Keep start alignment for ordinary cards and the
  existing end alignment for dialogs. Apply the card form equally to
  `article` and class-enabled `.card`; classless gains only the native form.
- Qualifying rendered children are native buttons/button inputs, actual
  links, and forms whose rendered children are commands only. Hidden
  submission metadata does not consume a layout slot. A form containing
  fields, or a footer with metadata/prose elements, keeps its normal flow.
  Direct unwrapped text nodes are outside the inferred command-only anatomy;
  do not invent roles or wrapper classes to classify them.
- `.actions` remains a natural-width composition primitive for other
  contexts; `.group` remains the joined-control component. Do not require
  an actions wrapper for one button or for an already recognized footer.
- A direct input other than checkbox/radio/hidden, select, textarea or
  button in a native table cell gets the existing quarter-spacing control
  inset and no stacking margin by default. Preserve 44px control floors,
  field text, state, borders and focus; text-only cells retain base or
  compact padding. `.sort` owns its own hit-area/padding exception.
  Check the content-width select floor and overflow as part of this change;
  clipping a value is not acceptance.
- `.sort` and `.selection` are local intent declarations. Ordinary buttons
  in a header and boolean fields in data cells remain ordinary controls.
  Do not infer intent from accessible names, form parameter names or first
  column position. Application code still owns data order and selection logic.
- `.numeric` applies to explicitly marked native table cells independently
  of a decorative container, using logical-end alignment and tabular figures.
  Preserve the existing no-wrap behavior during this relocation; any change
  to it needs an explicit amendment. Do not infer numbers from cell content.
- A table-only card keeps the zero-inset body and internal separators.
  Header/footer/caption inline insets align with the table's current cell
  inset, including compact density. Header type remains its semantic role;
  this is not permission to shrink headings to data text size. Mixed-content
  cards retain their ordinary geometry. Preserve focus without clipping.
- Keep the card's existing surface, border, radius and shadow roles. The
  removed frame's recessed head and no-shadow treatment become optional
  application CSS rather than a second canonical table container. Never use
  `article` purely for decoration in a classless example.
- Fix terminal rules for hidden final rows/groups and prevent `.compact`
  from leaking into unmarked nested tables. These are default-boundary fixes,
  not reasons for new opt-out classes.

### Core and recipe boundaries

Retain `.compact`, `.striped`, `.sort`, `.selection`, `.numeric`, the native
components and existing small layout primitives except the explicit removals
above. Retain accessibility/exclusion/print helpers. Recipes may use ordinary
application selectors and custom properties, labelled as application CSS;
those names are not new Cirth API or aliases for removed classes.

A sticky recipe must specify its scrollport, real or explicitly supplied
header clearance, native associations, keyboard focus, stacking and print
behavior. Do not copy the current focus-over-header workaround into a recipe
and call it fixed. If the recipe cannot establish those conditions, retain
the non-sticky native table and state the limitation.

Native `:checked`, `:focus-visible`, `disabled`, `aria-sort`, `aria-current`
and other valid states stay authoritative. Do not substitute `role=group`,
`role=search`, `role=button`, `rel=prev`, accessible-label matching or arbitrary
data attributes for removed presentation classes. Existing role-based
styling paths need their own compatibility review; this draft does not
silently delete them.

### Implementation sequence and compatibility

1. Update the native default/cell/footer tests and complete canonical
   table-card examples; correct the hidden-row/nested-table boundaries.
2. Remove the four unreleased gates/pattern classes. Keep the small toolbar
   and move sticky guidance to a complete application recipe; migrate frame markup, expose
   numeric alignment consistently, and remove the preview sticky token from
   source, export inventory and docs together.
3. Remove `.controls`, present at `v0.17.0`, only with the complete native
   default and breaking migration documentation. `.truncate`, `.full-line`,
   `.ghost` and `.contrast` stay. Do not assign a release version or perform
   release actions in this task.
4. Replace every live reference/example/test affected by each implemented
   removal. Historical specs retain their old names and evidence; current
   inventories must not list aliases that survive only in selector exclusions.

A policy change is not a license to erase released behavior immediately.
Keep implementation/release state explicit. A draft's removal list can be
implemented as a separate authorized source task; it is not an assertion that
today's build has already been reduced.

## Related contract changes

| Spec | Clauses replaced when implemented |
| --- | --- |
| [Action bar](action-bar.md) | Keep `.toolbar` for two groups; remove special form/label/field/select styling from the core contract |
| [Framed tables](framed-data-tables.md) | Separate container/anatomy and frame-only `.numeric` |
| [Table presentation](table-presentation.md) | Retention of the frame, fixed band-vs-cell inline mismatch and implementation-order dependencies on all five issue modifiers |
| [Table controls](table-controls.md) | Opt-in `.controls`; direct controls become native defaults |
| [Sorting](sortable-table-headers.md) | Mandatory table gate; local control and native state remain |
| [Selection](selected-table-rows.md) | Mandatory table gate; explicit cell/checkbox and native state remain |
| [Sticky heads](sticky-table-headers.md) | Core modifier/token and compensating geometry/print rules; recipe replaces them |
| [Natural-width actions](natural-width-actions.md), [dialog footers](dialog-footer-actions.md) | Requirement for `.actions` on ordinary command-only card footers; the reusable primitive and dialog alignment remain |
| [Grid and row](grid-and-row.md) | No helper removal: `.full-line` and the layout contracts remain |
| [Control emphasis](control-emphasis.md) | No catalog removal: keep contrast/ghost pending evidence for a separate change |

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Current source has the dual gates, frame, controls modifier and sticky implementation | Current source inspected; names and selectors recorded in the two audits | `src/content/_table.scss`, `src/layout/_toolbar.scss`, working tree over `b75dec5cc`, package 0.17.0, 2026-11-14 | Verified (source) |
| The controls removal and four retained utilities/treatments are present in the local v0.17.0 source tag | Source-tag checks for controls, contrast, ghost, full-line and truncate | `git show v0.17.0:src/content/_table.scss`, `_button.scss`, `src/layout/_row.scss`, `src/utilities/_truncate.scss`; 2026-11-14 | Verified (source) |
| Actions and group have different geometry; dialog footer already needs no actions class | Prior isolated layout probes and source; three engines | [General audit](../docs/class-api-review.md), Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 on the baseline artifact | Reported (inherited in this spec; not rerun for policy editing) |
| The smaller API meets every current use case with the listed replacements | Selected product direction; prototype removal of two gates is narrower evidence | Future implementation acceptance below | Reported; not established |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| One canonical table card; numeric intent independent | Native composition | Avoid a second public anatomy for title, body and pager |
| Keep actions and group distinct, prefer native command footers | Existing behavior and scope | Separate and joined controls solve different composition needs |
| Withdraw removal of truncate/full-line and preserve ghost/contrast in this scope | Maintainer clarification and scope review | Frequency, clarity and author CSS avoided matter; neither a short replacement nor a smaller catalog alone proves a benefit |
| Keep a small toolbar; move sticky and product-specific form composition to recipes | Scope | General group placement is reusable; application chrome and filter behavior have contextual constraints |
| Reject new alias/data/role APIs as replacements | Scope policy | A smaller class count must correspond to fewer core responsibilities |

## Acceptance

- [x] Demonstrate the native defaults, preserved `.actions`/`.group`
      distinction and every replacement before production source changes.
- [x] Audit all references to the five classes, including mixed modifier
      combinations, link styling, focus overrides, flow and nested exclusions.
      Document exact before/after markup and authored CSS for each migration.
- [x] Prove command-only footer recognition preserves prose, metadata,
      field forms, hidden controls and mixed content; preserve grid/footer
      geometry, RTL, text-spacing reflow and native target sizes.
- [x] Verify the small toolbar at 1440/390/320px, narrow desktop containers,
      RTL, hidden/one/two groups and 200% text. Direct forms retain their
      authored layout and control states; card bands retain padding.
- [x] Exercise sorting, checkbox selection, numeric cells, compact/native
      control cells and table cards together in the shared table matrix,
      all four selector builds and presets. Only intended native defaults
      extend classless behavior; `.no-cirth` and prefixes remain sound.
- [x] Resolve select clipping, sticky focus and print limitations instead of
      merely moving failing CSS into a recipe. A plain native fallback is
      acceptable where an application enhancement cannot meet its contract.
- [x] Update component/utility docs, recipe source, navigation, token
      inventory, Upgrading and tests as each phase is implemented. Current
      consumer pages stay accurate until then; a draft is not a deprecation.
- [x] Preserve historical Invalid ledger rows and named evidence. Record new
      compiled hashes, browser versions, actual outcomes and compatibility
      impacts; do not inherit a green suite for changed artifacts.
- [x] Run mandatory lint/build/dist and appropriate size, token, package,
      consumer, docs, behavior, accessibility and visual checks in isolation
      when other sessions share this tree. Baseline publication remains a
      separately requested action under repository policy.

Acceptance status, 2026-11-14 (implementation results below): every item
is covered on the final artifact, with three exceptions recorded there: the
WebKit long-select overflow inside `.group` is a pre-existing limitation,
not resolved; the sticky recipe keeps a 1px Material first-row limit; and
`check:size` fails for the two classless bundles by 21 B and 24 B. Screen
readers and real browser zoom were not used.

## Migration

The removal table is the migration checklist. Implemented in
`docs/src/pages/upgrading.md`, "Next release": a breaking entry for
`.controls` with the native default and an override; entries for card
footers of commands, table-card band insets and `.numeric`; and a note for
preview users of `.table-frame`, `table.sortable`, `table.selectable`,
`table.sticky-header` and `--cirth-table-sticky-inset`. Every current
example is migrated; historical specs keep the old names. No public alias
or transition is introduced.

## Open questions

None about the selected removal list. The exact native-footer selectors,
replacement recipe CSS and cross-preset appearance need the rendered
acceptance above before production source work; they are not completed by
this design decision. Closed 2026-11-14 by the decisions below.

## Decisions recorded before production source, 2026-11-14

Resolved with fixtures over two isolated builds: the audited artifact
(`dist/cirth.min.css` SHA-256 `173a37b8…`, the working tree over
`b75dec5cc`) and a prototype of this contract built from a copy of the
same tree. Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5
(Playwright 1.61.1, Node 24.18.0, macOS 26.7.1). Fixture scripts were
temporary (`$SCRATCH/probes/`); the tests named in the implementation
ledger reproduce every number.

1. **Final rendered row.** The terminal rule finds the last row without
   the `hidden` attribute in the last rendered footer that has one, else
   in the last rendered body that has one, else in a rendered head. A row
   group or row with `hidden`, and an empty body, are stepped over. A row
   hidden by author CSS cannot be seen by a selector: use `hidden`. Weight
   unchanged, `:where()` past the cells' (0,0,1).
2. **Compact boundary.** `.compact` reaches only its own table's cells,
   `:where(table.compact > :is(thead, tbody, tfoot) > tr) > :is(th, td)`,
   at the base cells' weight and after them: a nested table keeps its own
   density, and control, sort and selection cells keep their padding
   without depending on source order.
3. **Control cells, every build.** A `th`/`td` with a direct control
   (input other than checkbox, radio or hidden; select; textarea; button)
   that has no `hidden` attribute takes the quarter-spacing inset; the
   control loses its margin; a direct select keeps its content width.
   This is a native default, so the classless builds gain it too (the one
   intended classless change besides footers). A select at its content
   width widens a table as an unbreakable word does: a wide table belongs
   in a scrolling region, as before. CSS cannot see a text node, so text
   written beside a control in the same cell shares the control inset;
   give it its own cell. `.sort` (0,1,4) still outweighs the control cell
   (0,1,2).
4. **Numeric.** `:is(th, td).numeric`, class builds, (0,1,1): logical end,
   `white-space: nowrap`, tabular figures as every cell. Nothing else.
5. **Sort and selection without gates.** `thead > tr > th > :is(a,
   button).sort` and `:is(thead, tbody, tfoot) > tr > :is(th,
   td).selection`; the tint reads `tbody > tr:has(> td.selection > label >
   [type="checkbox"]:checked)`. Child combinators keep a nested table's
   controls from selecting or sorting the outer one.
6. **Table-card bands.** In a table-only card, header and footer take the
   cells' inline inset (`--cirth-spacing`; `0.75` of it when the body's
   table is `.compact`), as the caption already did; block padding,
   surfaces, type roles and the footer rule are unchanged. Heading sizes
   are not touched. Without a further rule the pager list ran past the
   footer at 320px with WCAG 1.4.12 spacing in all three engines, as the
   frame's band rule had prevented: a nav list in any card band now wraps
   (`> :is(header, footer) :where(nav) > :where(ol, ul)`).
7. **Command-only footers.** A card footer qualifies when it has a
   command or a form, no direct child other than a button, a submit,
   reset or button input, an `a[href]`, a form or an unrendered element,
   and no form child holding anything but those. It becomes the `.actions`
   line: wrapping flex, centred, half-spacing gap, no member margins,
   direct links inline-flex at the 44px control height; a qualifying form
   is laid out the same way inside. Conditions sit in `:where()`, so the
   footer keeps the card footer's weight. A card that is a dialog's child
   is excluded: the dialog keeps its own end-aligned rule unchanged (its
   form stays a block and its buttons keep their margins). A direct text
   node is invisible to the selector, so text beside commands is outside
   the anatomy (it renders as an anonymous flex item); wrap it in an
   element to keep the normal flow.
8. **Toolbar.** Only the bar and its direct groups are styled. Without
   the form normalization, a filter form uses `.group`, `.actions` or its
   normal flow. At 1440/390/320px, RTL, and 200% text with text spacing at
   320px, nothing leaves the bar and no page widens in any engine with
   option labels that fit a line. A selected option longer than its line
   is truncated by every engine's own select rendering; in WebKit, inside
   `.group`, the hidden part also counts as page overflow (216px at 320px),
   identically on the audited artifact and with no toolbar at all: a
   pre-existing `.group` limitation, recorded, not solved, and not clipped.
   Option labels must fit the narrowest line.
9. **Sticky recipe.** Application CSS inside `@media screen` (a bounded
   region, separated zero-spacing borders, a sticky `thead` on the
   inherited `--cirth-surface`, `isolation` on the table) plus a short
   application script: it publishes the head's measured height for the
   region's `scroll-padding-block-start`, and after focus enters the table
   scrolls back by any overlap with the head, focus ring included (at
   least 8px). Walking back with Shift+Tab (Option+Shift+Tab in WebKit)
   through 71 links, fields and buttons under a one-line head, a wrapped
   head at 420px and a two-row head: no focused element or default ring
   under the head in any engine. Print: the head is static and the region
   unbounded. Limits: with Material's 5px ring, a control in the first
   row at rest loses 1px of its ring under the head's rule (its cell
   inset is 4px); page-scrolling sticky heads are not part of the recipe.
   Amended 2026-12-18 with compact controls in cells (density and metrics,
   question 6): the cell's inset is 1.5px, so in every preset a control in
   the first row at rest has 2.5px of its ring under the head's rule
   (3.5px with Material's), whole on its other sides.
   No field is raised above the head.
10. **Frame decoration.** The recessed head and the shadowless perimeter
    become a labelled application-CSS example, never a second container.
11. **Table-card corners**, added during implementation review: the corner
    cells still used `:first-child`/`:last-child`, so a hidden last row took
    the inner radius and the visible last row's stripe or selection fill
    showed square past the card's corner. The corners now follow the rows
    of decision 1: the first rendered row of the first rendered head or
    body (a footer is drawn last, so it never takes the top corners), and
    the last rendered row of the last rendered footer, else body.
12. **Mixed control cells**, found by the visual differential: with
    decision 3 as first written, the documentation's own token tables,
    whose row head holds `code`, a copy `button` and a note, lost their
    cell padding (the Colors page 207px shorter, its columns out of line),
    in all three engines. That is mixed content the contract keeps intact.
    The inset now needs a direct rendered control and no direct child
    other than `input`, `select`, `textarea`, `button`, an unrendered
    element or, in the class builds, `.sr-only` (as `.group` steps over
    one); the condition sits in `:where()`, so the rule stays at (0,1,2)
    and `.sort` still outweighs it. Text nodes remain invisible to it.
    Measured cost: about 40 B gzip in each build. In the classless builds
    that puts `check:size` 21 B (`cirth.classless.min.css`) and 24 B
    (scoped) over budgets this task may not raise; see the ledger.

## Implementation results, 2026-11-14

Working tree of `docs/recipes-page` over `b75dec5cc`, uncommitted, package
`@cirthcss/cirth` 0.17.0 (version unchanged), built in an isolated copy
because the maintainer's dev server rebuilds `dist/` in the shared tree.
Final artifact: `dist/cirth.min.css` SHA-256
`6bf30e500720b0962bc4bc2964f39cd714fa6d448e1746a70f004b0068076689`
(`dist/cirth.css` `49cfe581…`, scoped `4ae32d18…`, classless `39dbb74a…`,
classless scoped `d25c0bb9…`). Before: the audited `173a37b8…`. Chromium
149.0.7827.55, Firefox 151.0, WebKit 26.5 (Playwright 1.61.1), Node 24.18.0,
macOS 26.7.1.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The five classes and `--cirth-table-sticky-inset` are in no build, token file or current example | `tests/table-card.spec.js` (every build, both token files) and `tests/table-sticky-recipe.spec.js`; class identifiers in `dist/cirth.css` 41 → 36 (`controls`, `selectable`, `sortable`, `sticky-header`, `table-frame` gone); tokens light 229 → 228, dark 230 → 229 (`npm run check:tokens`, 717 comparisons) | Final artifact, three engines | Verified |
| Final rule after hidden rows and groups; empty, head-only and single-row tables; source-first footer | `tests/table-presentation.spec.js`; on `173a37b8…` the same fixtures kept a 1px rule (hidden row, tfoot, tbody, empty body) | Both artifacts, three engines | Verified |
| `.compact` stays in its table; a compact table nested in a plain one is compact | `tests/table-density.spec.js`; `173a37b8…` gave the inner plain table 6px/12px | Both artifacts, three engines | Verified |
| Control cells native in all four builds; mixed cells, nested controls, hidden or checkbox-only cells keep their padding; compact keeps 4px; states, focus, names, 44px, select width unchanged | `tests/table-controls.spec.js`, `tests/native-defaults-matrix.spec.js` | Final artifact, three engines | Verified |
| `.sort` and `.selection` work without table gates; ordinary heading buttons are control cells; nested tables neither sort nor select the outer one; tint keeps 4.5:1 in every preset and scheme | `tests/table-sort.spec.js`, `tests/table-selection.spec.js` | Same | Verified |
| `.numeric` on any cell, in or out of a card, LTR and RTL; not on non-cells; absent from classless | `tests/table-card.spec.js`, `tests/table-sort.spec.js` | Same | Verified |
| Table card: title, column head, row head and footer text start on one line (16px; 12px compact) in every preset and scheme, LTR and RTL; filter group at its own width; pager wraps at 320px under text spacing; corners follow shown rows | `tests/table-card.spec.js`, `tests/native-defaults-matrix.spec.js`, `tests/table-presentation.spec.js` | Same | Verified |
| Command-only footers: buttons, links, forms of commands at 8px from the inline start, 44px, document order, RTL, 320px with text spacing, grid bottom edge; prose, metadata, field forms, `.actions` and nav footers keep the flow; dialogs unchanged; scoped and `.no-cirth` boundaries | `tests/card-footer.spec.js`; the existing `tests/actions.spec.js` and `tests/modal.spec.js` in the full suite | Same | Verified |
| Toolbar: bar and direct groups only; groups keep their layout; no clipping; one, two and hidden groups; Tab order; 200% text with spacing at 320px | `tests/toolbar.spec.js` (including a stylesheet check that no `.toolbar` rule reaches inside a group) | Same | Verified |
| A long select in `.group` widens the page in WebKit | 216px at 320px with or without a toolbar, on both artifacts; Chromium and Firefox 0px; every engine truncates the value in its own box | Probe over both artifacts | Verified (limitation, not resolved) |
| Sticky recipe: no focused element or default ring under the head; native layout at rest; print native; forced colours opaque | `tests/table-sticky-recipe.spec.js`, 71 focus stops per head shape, default and Material | Same | Verified, with the Material first-row 1px limit of decision 9 |
| No new WCAG 2.0–2.2 A/AA violation in the documentation | `npm run check:a11y`: 142 pages × 4 themes × 3 modes plus open states, specimens and surface matrices | Docs built from the final tree, Chromium 149.0.7827.55 | Verified |
| `lint`, `build`, `check:dist`, `check:tokens`, `check:prefix`, `check:package`, `check:consumer`, `check:tooling`, `docs:build` (254 pages, links) | All exit 0 | Final tree, isolated copy | Verified |
| `check:size` | `cirth.min.css` 21,425 → 20,895 B gzip (−530), scoped 21,711 → 21,169 (−542), classless 15,995 → 16,321 (+326), classless scoped 16,195 → 16,524 (+329). The two classless bundles are 21 B and 24 B over their budgets; raising them was not part of this task | `node scripts/check-css-size.js`, both artifacts | Verified (fails for the classless bundles) |
| Visual differential, no baseline updated | Throwaway snapshots of `173a37b8…` compared with the final build, 12 projects (three engines × light/dark × desktop/mobile), 1,428 cases: 252 changed, 21 capture names each in all 12 projects. 105 changed height (Table, Card, Button and its three preset captures, Overflow auto, Tokens, Upgrading), the rest pixels only: the Surfaces matrices (a card footer's Cancel and Approve now 8px apart instead of a word space), the home page, its four search-open captures and Delivery (the size figure, 20.9 → 20.4 KB), Recipes (the data-table preview). `tests/visual-baselines.json` unchanged | Scratch copies, 2026-11-14 | Verified |
| 13 further visual failures in `light-desktop` | 30s test timeouts at a load average of 65, not image differences; the 14 matching cases rerun at normal load all equal the before captures | Same | Invalid (load, not a difference) |
| Firefox mobile Upgrading capture | Over Firefox's 32,767px screenshot limit on both artifacts | Same | Invalid (environment limit) |
| Full behavior suite on the final state, after the last source change and the preview regeneration | `playwright test --config=playwright.behavior.config.js --workers=6`: 3,769 passed, 27 skipped, 0 failed, 0 flaky, 16.4 min. The Recipes previews are current (regenerated on the final stylesheet) | Final tree `6bf30e50…`, three engines | Verified |
| Screen reader announcement of sort, selection and the recipe's focus | Not run: no assistive technology was driven; names and states were checked in the accessibility tree only | — | Reported (not established) |
| Browser zoom at 200% and 400% | Not run as real zoom: 200% is `font-size: 200%` on the root and reflow is a 320px viewport, CSS equivalents only | — | Reported (equivalents only) |
