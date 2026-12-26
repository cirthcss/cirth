# Application-first direction

| | |
| --- | --- |
| Issue | Maintainer decisions of 2026-12-01 and 2026-12-04 (design review of 2026-12-01) |
| Status | Draft, 2026-12-04; specs written 2026-12-06. A framework: it changes no artifact. Each spec it lists carries its own contract, ledger and acceptance. Visual target chosen: variant C, layered (maintainer, 2026-12-04) |
| Baseline | `2b04d6433` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d80095743c643360643d8dc32557eb3ae1c3c931b004870dac18b9f4b1c38` |
| Breaking | 💥 Yes, through the specs it lists: density, flow and container, depth, motion, navigation, presets (Plain removed), the classless builds and the token export. This file alone changes nothing |
| Related / supersedes | Proposes revisions, owned by the specs below, of contracts published in 0.17 and of contracts implemented only on this branch; the column "Revises" of [the specs](#the-specs) lists both groups. Nothing is superseded until the spec that replaces a clause is implemented |

This draft proposes that Cirth leave its double identity (documents and
applications) and target application interfaces: internal tools,
administration panels, MVPs, and screens written by backend developers and
AI agents. No release contains these changes yet. The specs below
will retune most defaults for that screen (14px interface text, 36px
controls, dense tables, visible depth and motion, layout owned by
containers) and move editorial presentation to an opt-in layer; the accent,
the radius scale and the four builds stay. If you use Cirth 0.17 for text
pages, you will need that layer in the release that ships them. This file
lists the specs, their order, the breaking changes and the migration from
0.17.

## Scope and API review

Outcome: **Native default** for the bulk of the work (existing elements and
tokens get new defaults); **Justified core extension** only where a listed
spec demonstrates the need (elevation, material, motion and heading
tokens, `--cirth-icon-external`, three pattern
classes, the editorial preset); **Recipe** for the
application shell and side-by-side labels, after spec 5 assessed and
rejected a stack primitive and a shell class; **Out of scope** for
behavior that needs a script.

Terms used below: the **visual target** is a reference screen built on
Cirth's artifact with provisional CSS, in two or three variants, from which
the maintainer chose one; the **eleven specs**
follow it; **implementation** takes them one at a time; **documentation**
(positioning, Foundations, Presets, Upgrading) comes last.

The general need is the application screen itself: `form`, `table`,
`dialog`, `details`, `nav` and their states, written without design
decisions. The maintainer reported it (2026-12-01); the measurements below
verify that today's defaults are tuned for reading instead (16px text, 44px
controls, table rows of 41px in 0.17.0 and 49px on this branch, a 60rem
cap, sibling rhythm that leaves a `div` without space). One fixture at
several widths is resilience, not separate use cases: each listed spec
names its own.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Keep the double identity and add a dense preset | A preset may only override custom properties (`scripts/check-dist.js`); flow, the container, overlay motion and the missing layout are rules, not tokens. The maintainer chose one direction on 2026-12-01 | Rejected |
| An "application" preset over today's core | Same limit: it could change sizes and colors but not the flow, the shell, depth recipes or motion patterns | Rejected |
| New defaults in the core, editorial presentation as a layer | The core serves the stated audience. The layer meets the same limit as the two rows above for what is a rule. The rhythm and the reading cap are already tokens (`--cirth-flow-*`, `--cirth-container-max-width`) and spec 5 keeps them so; spec 1 makes the text and heading sizes tokens. What stays a rule is decided in spec 6, as a token-only preset or as a layer of rules argued as an exception to the preset invariant | **Chosen**, with that condition |
| New component classes for every application pattern (tabs, toasts, skeletons) | Each needs the scope review of [specs/README.md](README.md#scope-and-api-review); a framework cannot demonstrate their need in bulk | Deferred to the listed specs or to recipes |

Costs this framework accepts, each priced in its own spec: every visual
baseline changes; existing text sites need the editorial layer; the
classless builds lose part of their document audience; tokens may change
meaning, type or presence (`--cirth-flow-*`, `--cirth-transition`,
`--cirth-control-press-offset`, `--cirth-container-max-width`, the shadow
and text size tokens), and with them the design tokens (DTCG) export.

## Contract

This file promises nothing about the published artifact. It fixes the
target, the specs, their order and the migration strategy; each spec below
states the contract for its responsibility.

### Target

- **Density** (maintainer decision): interface text at 14px with a 20px
  line, running text included; controls 36px tall, table rows about 40px.
  WCAG 2.5.8 (AA) asks for 24px.
- **Touch** (maintainer, 2026-12-06): a device with any coarse pointer is
  treated as touch, `@media (any-pointer: coarse)`: 44px targets and field
  text at 16px or more (below 16px iOS zooms into a focused field,
  `src/forms/_basics.scss`). A laptop with a touch screen matches too; it
  can be told apart with `(pointer: fine) and (any-pointer: coarse)` if an
  exception is ever needed.
- **Visual target**: variant C, **layered**, chosen by the maintainer on
  2026-12-04 over variants A (bevel) and B (flat) on a reference internal
  tool screen (sidebar shell, top bar with breadcrumb, filter toolbar,
  dense selectable table card with badges and pagination, form card with
  validation and help popover, confirmation dialog, empty state, and
  checked/invalid/disabled control matrix), with the corrections of the
  2026-12-05 audit (toast bottom clearance, single-line scrolling table
  cells, 44px touch hit targets on record and breadcrumb links, aligned
  selection/breadcrumb/brand axes, badges on selected rows blended against
  the card rather than the selection tint, decelerating segmented glider,
  150ms field and choice transitions, continuous `.group` button outline
  with 1px overlap, and zero dead space between stacked nav and pagination
  items from 2026-12-07). It is the acceptance criterion of every spec
  below; each spec cites this section and reports the measurements it
  reproduces. What C fixes, measured in Chromium 149 at 1440px after the
  2026-12-05 corrections:
  - canvas and sidebar one step below the cards; cards without an edge,
    on soft layered shadows with a lit top; top bar and overlays
    translucent with a blur; the current navigation item a raised
    surface with an edge bar;
  - controls with a faint volume gradient; a hovered button rises 1px and
    one shadow level, a pressed one settles; the neutral button a raised
    surface without an edge;
  - button labels at their worst painted pixel: primary 5.18:1 light,
    8.16:1 dark; danger 5.14:1 and 8.10:1; neutral 14.66:1 and 12.93:1;
    menu text over the translucent panel 10.97:1 and 10.20:1;
  - edges: field 4.28:1 and 4.06:1 on a card; checked mark 6.21:1 and
    6.14:1; segmented choice 3.29:1 and 4.79:1 on its track; focus ring
    6.21:1 and 6.14:1;
  - motion: dialog from 94% and 24px in 420ms on a spring, out in 200ms
    accelerating; menu and popover 400ms on the spring; toast 16px in
    420ms; control states 150ms, press 90ms; focus halo 150ms after an
    immediate ring; segmented choice gliding in 280ms;
  - preferences settled by the choice: a floating neutral button, a grey
    canvas with borderless cards, a spring with a long travel;
  - not covered by the target: the primary badge family (the screen shows
    four); the contrast of badges on notices and on selected rows (on a
    selected row the target mixes a badge into the card, provisionally);
    Firefox and WebKit; the dark scheme without `data-theme`; real forced
    colors (emulated only).
- **Accent**: magenta stays the default primary.
- **Radii**: stay close to today's (control `--cirth-radius-md`,
  0.375rem; container 1.5 times the control radius).
- **Builds**: default, scoped, classless and classless scoped all stay.
- **Presets**: Material and Metro in application versions; Plain removed;
  editorial versions of the default theme, Material and Metro.
- **Composition rules** (maintainer, 2026-12-04), which each spec adopts
  as it needs them and states as Cirth's own formulas:
  - spacing inside a component in steps of `0.25em`, so it follows the
    component's text size;
  - a fixed vertical padding and an optical side padding: the vertical
    padding plus a share of the space the line height leaves above the
    capitals (`1lh − 1cap`);
  - extra side space beside a rounded (pill-shaped) end, for the area the
    curve cuts away;
  - an icon's space to the text derived from the side padding;
  - nested radii: a nested surface is concentric with its parent near
    the parent's corner and takes its own radius away from it (the rule
    below);
  - fill and edge colors derived from contrast thresholds against the
    parent surface;
  - one light from above: highlights on top edges, shadows below;
  - overlays that enter on a spring and leave quickly;
  - a glider: one indicator that slides from the previous choice to the
    new one, instead of a fade per option;
  - form labels beside their fields where the form is wide enough;
  - a new-tab arrow that never wraps onto a line of its own;
  - a current navigation item marked by several signals at once (a fill,
    a heavier label, an edge bar that forced colors keep).

### The editorial mechanism comes last, with its path kept open

The maintainer moved the editorial decision to the end (2026-12-06): one
editorial preset first, then whether Material and Metro get editorial
versions, stay specific, or change role. Whether the editorial versions
are token-only presets or a layer of rules argued as an exception to the
token-only invariant of `check:dist` is decided then. Spec 5 keeps the
token-only path open: it exposes as tokens the rhythm and the cap it moves
out of the defaults. A layer of rules is a new kind of artifact:
it needs entries in `scripts/lib/dist-manifest.js`, its own `check:dist`
invariants, an order and weight inside the single `cirth` layer, scoped and
classless variants, and coverage in `check:prefix`, `check:exclusion`,
`check:package` and the exports. Spec 6 owns the decision.

Decided 2026-12-18 (maintainer): a class, `.editorial`, in one opt-in
stylesheet that serves every build, so it needs no scoped or classless
variant; Material and Metro stay identity presets, orthogonal to it. Its
manifest entry, `check:dist` invariant, order and exports are in
[spec 6](editorial-layer.md). It styles no component, so `check:exclusion`
has nothing to guard in it.

### The specs

The specs exist as Drafts since 2026-12-06. "Revises" names contracts
**published in 0.17**, which need a migration and an Upgrading entry, and
contracts **implemented only on this branch** (marked †). The † group mixes
two cases: API new on the branch (`.badge`, `.notice`, `.compact`, selected
rows), which the new direction reviews for scope with no migration from
0.17; and branch revisions of published API (the segmented redesign of
`fieldset.segmented`, published since 0.16; the base cell padding of tables;
the removal of `table.controls`), whose migration from 0.17 stays with the
branch spec and its Upgrading entry, merged with the net change of this
direction.

| # | Spec | Responsibility | Depends on | Revises |
| --- | --- | --- | --- | --- |
| 1 | [Density and metrics](density-and-metrics.md) | Interface text size; `$control-block-size` (a Sass expression used in 13 places by design, `src/helpers/_metrics.scss`: price the selectors or a new token for 36px and 44px under `any-pointer: coarse`); control padding (vertical fixed, side optical); table rows; spacing inside components in `0.25em` steps, including `--cirth-flow-line`, which components use internally; round-end and icon spacing; badge geometry; segmented thresholds measured again, with DejaVu Sans | none | Published: [default theme refresh](default-theme-refresh.md), [nav-link target size](nav-link-target-size.md), [typographic roles](typographic-roles.md) (sizes), [table controls](table-controls.md) (44px fields in cells). Branch †: [choice presentation and motion](choice-presentation-and-motion.md) (thresholds), [segmented row or column](segmented-row-or-column.md), [table presentation](table-presentation.md), [compact tables](compact-tables.md) (`.compact` at 37px against default rows near 40px: one opt-in per responsibility), [selected table rows](selected-table-rows.md), [sortable table headers](sortable-table-headers.md), [table code cells](table-code-cells.md), [passive badges](passive-badges.md) (geometry) |
| 2 | [Nested radii](nested-radii.md) | The nested radius rule (Decisions, 2026-12-05) applied where the structure puts a child against its parent's corner (bands, tracks, menu items, joined groups, flush media), never to every child of a container; radii of controls in `em` evaluated | 1 | Published: [radius relations](radius-relations.md). Branch †: choice presentation and motion (`$chosen-radius`) |
| 3 | [Depth and light](depth-and-light.md) | Raised surfaces over a lower canvas; contrast thresholds for fills and edges (a selected control holds 3:1 against its surface, by fill or by edge); state tones; bevel light; at least four elevation levels; inset fields; focus halo; dark-scheme rules; translucency; the danger weighted like the brand. Badge fill blended with its surface (the 2026-12-04 decision below), which needs: the contract of `--cirth-surface` once surfaces carry gradients or translucency (which opaque color stands for the surface); the list of painted surfaces that must republish it (today striped rows, the hovered dropdown item, the segmented track and code blocks paint without republishing); the text and edge contrast of all five badge families on every surface that republishes, including a notice of the same family and a selected row | 1, 2 | Published: [surface and edge model](surface-and-edge-model.md), [surface depth](surface-depth.md), [dark elevation shadow](dark-elevation-shadow.md), [control emphasis](control-emphasis.md). Branch †: [passive badges](passive-badges.md) (fills, and the clause "the same chip on every surface"), [page notices](page-notices.md) (surfaces) |
| 4 | [Motion system](motion-system.md) | Duration and easing tokens by size and direction; overlay spring and animated exit; control hover and press; focus arrival; notices; accordion; the glider for the segmented choice; reduced motion (the universal rule kept, overlay fades added). Spec 4 applies its patterns to overlays, controls, the accordion and notices; spec 4 owns the glider and applies it to the segmented choice | 1, 3 | Published: [default theme refresh](default-theme-refresh.md) (motion), the module `src/utilities/_reduce-motion.scss` (it zeroes Cirth's transitions, those built on `--cirth-transition` and those in layers before `cirth`) and the `check:dist` invariant that a named duration moves only inside `prefers-reduced-motion: no-preference`. Branch †: [choice presentation and motion](choice-presentation-and-motion.md) (motion clauses and the reason for that invariant) |
| 5 | [Application layout](application-layout.md) | A stack primitive (gap owned by the container), an application shell or its recipe, a fluid container for screens, the space after a `div` (0px today, by design of `src/content/_flow.scss`, measured as a problem by the design review), side-by-side form labels; the rhythm and the cap it moves out exposed as tokens | 1 | Published: [container-owned flow](container-owned-flow.md), [grid and row](grid-and-row.md). Branch †: [card collections](card-collections-and-page-intro.md), [component rhythm](component-rhythm-and-card-composition.md), [natural-width actions](natural-width-actions.md), [page notices](page-notices.md) (flow) |
| 6 | [Editorial layer](editorial-layer.md) | The editorial mechanism (above); what leaves the core defaults (section and chapter rhythm, the 60rem cap of `.container` and of the classless landmarks); what happens to the display and serif tokens that no element reads by default; how the editorial layer restores the reading presentation | 1 | Published: [typographic roles](typographic-roles.md), [default theme refresh](default-theme-refresh.md) (headings), [container-owned flow](container-owned-flow.md) |
| 7 | [Application presets](application-presets.md) | Material and Metro for applications (after 1 to 5); Plain removed with its migration; editorial versions (after 6), as presets or one layer combinable with the three themes, superseded 2026-12-18 by the `.editorial` class, orthogonal to the presets; `package.json`, exports, bundle manifest, `check:prefix`, `check:tokens`, `check:consumer` (it pins `./presets/plain`), the docs preset picker. Implemented in the working tree 2026-12-20: Material as close to its own design language as the existing tokens allow (maintainer, 2026-12-20) | 1 to 5; 6 for the editorial versions | Published: [material preset](material-preset.md), [metro preset](metro-preset.md) |
| 8 | [Classless for applications](classless-applications.md) | Which classless modules are editorial and how they change, under the criterion "forms, tables, dialogs and navigation without classes". Implemented in the working tree 2026-12-20: no module removed, the editorial layer combines with the classless builds | 5, 6 | The module list in `src/cirth.classless.scss` |
| 9 | [Navigation and links](navigation-and-links.md) | Whether tabs exist in the core, under the scope review (assessed and left out, 2026-12-07); the current item with several signals and an edge bar that survives forced colors; the edge bar and a guide rail (a line along the vertical list that marks the levels) for vertical navigation, other markers as recipes; the new-tab arrow that never wraps alone and stays out of the accessible name | 1, 3, 4 | Published: [nav-link target size](nav-link-target-size.md), [stacked nav disclosure](stacked-nav-disclosure.md) |
| 10 | [Application patterns](application-patterns.md) | The patterns an application expects that CSS can carry and that degrade well (maintainer, 2026-12-06): empty states, loading placeholders, avatars, keyboard keys, pagination, a styled native select, tabs if spec 9 admits them; each with its own scope review. Implemented in the working tree 2026-12-20: the popover families, the keycap's geometry, `.skeleton`, `.avatar`, `.pagination`; component pages and empty-state recipe published 2026-12-23; live screen-reader test of announcements remains open | 1, 3, 4 | Branch †: [page notices](page-notices.md), [passive badges](passive-badges.md) |
| 11 | [Dropdown command rows](dropdown-command-rows.md) | Withdrawn 2026-12-12: the dropdown left the core ([dropdown removal](dropdown-removal.md)); a choice is a `select` with the styled picker of spec 10, a list of links or commands a popover | 1 | The dropdown documentation |

Implementation order: density, radii, depth and light, motion, layout,
navigation and links, application patterns, application presets, removal
of Plain, classless; the editorial layer last (maintainer, 2026-12-06),
with spec 5 exposing as tokens the rhythm and the cap it moves out, so a
token-only editorial preset stays possible. The direction ships in one
release (maintainer, 2026-12-06), so no intermediate release leaves text
sites without their rhythm.

Independent of this order, the following fixes were tracked and resolved
outside the main spec sequence (status recorded 2026-12-07 to 2026-12-16):

- **F1** (fixed in `a9bf57f1d`, `tests/segmented.spec.js`): `.segmented`
  shows `aria-invalid` and native invalid states on its visible track and
  chosen surfaces using the same validation tokens as a standalone radio,
  with `aria-invalid` on the radio inputs.
- **F2** (fixed in `207916bcf`, `tests/hidden-state.spec.js`):
  `embed[hidden].card` adds no padding, border, shadow or flow margin, so
  a hidden embed keeps the engine's own box.
- **F3** (decided 2026-12-07): the six docs overview cards keep equal
  heights only when side by side; in one column on mobile the exception
  stands (comment in `docs/src/styles/style.css` above
  `.docs-destinations`).
- **D2** (fixed in `0c0cf7310`, `tests/choice-marks.spec.js`) and **D3**
  (fixed in `c13634626`, `tests/nav-stacked.spec.js`): listed in
  [Defects to fix](#defects-to-fix) below.
- **R1 and R2** (implemented 2026-12-16 in [navigation and links](navigation-and-links.md)):
  in a stacked navigation a focused current item keeps its edge bar
  distinct from its focus ring, and in forced colors a navbar's current
  item keeps a visible non-color mark.
- **R3** (reported, unconfirmed on screen): in forced colors a focused
  checkbox or radio draws its ring at offset 0 against its 2px
  `CanvasText` band; needs verification on screen and on Windows before
  changing.
- **X1** (dropdown command rows, spec 11): withdrawn on 2026-12-12 when
  the dropdown left the core ([dropdown removal](dropdown-removal.md)).

### Constraints every listed spec meets

- It cites the chosen visual target and reports the measurements it
  reproduces.
- It states its formulas as Cirth's own and names no external design
  system, library or product as their source (maintainer, 2026-12-04);
  standards and compatibility data may be cited. It copies no third-party
  code or CSS, verbatim or nearly: a formula is rewritten in Cirth's
  terms, so no third-party notice is needed.
- Every CSS feature it uses is checked against the floor (Chromium 123,
  Firefox 130, Safari 18.2, `browserslist` in `package.json`), with the
  fallback stated where a feature is newer. The table in the ledger is
  Reported until a spec verifies its row.
- It lists the tokens whose DTCG type changes or that become
  `unrepresented` in `./tokens/light` and `./tokens/dark`
  (`scripts/lib/tokens.js` types a dimension only in px or rem and an
  easing only as `cubic-bezier`), and the coverage `check:tokens` loses,
  since `scripts/lib/measured-theme.js` measures px and rem only.
- Forced colors keep the borders; print drops shadows and gradients; text
  contrast is measured at the worst point of a gradient; reduced motion
  substitutes short fades for movement, it does not remove feedback; a
  preset can give up depth and motion through tokens alone.
- It marks its breaking changes `💥 breaking change` and adds those that
  touch a published contract to the next version's section of
  `docs/src/pages/upgrading.md`.

## Evidence ledger

Artifact: `dist/cirth.min.css` built from the source of `2b04d6433` (only
documents differ in the working tree; nothing under `src/`), SHA-256
`f32d8009…4b1c38`, identical to the hash recorded in the follow-up audit
of 2026-11-18.
Engines: Playwright 1.61.1 with Chromium 149.0.7827.55, Firefox 151.0,
WebKit 26.5, macOS, viewport 1440 × 900, 2026-12-04 (measured with the
baseline script of the 2026-12-04 visual target review).

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Body and control text is 16px on a 24px line | Computed `font-size` and `line-height` of `p` and `button` | Three engines, artifact above | Verified |
| Button, text input, select and segmented option are 44px tall; a nav link is 42px | Bounding boxes | Three engines | Verified |
| Button side padding is 16px | Computed `padding-inline` | Three engines | Verified |
| A table body row is about 49px | 48.5px in Chromium and Firefox, 49.14px in WebKit | Three engines | Verified |
| A badge is 22px tall with 13px text | Bounding box, computed `font-size` | Three engines | Verified |
| A `div` after a `.card` gets no space | Gap 0px (Firefox −0.00003px) | Three engines | Verified |
| The container cap token is `60rem` | Computed `--cirth-container-max-width`; the source applies it to `.container` (`src/layout/_container.scss`) and to the classless landmarks (`_landmarks.scss`) | Three engines; source | Verified for the token value; the two uses read from source |
| The width of `main.container` measures the cap | The element box measured 1440px: the cap applies to its centre track, not to its box | Three engines | Invalid: the box width does not measure the cap |
| Control radius 6px, card radius 9px | Computed `border-top-left-radius` | Three engines | Verified |
| Every component transition reads one token, 200ms decelerating | `--cirth-transition` computes to `.2s cubic-bezier(0, 0, .2, 1)`; the duration and easing primitives `--cirth-duration-*` and `--cirth-ease-*` exist (`src/theme/_foundations.scss`) and Plain uses one | Three engines; source | Verified |
| Under `prefers-reduced-motion: reduce` every transition in the cascade layer and every transition built on `--cirth-transition` is zeroed, except on `[aria-busy="true"]`; an unlayered consumer rule wins over it (`src/helpers/_cascade.scss`) | `src/utilities/_reduce-motion.scss` sets `transition-duration` and `--cirth-transition` to the instant duration on every other element and pseudo-element | Source at `2b04d6433` | Verified by reading; not run here |
| Buttons and fields have no shadow; a card has one contact layer at 6% | Button `0 0 0 0` transparent, input `none`, card `0 1px 2px` at 6% | Three engines | Verified |
| Overlays enter with 4px and `scale(0.99)` | `translateY(calc(var(--cirth-space-1) * -1)) scale(0.99)` in `src/components/_popover.scss:63` and `_dropdown.scss:182`; the dialog moves only (`_modal.scss:49`) | Source at `2b04d6433` | Verified |
| Button, hover and switch-thumb shadows are reset on purpose | `src/theme/_light.scss:156-157,181`, `_dark.scss:152-153,175` | Source at `2b04d6433` | Verified |
| Painting containers republish their level in `--cirth-surface` | Rebound in the card, its bands, the notice, the popover, the dropdown and the selected table row (`_table.scss:384-398`) | `grep` of `src/` at `2b04d6433` | Verified for those six rules |
| Every painted surface republishes `--cirth-surface` | Striped rows, the hovered dropdown item, the segmented track and code blocks paint without rebinding it | Same source | Invalid: the claim was first written as "every painting container" |
| Badges blend with `--cirth-surface-raised`, not with the surface they sit on, so primary badge text keeps 4.5:1 on a notice; the status families use opaque `-surface` fills | `src/components/_badge.scss:44-120` | Source at `2b04d6433` | Verified; the badge-blend decision changes all five families |
| Mixing the badge tint into `--cirth-surface` loses 4.5:1 | Primary text 4.46:1 in Plain light at a 12% tint | [Passive badges](passive-badges.md), its ledger, where the row is Invalid for the mix | Reported; spec 3 re-measures it |
| `.badge` and `.notice` are not in 0.17.0 | `git ls-tree v0.17.0 src/components/` lists neither file | Tag `v0.17.0` | Verified |
| In 0.17.0 text is 16px, controls 44px, a nav link 42px, a table body row 41px, the transition token 200ms | Same fixture and script as above on `dist/cirth.min.css` built from the source of tag `v0.17.0` with this tree's `node_modules`, SHA-256 `7f9dc36e…d1e0e9` | Three engines, same versions | Verified for that build; not compared with the npm tarball |
| These motion amplitudes are imperceptible on a 400px panel | Frame strips of 2026-12-01 | Design review of 2026-12-01 | Reported |
| At or under the floor (Chrome 123, Firefox 130, Safari 18.2): `lh` (109, 120, 16.4), `cap` (118, 97, 17.2), `tan()` and `atan2()` (111, 108, 15.4), `pi` (109, 108, 15.4), `@property` (85, 128, 16.4), `linear()` (113, 112, 17.2), `color-mix()` (111, 113, 16.2), relative oklch colors (122, 128, 18), `@starting-style` (117, 129, 17.5), `:has()` (105, 121, 15.4), container queries (105, 110, 16), `subgrid` (117, 71, 16), `light-dark()` (123, 120, 17.5), `any-pointer` and `pointer` (41, 64, 9), `:user-invalid` (119, 88, 16.5), `backdrop-filter` (76, 103, 18), popover (114, 125, 17), `mask-image` (120, 53, 15.4) | `@mdn/browser-compat-data` 8.1.12, read 2026-12-06 | Compatibility data; not run in floor browsers | Verified against the data |
| Above the floor in at least one engine: `round()` (Chrome 125); anchor positioning (Chrome 125, Firefox 147, Safari 26); `position-area` (129); `anchor-scope` (131); `transition-behavior: allow-discrete` (partial in Firefox: no `display`); `overlay` (Chrome only); `::details-content` (Chrome 131, Firefox 143, Safari 18.4); `interpolate-size` (Chrome only); scroll-driven animations (Firefox 159, Safari 26); `prefers-reduced-transparency` (Chrome only); `appearance: base-select` (Chrome 135, Safari 27); `field-sizing` (Firefox 152, Safari 26.2); button commands (Chrome 135, Firefox 144, Safari 26.2); `requestClose()` (134, 139, 18.4); `sibling-index()` (138, 154, 26.2) | Same data | Compatibility data | Verified against the data; each spec states its fallback |
| `::details-content` is already used as an enhancement | `src/components/_accordion.scss:143-160` | Source at `2b04d6433` | Verified |
| The variant C values in Target, after the 2026-12-05 corrections | Visual target measurements (`measures.json` and motion sequences of 2026-12-05), on `dist/cirth.css` from the source of `2b04d6433` plus variant C provisional CSS, DPR 2; dark through `data-theme` only; label contrast read on the painted pixels of the text box; durations as configured, read from the running animations; measurements reproduced identically from a clean copy on 2026-12-05 | Chromium 149.0.7827.55 | Verified in Chromium only; Firefox and WebKit not measured |
| `prefers-reduced-transparency`, used by the target's opaque fallback, is supported in every engine of the floor | Chrome 118 only, no Firefox, no Safari (`@mdn/browser-compat-data` 8.1.12) | Compatibility data | Invalid: Chromium only; spec 3 keeps translucency readable without it |
| `aria-label="Breadcrumb"` not styling a breadcrumb is a defect | The match is exact and case-sensitive by contract ([localizable breadcrumbs](localizable-breadcrumbs.md)): `.breadcrumb` is the localizable path, and the target uses it | `src/components/_nav.scss`, the spec | Invalid: first recorded as a defect; it is the contract |

## Defects to fix

Found while building and reviewing the visual target, and fixed during
this redesign (maintainer, 2026-12-04). D1 to D8 are in the artifact today
(`dist/cirth.min.css` `f32d8009…`); D9 and D10 appear only at the new
density; D11 is in the documentation. A bug with an obvious contract is
fixed on its own, like F1 and F2; the others land with the spec named.

| ID | Defect | Evidence | Owner |
| --- | --- | --- | --- |
| D1 | In the dark scheme a checked checkbox or switch reads 2.17:1 against a card, with fill and edge of the same color; a selected control should hold 3:1 by fill or by edge. A radio follows the same rule; it was not measured | Measured on the `current` page (today's library) of the visual target, Chromium 149 (`captures/measures.json`); variant C, with the edge in the accent's text role, gives 6.14:1 | Spec 3; fixed, `tests/depth.spec.js` ([depth and light](depth-and-light.md), amendment of 2026-12-11) |
| D2 | In forced colors a checked and disabled checkbox or radio loses its mark. For the checkbox, `:disabled::before` has the same specificity as the forced-colors rule and comes after it; for the radio, `[type="radio"]:disabled::before` is more specific than the forced-colors block nested in `[type="radio"]::before`. Either way an author color replaces `CanvasText` | Emulated in Chromium 149 (`captures/states/current-forced.png`); `src/forms/_checkbox-radio-switch.scss` | Bug fix, before spec 3; fixed in `0c0cf7310`, 2026-12-07 |
| D3 | In forced colors every link of a stacked navigation shows its transparent inline-start border, and the current item its transparent bottom border, so the current item's bar is not the only one. The horizontal navigation already repaints its transparent border with `Canvas` | Emulated in Chromium 149 (`captures/forced/current-forced-1440.png`); `src/components/_nav.scss` | Bug fix, before spec 9; fixed in `c13634626`, 2026-12-07 |
| D4 | A `details.dropdown` menu animates only on its first opening; closed and reopened, it appears without a transition | Three openings in one page, Chromium 149, on the `current` page and in the target | Spec 4; fixed with a test that failed before ([motion system](motion-system.md), acceptance); the dropdown itself left the core on 2026-12-12 |
| D5 | The user agent's `::backdrop` (10% black) appears at once beneath the dim that Cirth fades on the dialog, so the first frame of every opening is already grey | Frame 0 of the dialog sequences, Chromium 149 | Spec 4; fixed with a test that failed before ([motion system](motion-system.md), acceptance) |
| D6 | A card's top and bottom bands take the card radius instead of the radius minus the edge | `src/components/_card.scss` | Spec 2; fixed with a test that failed before ([nested radii](nested-radii.md), acceptance) |
| D7 | Sibling rhythm gives every choice label after the first an 8px top margin even inside a grid, so the grid's first item sits 8px above the rest of its row. The same rule, in a form, would space choice labels outside a fieldset like fields | `states.html` (grid of labels) with the library of today, Chromium 149: label tops 49, 57, 57, 57px, margins 0 and 8px. Measured again 2026-12-06 in three engines: an author's grid offsets the labels, `.grid` and `.row` do not | Spec 5: a bottom margin on every choice option, 8px at the end of a padded container accepted (maintainer, 2026-12-07); fixed in three engines with a test that failed before ([application layout](application-layout.md), acceptance) |
| D8 | The dialog's close button is centred on a line as tall as the control text, not on the title's line box: 5.5px above the title's centre (title line 27px) | Dialog of the `current` page, Chromium 149: close button centre 370px, title centre 375.5px | Spec 1; fixed and measured ([density and metrics](density-and-metrics.md), acceptance) |
| D9 | At the new density, a badge `inline-block` as tall as the line adds 1px to a table row through baseline alignment | Row 41px instead of 40px in the target until aligned | Spec 1; fixed and measured ([density and metrics](density-and-metrics.md), acceptance) |
| D10 | At the new density, the label of a selection cell, which takes the control height, would grow a row to 64px | Target measurement before the fix | Spec 1; fixed and measured ([density and metrics](density-and-metrics.md), acceptance) |
| D11 | The Modal page's fallback for button commands writes `requestClose?.() ?? close()`; `requestClose()` returns `undefined`, so `request-close` always closes | `docs/src/pages/components/modal.md`, read; not run in a browser that has `requestClose` without commands | Documentation phase; fixed 2026-12-23 in `docs/src/pages/components/modal.md` and `docs/src/_includes/base.njk` (`typeof dialog.requestClose === "function"` guard) |
| D12 | In variant C's dark scheme a white mark on the invalid fill reads 1.97:1 and on the valid fill 2.98:1; the invalid switch thumb 1.97:1 on its track | Pixels of `captures/states/layered-dark.png`, read by the visual audit of 2026-12-06; not reproduced | Spec 3; addressed by the contract of [depth and light](depth-and-light.md) (marks ≥ 3:1 on their fill); its acceptance line for D12 to D14 is still open |
| D13 | In variant C's dark scheme a card's ring composites darker than the card (canvas 12, ring 22, card 27), so the card has no readable edge; a dark menu has the card's own tone (1.00:1), its glass built from the raised level | Same audit, `captures/screens/layered-dark-1440-*.png`; not reproduced | Spec 3; addressed by the contract of [depth and light](depth-and-light.md) (rings lighter than the surface); acceptance open |
| D14 | In variant C a dialog's bands derive from the canvas while its body is the overlay level: 1.23:1 against 1.07:1 in cards; overlays and toast messages draw both a ring and a border | Same audit; not reproduced | Spec 3; addressed by the contract of [depth and light](depth-and-light.md) (bands a fixed step from their own panel); acceptance open |
| D15 | In a fieldset with checkboxes and a switch, the labels start on two axes (x 307 and 324.5) | Same audit, `captures/screens/layered-light-1440-screen.png`; not reproduced | Spec 1; decided 2026-12-10 as a documented composition, with no rule to test ([density and metrics](density-and-metrics.md)) |
| D16 | A table's spare width is spread across every column (174, 118 and 190px apart at 1440px), leaving 24px between an end-aligned and a start-aligned column | Same audit; not reproduced | Spec 1; fixed, `tests/density.spec.js` ([density and metrics](density-and-metrics.md), acceptance) |
| D17 | The current page of the pagination is marked by an 11% fill alone: 1.22:1 light, 1.04:1 dark against the card | Same audit; not reproduced | Spec 10; fixed by [application patterns](application-patterns.md): the current page carries an edge in the accent's text role, at least 3:1 on a card in both schemes (`tests/patterns.spec.js`) |
| D18 | Variant C spaces the items of its stacked navigation 2px apart and its page links 4px apart with a list gap that belongs to no link: crossing it the hover flickers and a press does nothing (10 of 202px in the sidebar, 9 to 12 of 153px in the pagination); today's library tiles these items with no such space | Pixel scan with `elementFromPoint` on `dist/cirth.css` `f32d8009` and `screen.html?variant=layered`, 1440px, 2026-12-07, Chromium 149, Firefox 151, WebKit 26.5 | Spec 1 (the rule), specs 9 and 10; fixed in the visual target in `f72d6cfde`, 2026-12-07; the rule is spec 1's, applied to the stacked navigation by [navigation and links](navigation-and-links.md) (`tests/density.spec.js`); the pagination applies it, a press in a gap opening the next page (`tests/patterns.spec.js`) |

F1, F2 and F3 from the follow-up audit of 2026-11-18 are recorded above
under [The specs](#the-specs). Two observations first
recorded here are not defects: the case-sensitive breadcrumb label is the
contract (ledger, Invalid row), and a dropdown of command buttons, with a
trigger drawn as a field, became the independent fix X1 (spec 11). A badge mixed
into a tinted surface loses its hue (green on the accent tint of a
selected row turns grey): spec 3 states on which surfaces the blend
applies.

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Cirth targets application interfaces | Maintainer, 2026-12-01 | The value of "CSS for the HTML you already write" is greatest for forms, tables and dialogs |
| 14px text, 36px controls, about 40px rows, 44px under `pointer: coarse` (the media condition became `any-pointer: coarse` on 2026-12-06) | Maintainer, 2026-12-01 | Application density; 44px stays where coarse pointers need it |
| All four builds stay; classless means forms, tables, dialogs and navigation without classes | Maintainer, 2026-12-01 | Keeps the HTML-only path for the new audience |
| Magenta stays the default accent | Maintainer, 2026-12-01 | Identity |
| Material and Metro become application presets; Plain is removed; editorial versions are added | Maintainer, 2026-12-01 | Recorded without a rationale; spec 7 states the replacement for Plain users |
| Composition rules derive padding, spacing, radii and colors by formula, within the brand and the current radii | Maintainer, 2026-12-04 | Derived values instead of fixed ones |
| Further rules the specs consider: concentric radii, the glider, side-by-side labels, the new-tab arrow, selected-control contrast, icon spacing; tabs and navigation markers go to spec 9's scope review | Maintainer, 2026-12-04 | The first six are composition rules (Target); the last two need a scope review |
| Variant C, layered, is the visual target. Rejected: A, bevel (raised controls with a contour), and B, flat | Maintainer, 2026-12-04 | Elevation and translucency over a lower canvas; A and B stay as history |
| Specs, docs and source name no inspiration source; nothing is copied | Maintainer, 2026-12-04 | The formulas are Cirth's own; with no copied code no third-party notice applies |
| Nested radius, with R the parent's radius, d the distance from the parent's outer edge to the child's (border included) and r the child's own radius: `R − d` up to `d = R/2`; `r` from `d = R`, where the child's corner lies past the centre of the parent's arc; a straight line from `R/2` to `r` in between. As one expression: `max(R − d, R/2 + (r − R/2) · clamp(0, (d − R/2) / (R/2), 1))`. Rejected: `max(R/4, R − d)`, which gives the same control 2.25px in a card's corner and 6px elsewhere; concentric up to `d = 2R`, which leaves a control in a card's padding at 5.6px instead of its 6px | Maintainer, 2026-12-05 | Concentric where the two curves read together, consistent where they do not, and continuous for every `r`. In Cirth: card bands 8px, segmented choice 4px, menu items 4.67px, controls in a card's padding 6px |
| A hovered button in C rises 1px and one shadow level, and settles 0.5px when pressed, although the movement shifts the target under the pointer | Maintainer, 2026-12-05 | Part of the chosen variant; spec 4 keeps it inside `prefers-reduced-motion: no-preference` |
| The defects found while building the target are fixed during this redesign, each by the spec or phase named in [Defects to fix](#defects-to-fix) | Maintainer, 2026-12-04 | They surfaced on the screen the direction is judged on |
| A badge fill blends with the surface it sits on, and its text keeps 4.5:1 on every surface that republishes it. Supersedes the clause "the same chip on every surface" of passive badges. On a surface tinted by a state, such as a selected row, the target mixes the badge into the card instead, provisionally: spec 3 decides on which surfaces the blend applies | Maintainer, 2026-12-04; the more recent decision wins over the older contract | A badge belongs to its card, notice or tinted canvas; green mixed into the accent tint turns grey; spec 3 measures all five families |
| A device with any coarse pointer is touch: 44px targets and field text of 16px or more, both under `any-pointer: coarse`. Rejected: `pointer: coarse` for the targets with `any-pointer` for the text, which left a laptop with a touch screen with 38px fields beside 36px buttons | Maintainer, 2026-12-06 | One media condition; a touch laptop gets touch sizes, and `(pointer: fine) and (any-pointer: coarse)` can single it out later |
| One release carries the whole direction | Maintainer, 2026-12-06 | One migration for consumers |
| Every application pattern that CSS can carry and that degrades well enters the core, each after its scope review | Maintainer, 2026-12-06 | Spec 10 |
| The editorial layer is decided last: one editorial preset first, then Material and Metro | Maintainer, 2026-12-06 | Spec 5 keeps the token path open meanwhile |
| Popovers get one generic surface for popups, tooltips and toast-like messages, tinted by the message families `.success`, `.warning` and `.error` | Maintainer, 2026-12-07 | Spec 10 |
| Components whose value is a behavior that neither HTML nor the browser provides stay out of the core, as candidates for a planned add-on library of web components: the toast (timing, queueing, dismissal, announcement); tabs in any form, with or without links (panels that fold content in the page, selection state, arrow keys: an ARIA tablist); menus with roving focus (an ARIA menu); a combobox (filtering while typing, a listbox, keyboard and focus management; `<input list>` with `<datalist>` stays the native path in the core). Rejected: a CSS-only `.toast`, which would carry placement and an entrance without the behavior; `nav.tabs`, a bar of links that the horizontal navigation already draws, under a name that promises a panel switch. Pagination (links to pages, `aria-current`) and the skeleton (presentation of `aria-busy`) stay. Supersedes the persistent toast region decided earlier the same day | Maintainer, 2026-12-07 | Badges, notices, pagination and placeholders present information or a native state; Cirth ships CSS and no runtime |
| No dead space between the items of one control (a stacked navigation, menu rows, a pagination, a segmented choice): a gap the list keeps belongs to the item after it | Maintainer, 2026-12-07 | Spec 1 states the rule; specs 9 and 10 apply it (D18) |
| A dropdown whose rows are commands only takes a button trigger | Maintainer, 2026-12-07, confirming the proposal of spec 11 | Fix X1 |
| The dropdown built on `details` leaves the core: a choice is a native `select`, whose picker Cirth styles where the engine allows it (spec 10, brought forward), and a list of links or commands is a popover. X1 is withdrawn | Maintainer, 2026-12-12 | A disclosure presented as a select or a menu is not semantic ([dropdown removal](dropdown-removal.md)) |
| Running text and form fields take a measure on wide screens (`75ch`, `40rem`); tables and grids keep the full width | Maintainer, 2026-12-07 | Spec 5 |
| No visual spec before an approved visual target | Process, after November | November verified rules and produced little visible change; `.segmented` was corrected after five rounds |
| One spec per responsibility, eleven in all: ten for the direction and one for the independent fix X1, whose contract is observable. Rejected: one spec for everything (not reviewable); one spec per component (the formulas cross components) | Design | Matches the review roles and the order of dependencies |
| Superseded on 2026-12-06 by "the editorial layer is decided last". Was: the editorial mechanism is decided before layout. Rejected then: leaving it to the presets spec, which comes after layout has removed the rhythm | Design; superseded by the maintainer | The risk it guarded against is met by spec 5, which keeps the rhythm and the cap as tokens |
| Tabs belong to spec 9's scope review; spec 4 supplies motion tokens and patterns only. Rejected: tabs owned by the motion spec | Design | One owner per component |
| Release the whole direction in one breaking minor version. Rejected: one release per spec, because density without the new depth, or depth without the new density, matches neither 0.17 nor the target | Maintainer, 2026-12-06 | One migration for consumers |
| No alias for a renamed or removed token unless its spec argues a transition period. Rejected: a blanket alias layer | Design, proposed | One vocabulary to document; Upgrading carries the table instead |

## Acceptance

- [ ] The scope outcome follows native defaults, few composition primitives and application recipes; new core API is left to specs that demonstrate it.
- [x] `AGENTS.md`, `specs/README.md` and `.github/CONTRIBUTING.md` state the application direction (2026-12-04).
- [x] The maintainer has chosen a visual target variant (C, layered, 2026-12-04); this file records it with its measurements.
- [ ] Each defect in [Defects to fix](#defects-to-fix) is fixed by its owner, with a test or capture that failed before.
- [x] The editorial mechanism is decided, last; spec 5 exposes the tokens that keep the token-only path open. Decided 2026-12-18 (maintainer): the `.editorial` class in one opt-in stylesheet ([editorial layer](editorial-layer.md)).
- [ ] Each listed spec exists, cites the target, and carries its own scope review, ledger and migration (Drafts written 2026-12-06; reviews pending until checked).
- [x] `docs/src/pages/upgrading.md` lists every breaking change to a published contract with its migration from 0.17 (2026-12-23, Phase 4).
- [x] Homepage, About, Why Cirth and README describe the application use case (2026-12-23, Phase 4).
- [x] F1 and F2 are fixed; F3 is decided. F1 in `a9bf57f1d` (`tests/segmented.spec.js`), F2 in `207916bcf` (`tests/hidden-state.spec.js`), each with a test that failed before; F3 decided as a documented exception in `docs/src/styles/style.css` (status of 2026-12-07).

## Migration

The listed specs own the exact tables. What a 0.17 consumer should expect,
for contracts published in 0.17:

| Change | Spec | Who is affected | What to do |
| --- | --- | --- | --- |
| Interface and running text 16px to 14px; controls 44px to 36px (44px under `any-pointer: coarse`); table body rows 41px in 0.17.0, 49px on this branch, about 40px in the target; field text 16px to 14px without a coarse pointer, at least 16px where any coarse pointer exists | 1 | Everyone | Nothing for an application; a text site loads the editorial layer |
| Padding inside controls and navigation follows the text size (`em`, `lh`, `rem`); card insets 24px to 16px; two heading tokens added | 1 | Authors who set `--cirth-form-element-spacing-*` or `--cirth-nav-link-spacing-vertical` | Check the token table of spec 1 |
| Nested corners follow the parent's curve near it; the dropdown panel takes the container radius and a 4px padding | 2 | Everyone, visually | Nothing |
| Buttons, fields, switch thumbs and cards gain light, shadow and gradient; menus and popovers turn translucent; new elevation and material tokens; `--cirth-box-shadow` no longer flattens the dialog | 3 | Everyone, visually; authors who override the shadow tokens | A flat look is a token override; Metro keeps it |
| `--cirth-transition` and `--cirth-control-press-offset` change value; motion tokens by size and direction; overlays move visibly; hovered buttons rise; under reduced motion nothing Cirth declares moves and its overlays fade in 150ms instead of appearing at once | 4 | Authors who override those tokens; readers who ask for reduced motion | Map the override with the table of spec 4 |
| The flow steps tighten (group, section, chapter); the container cap becomes the full width; in a block container a `div` among blocks gets space and a card is a group away from the block beside it; choice options take a bottom margin (8px more after the last option in a fieldset or card); a form inside `search` is a row; text and fields take a measure on wide screens | 5 | Pages that rely on the rhythm or the 60rem cap | The editorial layer restores the rhythm and the cap |
| Section and chapter rhythm, 16px text and the 60rem cap leave the core defaults | 1, 5; restored by 6 | Text and marketing pages | Load the editorial layer |
| Plain is removed: `./presets/plain`, `./presets/plain.css` (through the wildcard export) and `dist/presets/plain*.css` stop resolving | 7 | Plain users | Copy Plain's declarations, including its `prefers-contrast: more` block; spec 7 gives the replacement |
| Material and Metro values change | 7 | Their users | The editorial version keeps the reading presentation |
| Classless builds take the application defaults; no module is removed | 8 | Classless users with hand-written text pages | Load the editorial layer |
| The current navigation item gains several signals and an edge bar; links that open a new tab gain an arrow | 9 | Everyone, visually; authors who draw their own new-tab icon | Remove the own icon |
| `kbd` becomes a keycap; the `select` picker is styled with a fine pointer; a busy region with placeholders loses its spinner | 10 | Everyone, visually | Nothing; `appearance: auto` restores the system picker |
| The dropdown is removed: `details.dropdown` renders as a disclosure, and six `--cirth-dropdown-*` and z-index tokens leave the CSS and the token export | [Dropdown removal](dropdown-removal.md) | Pages with a dropdown; themes that set its tokens | A `select` for a choice; a popover for a list of links or commands |
| Tokens change DTCG type or become `unrepresented` in `./tokens/light` and `./tokens/dark` | 1, 3, 4, 5 | Consumers of the token export | Each spec lists them |

API new on the branch (`.badge`, `.notice`, `.compact`, selected rows) is
new in the next release: it needs a scope review under the new direction,
not a migration from 0.17. Branch revisions of published API (the segmented
redesign, the table cell padding, the removal of `table.controls`) keep
their migration in their own specs; Upgrading states the net change from
0.17 once, combined with the rows above.

Visual baselines change with every implemented spec; they are regenerated
only when the maintainer asks.

## Open questions

1. **Which visual target?** Closed 2026-12-04: variant C, layered.
2. **One release or several?** Closed 2026-12-06: one release.
3. **Running text at 14px too?** Closed 2026-12-06: yes, running text is
   14px too; the editorial layer restores a reading size.
4. **Which application patterns enter the core?** Closed 2026-12-06: every
   pattern CSS can carry and that degrades well; spec 10 reviews each one.
   Tabs belong to spec 9, which leaves them out of the core (2026-12-07).
5. **Attribution in the package.** Closed 2026-12-04: specs copy no
   third-party code, so no new notice is needed; `NOTICE.md` keeps its
   existing attributions (Pico, Onest) and gains none.
6. ~~**Editorial versions as three presets or one layer?**~~ Moved to the
   end (2026-12-06); closed 2026-12-18 (maintainer): one layer, the class
   `.editorial` in an opt-in stylesheet, orthogonal to Material and Metro,
   which stay identity presets ([editorial layer](editorial-layer.md)).
7. **A device with both pointers.** Closed 2026-12-06: treated as touch;
   both sizes follow `any-pointer: coarse`.
8. **Nested radii.** Closed 2026-12-05: the rule recorded in Decisions;
   spec 2 implements it.
9. **Where the components left out are named.** Closed 2026-12-17
   (maintainer): Why Cirth lists the components Cirth does not ship
   (tabs, toasts, menus with roving focus, comboboxes, data grids), the
   behavior each needs, what to use instead, and the planned add-on
   library for the most used of them.
