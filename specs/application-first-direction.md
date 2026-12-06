# Application-first direction

| | |
| --- | --- |
| Issue | Maintainer decisions of 2026-12-01 and 2026-12-04; [design review](../docs/app-direction-design-review.md) |
| Status | Draft, 2026-12-04. A framework: it changes no artifact. Each spec it lists carries its own contract, ledger and acceptance. Visual target chosen: variant C, layered (maintainer, 2026-12-04) |
| Baseline | `2b04d6433` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d80095743c643360643d8dc32557eb3ae1c3c931b004870dac18b9f4b1c38` |
| Breaking | 💥 Yes, through the specs it lists: density, flow and container, the display and serif tokens, depth, motion, navigation, presets (Plain removed), the classless builds and the token export. This file alone changes nothing |
| Related / supersedes | Proposes revisions, owned by the specs below, of contracts published in 0.17 and of contracts implemented only on this branch; the column "Revises" of [the specs](#the-specs) lists both groups. Nothing is superseded until the spec that replaces a clause is implemented |

This draft proposes that Cirth leave its double identity (documents and
applications) and target application interfaces: internal tools,
administration panels, MVPs, and screens written by backend developers and
AI agents. No release contains these changes yet. The nine specs below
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
spec demonstrates the need (a stack primitive, an application shell, the
editorial layer); **Out of scope** for behavior that needs a script.

Terms used below: the **visual target** is a reference screen built on
Cirth's artifact with provisional CSS, in two or three variants, from which
the maintainer chose one; the **nine specs**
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
| New defaults in the core, editorial presentation as a layer | The core serves the stated audience. The layer meets the same limit as the two rows above: rhythm and the reading cap are rules today. It works only if the core exposes them as tokens, or if a layer of rules is argued as an exception to the preset invariant (see the editorial mechanism below) | **Chosen**, with that condition |
| New component classes for every application pattern (tabs, toasts, skeletons) | Each needs the scope review of [specs/README.md](README.md#scope-and-api-review); a framework cannot demonstrate their need in bulk | Deferred to the listed specs or to recipes |

Costs this framework accepts, each priced in its own spec: every visual
baseline changes; existing text sites need the editorial layer; the
classless builds lose part of their document audience; tokens may change
meaning, type or presence (`--cirth-flow-*`, `--cirth-transition`,
`--cirth-duration-*`, `--cirth-ease-*`, `--cirth-container-max-width`,
`--cirth-display-font-size`, `--cirth-font-family-serif`), and with them
the DTCG export.

## Contract

This file promises nothing about the published artifact. It fixes the
target, the specs, their order and the migration strategy; each spec below
states the contract for its responsibility.

### Target

- **Density** (maintainer decision): interface text at 14px with a 20px
  line, controls 36px tall, table rows about 40px; 44px targets under
  `@media (pointer: coarse)`. WCAG 2.5.8 (AA) asks for 24px.
- **Field text** (proposed; spec 1 decides, open question 7): it follows
  the interface text with a fine pointer and stays at 16px or more where
  any coarse pointer exists (`any-pointer: coarse`), because below 16px
  iOS zooms into a focused field (`src/forms/_basics.scss`).
- **Visual target**: variant C, **layered**, chosen by the maintainer on
  2026-12-04 among those in `docs/audits/2026-12-04-visual-target/`
  (`target/common.css` with `target/layered.css`), with the corrections of
  the 2026-12-05 audit listed in that folder's README. It is the acceptance
  criterion of every spec below; each spec cites it and reports the
  measurements it reproduces. The sheets of variants A and B stay in the
  folder as history; their captures were removed (maintainer,
  2026-12-05). What C fixes, measured in Chromium 149 at 1440px after the
  2026-12-05 corrections (`captures/measures.json`):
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

### The editorial mechanism comes first

Whether the editorial versions are token-only presets (the core then
exposes as tokens the rhythm and the cap they restore) or a layer of rules
argued as an exception to the token-only invariant of `check:dist` is
decided before spec 5 is implemented, because spec 5 replaces sibling
rhythm and spec 6 moves it out. A layer of rules is a new kind of artifact:
it needs entries in `scripts/lib/dist-manifest.js`, its own `check:dist`
invariants, an order and weight inside the single `cirth` layer, scoped and
classless variants, and coverage in `check:prefix`, `check:exclusion`,
`check:package` and the exports. Spec 6 owns the decision; specs 5 and 7
depend on it.

### The specs

Slugs are proposals; a spec may choose its own. "Revises" names contracts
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
| 1 | `density-and-metrics` | Interface text size; `$control-block-size` (a Sass expression used in 13 places by design, `src/helpers/_metrics.scss`: price the selectors or a new token for 36px and 44px under `pointer: coarse`); control padding (vertical fixed, side optical); table rows; spacing inside components in `0.25em` steps, including `--cirth-flow-line`, which components use internally; round-end and icon spacing; badge geometry; segmented thresholds measured again, with DejaVu Sans | none | Published: [default theme refresh](default-theme-refresh.md), [nav-link target size](nav-link-target-size.md), [typographic roles](typographic-roles.md) (sizes), [table controls](table-controls.md) (44px fields in cells). Branch †: [choice presentation and motion](choice-presentation-and-motion.md) (thresholds), [segmented row or column](segmented-row-or-column.md), [table presentation](table-presentation.md), [compact tables](compact-tables.md) (`.compact` at 37px against default rows near 40px: one opt-in per responsibility), [selected table rows](selected-table-rows.md), [sortable table headers](sortable-table-headers.md), [table code cells](table-code-cells.md), [passive badges](passive-badges.md) (geometry) |
| 2 | `concentric-radii` | The nested radius rule (Decisions, 2026-12-05) applied where the structure puts a child against its parent's corner (bands, tracks, menu items, joined groups, flush media), never to every child of a container; radii of controls in `em` evaluated | 1 | Published: [radius relations](radius-relations.md). Branch †: choice presentation and motion (`$chosen-radius`) |
| 3 | `depth-and-light` | Raised and recessed materials; contrast thresholds for fills and edges (a selected control holds 3:1 against its surface, by fill or by edge); state tones; bevel light; at least four elevation levels; inset fields; focus halo; dark-scheme rules; translucency; the danger weighted like the brand. Badge fill blended with its surface (the 2026-12-04 decision below), which needs: the contract of `--cirth-surface` once surfaces carry gradients or translucency (which opaque color stands for the surface); the list of painted surfaces that must republish it (today striped rows, the hovered dropdown item, the segmented track and code blocks paint without republishing); the text and edge contrast of all five badge families on every surface that republishes, including a notice of the same family and a selected row | 1, 2 | Published: [surface and edge model](surface-and-edge-model.md), [surface depth](surface-depth.md), [dark elevation shadow](dark-elevation-shadow.md), [control emphasis](control-emphasis.md). Branch †: [passive badges](passive-badges.md) (fills, and the clause "the same chip on every surface"), [page notices](page-notices.md) (surfaces) |
| 4 | `motion-system` | Duration and easing tokens by size and direction; overlay spring and animated exit; control hover and press; focus arrival; notices; accordion; the glider as a pattern that segmented and navigation reuse; reduced motion as substitution. Spec 4 applies its patterns to overlays, controls, the accordion and notices; segmented and navigation adopt the glider through specs 1 and 9 | 1, 3 | Published: [default theme refresh](default-theme-refresh.md) (motion), the module `src/utilities/_reduce-motion.scss` (it zeroes every transition) and the `check:dist` invariant that a named duration moves only inside `prefers-reduced-motion: no-preference`. Branch †: [choice presentation and motion](choice-presentation-and-motion.md) (motion clauses and the reason for that invariant) |
| 5 | `application-layout` | A stack primitive (gap owned by the container), an application shell or its recipe, a fluid container for screens, the space after a `div` (0px today, by design of `src/content/_flow.scss`, measured as a problem by the design review), side-by-side form labels | 1, the editorial mechanism | Published: [container-owned flow](container-owned-flow.md), [grid and row](grid-and-row.md). Branch †: [card collections](card-collections-and-page-intro.md), [component rhythm](component-rhythm-and-card-composition.md), [natural-width actions](natural-width-actions.md), [page notices](page-notices.md) (flow) |
| 6 | `editorial-demotion` | The editorial mechanism (above); what leaves the core defaults (section and chapter rhythm, the 60rem cap of `.container` and of the classless landmarks); what happens to the display and serif tokens that no element reads by default; how the editorial layer restores the reading presentation | 1 | Published: [typographic roles](typographic-roles.md), [default theme refresh](default-theme-refresh.md) (headings), [container-owned flow](container-owned-flow.md) |
| 7 | `presets` | Material and Metro for applications (after 1 to 5); Plain removed with its migration; editorial versions (after 6), as presets or one layer combinable with the three themes; `package.json`, exports, bundle manifest, `check:prefix`, `check:tokens`, `check:consumer` (it pins `./presets/plain`), the docs preset picker | 1 to 5; 6 for the editorial versions | Published: [material preset](material-preset.md), [metro preset](metro-preset.md) |
| 8 | `classless-builds` | Which classless modules are editorial and how they change, under the criterion "forms, tables, dialogs and navigation without classes" | 5, 6 | The module list in `src/cirth.classless.scss` |
| 9 | `navigation-and-links` | Whether tabs exist in the core, under the scope review (a tab joined to its panel like a folder; tabs that overflow their row, which fade at the edge that continues instead of showing a scroll bar); the current item with several signals and an edge bar that survives forced colors; the edge bar and a guide rail (a line along the vertical list that marks the levels) for vertical navigation, other markers as recipes; whether a dropdown presents command buttons as menu items, under the scope review (today it styles links only); the glider applied to navigation; the new-tab arrow that never wraps alone and stays out of the accessible name | 1, 3, 4 | Published: [nav-link target size](nav-link-target-size.md), [stacked nav disclosure](stacked-nav-disclosure.md) |

Implementation order: density, radii, depth and light, motion, the
editorial mechanism (spec 6's decision), layout, navigation and links,
application presets, removal of Plain, editorial demotion with the
editorial presets, classless. If the direction ships in several releases
(open question 2), a release between layout and editorial demotion would
leave text sites without their rhythm; that order then needs a transition.

Independent of this order: F1 (`aria-invalid` hidden by `.segmented`) and
F2 (`embed[hidden].card` paints the card) from the
[follow-up audit](../docs/interaction-and-motion-follow-up-audit.md) are
fixed as bugs; F3 (overview card heights on mobile) is decided.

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
`f32d8009…4b1c38`, identical to the hash recorded in the
[follow-up audit](../docs/interaction-and-motion-follow-up-audit.md).
Engines: Playwright 1.61.1 with Chromium 149.0.7827.55, Firefox 151.0,
WebKit 26.5, macOS, viewport 1440 × 900, 2026-12-04. The measuring script
is kept with the visual target
(`docs/audits/2026-12-04-visual-target/tools/measure-current.cjs`).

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
| Under `prefers-reduced-motion: reduce` every transition is zeroed, except on `[aria-busy="true"]` | `src/utilities/_reduce-motion.scss` sets `transition-duration` and `--cirth-transition` to the instant duration on every other element and pseudo-element | Source at `2b04d6433` | Verified by reading; not run here |
| Buttons and fields have no shadow; a card has one contact layer at 6% | Button `0 0 0 0` transparent, input `none`, card `0 1px 2px` at 6% | Three engines | Verified |
| Overlays enter with 4px and `scale(0.99)` | `translateY(calc(var(--cirth-space-1) * -1)) scale(0.99)` in `src/components/_popover.scss:63` and `_dropdown.scss:182`; the dialog moves only (`_modal.scss:49`) | Source at `2b04d6433` | Verified |
| Button, hover and switch-thumb shadows are reset on purpose | `src/theme/_light.scss:156-157,181`, `_dark.scss:152-153,175` | Source at `2b04d6433` | Verified |
| Painting containers republish their level in `--cirth-surface` | Rebound in the card, its bands, the notice, the popover, the dropdown and the selected table row (`_table.scss:384-398`) | `grep` of `src/` at `2b04d6433` | Verified for those six rules |
| Every painted surface republishes `--cirth-surface` | Striped rows, the hovered dropdown item, the segmented track and code blocks paint without rebinding it | Same source | Invalid: the claim was first written as "every painting container" |
| Badges blend with `--cirth-surface-raised`, not with the surface they sit on, so primary badge text keeps 4.5:1 on a notice; the status families use opaque `-surface` fills | `src/components/_badge.scss:44-120` | Source at `2b04d6433` | Verified; the badge-blend decision changes all five families |
| Mixing the badge tint into `--cirth-surface` loses 4.5:1 | Primary text 4.46:1 in Plain light at a 12% tint | [Passive badges](passive-badges.md), its ledger, where the row is Invalid for the mix | Reported; spec 3 re-measures it |
| `.badge` and `.notice` are not in 0.17.0 | `git ls-tree v0.17.0 src/components/` lists neither file | Tag `v0.17.0` | Verified |
| In 0.17.0 text is 16px, controls 44px, a nav link 42px, a table body row 41px, the transition token 200ms | Same fixture and script as above on `dist/cirth.min.css` built from the source of tag `v0.17.0` with this tree's `node_modules`, SHA-256 `7f9dc36e…d1e0e9` | Three engines, same versions | Verified for that build; not compared with the npm tarball |
| These motion amplitudes are imperceptible on a 400px panel | Frame strips of 2026-12-01 | [Design review](../docs/app-direction-design-review.md) | Reported |
| `lh`, `cap`, trigonometric functions and `pi`, `@property`, `linear()`, relative oklch colors, `color-mix()`, `@starting-style` and `transition-behavior: allow-discrete` are at or under the floor | Recalled compatibility data, not read from BCD in this change | Not reproduced | Reported |
| `round()` arrived in Chromium 125, after the floor's 123 | Same source | Not reproduced | Reported; spec 1 needs a fallback or an enhancement |
| The `overlay` property exists only in Chromium; anchor positioning, scroll-driven animations and `interpolate-size` are newer than the floor in at least one engine | Same source | Not reproduced | Reported; specs 4 and 9 treat them as enhancements |
| `::details-content` is already used as an enhancement | `src/components/_accordion.scss:143-160` | Source at `2b04d6433` | Verified |
| The variant C values in Target, after the 2026-12-05 corrections | `docs/audits/2026-12-04-visual-target/captures/measures.json` and `captures/motion/*.json`, on `dist/cirth.css` from the source of `2b04d6433` plus `target/common.css` and `target/layered.css`, DPR 2; dark through `data-theme` only; label contrast read on the painted pixels of the text box; durations as configured, read from the running animations; measurements reproduced identically from a clean copy on 2026-12-05 | Chromium 149.0.7827.55 | Verified in Chromium only; Firefox and WebKit not measured |
| `prefers-reduced-transparency`, used by the target's opaque fallback, is supported in every engine of the floor | Recalled compatibility data; likely missing in at least one engine | Not reproduced | Reported; spec 3 states the fallback |
| `aria-label="Breadcrumb"` not styling a breadcrumb is a defect | The match is exact and case-sensitive by contract ([localizable breadcrumbs](localizable-breadcrumbs.md)): `.breadcrumb` is the localizable path, and the target uses it | `src/components/_nav.scss`, the spec | Invalid: first recorded as a defect; it is the contract |

## Defects to fix

Found while building and reviewing the visual target, and fixed during
this redesign (maintainer, 2026-12-04). D1 to D8 are in the artifact today
(`dist/cirth.min.css` `f32d8009…`); D9 and D10 appear only at the new
density; D11 is in the documentation. A bug with an obvious contract is
fixed on its own, like F1 and F2; the others land with the spec named.

| ID | Defect | Evidence | Owner |
| --- | --- | --- | --- |
| D1 | In the dark scheme a checked checkbox or switch reads 2.17:1 against a card, with fill and edge of the same color; a selected control should hold 3:1 by fill or by edge. A radio follows the same rule; it was not measured | Measured on the `current` page (today's library) of the visual target, Chromium 149 (`captures/measures.json`); variant C, with the edge in the accent's text role, gives 6.14:1 | Spec 3 |
| D2 | In forced colors a checked and disabled checkbox or radio loses its mark. For the checkbox, `:disabled::before` has the same specificity as the forced-colors rule and comes after it; for the radio, `[type="radio"]:disabled::before` is more specific than the forced-colors block nested in `[type="radio"]::before`. Either way an author color replaces `CanvasText` | Emulated in Chromium 149 (`captures/states/current-forced.png`); `src/forms/_checkbox-radio-switch.scss` | Bug fix, before spec 3 |
| D3 | In forced colors every link of a stacked navigation shows its transparent inline-start border, and the current item its transparent bottom border, so the current item's bar is not the only one. The horizontal navigation already repaints its transparent border with `Canvas` | Emulated in Chromium 149 (`captures/forced/current-forced-1440.png`); `src/components/_nav.scss` | Bug fix, before spec 9 |
| D4 | A `details.dropdown` menu animates only on its first opening; closed and reopened, it appears without a transition | Three openings in one page, Chromium 149, on the `current` page and in the target | Spec 4 |
| D5 | The user agent's `::backdrop` (10% black) appears at once beneath the dim that Cirth fades on the dialog, so the first frame of every opening is already grey | Frame 0 of the dialog sequences, Chromium 149 | Spec 4 |
| D6 | A card's top and bottom bands take the card radius instead of the radius minus the edge | `src/components/_card.scss` | Spec 2 |
| D7 | Sibling rhythm gives every choice label after the first an 8px top margin even inside a grid, so the grid's first item sits 8px above the rest of its row. The same rule, in a form, would space choice labels outside a fieldset like fields | `states.html` (grid of labels) with the library of today, Chromium 149: label tops 49, 57, 57, 57px, margins 0 and 8px | Spec 5 |
| D8 | The dialog's close button is centred on a line as tall as the control text, not on the title's line box: 5.5px above the title's centre (title line 27px) | Dialog of the `current` page, Chromium 149: close button centre 370px, title centre 375.5px | Spec 1 |
| D9 | At the new density, a badge `inline-block` as tall as the line adds 1px to a table row through baseline alignment | Row 41px instead of 40px in the target until aligned | Spec 1 |
| D10 | At the new density, the label of a selection cell, which takes the control height, would grow a row to 64px | Target measurement before the fix | Spec 1 |
| D11 | The Modal page's fallback for button commands writes `requestClose?.() ?? close()`; `requestClose()` returns `undefined`, so `request-close` always closes | `docs/src/pages/components/modal.md`, read; not run in a browser that has `requestClose` without commands | Documentation phase |

F1, F2 and F3 of the [follow-up audit](../docs/interaction-and-motion-follow-up-audit.md)
keep the order given under [The specs](#the-specs). Two observations first
recorded here are not defects: the case-sensitive breadcrumb label is the
contract (ledger, Invalid row), and a dropdown of command buttons, with a
trigger drawn as a field, is a scope question for spec 9. A badge mixed
into a tinted surface loses its hue (green on the accent tint of a
selected row turns grey): spec 3 states on which surfaces the blend
applies.

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Cirth targets application interfaces | Maintainer, 2026-12-01 | The value of "CSS for the HTML you already write" is greatest for forms, tables and dialogs |
| 14px text, 36px controls, about 40px rows, 44px under `pointer: coarse` | Maintainer, 2026-12-01 | Application density; 44px stays where coarse pointers need it |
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
| Field text follows the 14px interface text with a fine pointer and stays at 16px or more where any coarse pointer exists | Design, proposed, from the maintainer's density decision and Cirth's iOS zoom floor (`src/forms/_basics.scss`) | The density decision already sizes for touch under a coarse pointer; below 16px iOS zooms into a focused field. On a device with both pointers a field is 38px with 16px text beside 36px buttons: spec 1 resolves it (open question 7) |
| No visual spec before an approved visual target | Process, after November | November verified rules and produced little visible change; `.segmented` was corrected after five rounds |
| One spec per responsibility, nine in all. Rejected: one spec for everything (not reviewable); one spec per component (the formulas cross components) | Design | Matches the review roles and the order of dependencies |
| The editorial mechanism is decided before layout. Rejected: leaving it to the presets spec, which comes after layout has removed the rhythm | Design | Otherwise a token-only editorial layer may become impossible before anyone decides |
| Tabs belong to spec 9's scope review; spec 4 supplies motion tokens and patterns only. Rejected: tabs owned by the motion spec | Design | One owner per component |
| Release the whole direction in one breaking minor version. Rejected: one release per spec, because density without the new depth, or depth without the new density, matches neither 0.17 nor the target | Design, proposed | One migration for consumers; open question 2 |
| No alias for a renamed or removed token unless its spec argues a transition period. Rejected: a blanket alias layer | Design, proposed | One vocabulary to document; Upgrading carries the table instead |

## Acceptance

- [ ] The scope outcome follows native defaults, few composition primitives and application recipes; new core API is left to specs that demonstrate it.
- [x] `AGENTS.md`, `specs/README.md` and `.github/CONTRIBUTING.md` state the application direction (2026-12-04).
- [x] The maintainer has chosen a visual target variant (C, layered, 2026-12-04); this file records it with its measurements.
- [ ] Each defect in [Defects to fix](#defects-to-fix) is fixed by its owner, with a test or capture that failed before.
- [ ] The editorial mechanism is decided before spec 5 is implemented.
- [ ] Each of the nine specs exists, cites the target, and carries its own scope review, ledger and migration.
- [ ] `docs/src/pages/upgrading.md` lists every breaking change to a published contract with its migration from 0.17.
- [ ] Homepage, About, Why Cirth and README describe the application use case.
- [ ] F1 and F2 are fixed; F3 is decided.

## Migration

The listed specs own the exact tables. What a 0.17 consumer should expect,
for contracts published in 0.17:

| Change | Spec | Who is affected | What to do |
| --- | --- | --- | --- |
| Interface text 16px to 14px; controls 44px to 36px (44px under `pointer: coarse`); table body rows 41px in 0.17.0, 49px on this branch, about 40px in the target; field text 16px to 14px with a fine pointer, at least 16px where any coarse pointer exists (proposed) | 1 | Everyone | Nothing for an application; a text site loads the editorial layer |
| Padding and gaps inside components follow the text size in `em` | 1 | Authors who set `--cirth-form-element-spacing-*` or `--cirth-flow-line` | Check the token table of spec 1 |
| Nested radii become concentric | 2 | Everyone, visually | Nothing |
| Buttons, fields, switch thumbs and cards gain light, shadow and gradient; new elevation tokens | 3 | Everyone, visually; authors who override the shadow tokens | A flat look is a token override; Metro keeps it |
| `--cirth-transition`, `--cirth-duration-*` and `--cirth-ease-*` change meaning or give way to tokens by size and direction; overlays move visibly; reduced motion keeps short fades instead of none | 4 | Authors who override those tokens; readers who ask for reduced motion | Map the override with the table of spec 4 |
| Flow between siblings becomes gap owned by containers; screens get a fluid container | 5 | Pages that rely on sibling rhythm or the 60rem cap | The editorial layer restores the rhythm and the cap |
| Section and chapter rhythm and the 60rem cap leave the core defaults | 6 | Text and marketing pages | Load the editorial layer |
| `--cirth-display-font-size` and `--cirth-font-family-serif` (read by no element by default) may move or go | 6 | Authors who reference them | Check the token table of spec 6 |
| Plain is removed: `./presets/plain`, `./presets/plain.css` (through the wildcard export) and `dist/presets/plain*.css` stop resolving | 7 | Plain users | Copy Plain's declarations, including its `prefers-contrast: more` block; spec 7 gives the replacement |
| Material and Metro values change | 7 | Their users | The editorial version keeps the reading presentation |
| Classless modules change where they serve only documents | 8 | Classless users with hand-written text pages | Spec 8 names the modules and the editorial path |
| The current navigation item gains several signals and an edge bar | 9 | Everyone, visually | Nothing |
| Tokens change DTCG type or become `unrepresented` in `./tokens/light` and `./tokens/dark` | 1, 3, 4 | Consumers of the token export | Each spec lists them |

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
2. **One release or several?** This file proposes one breaking minor
   version for the whole direction. The maintainer decides.
3. **Running text at 14px too?** Body text in a card or a dialog reads the
   same size as the controls in application interfaces; a text container
   may keep 16px. Spec 1 decides with the target.
4. **Which application patterns enter the core?** Notifications, empty
   states, skeletons, avatars, `kbd` and pagination each need the scope
   review; some stay recipes. Tabs belong to spec 9.
5. **Attribution in the package.** Closed 2026-12-04: specs copy no
   third-party code, so no new notice is needed; `NOTICE.md` keeps its
   existing attributions (Pico, Onest) and gains none.
6. **Editorial versions as three presets or one layer?** Spec 6 decides
   the mechanism, spec 7 the packaging; the result must be equivalent and
   documented for each theme.
7. **A device with both pointers.** Field text follows `any-pointer`,
   control height follows `pointer`: with a mouse and a touch screen a
   field is 38px with 16px text beside 36px buttons. Spec 1 aligns the two
   media conditions or accepts the difference.
8. **Nested radii.** Closed 2026-12-05: the rule recorded in Decisions;
   spec 2 implements it.
