# Component rhythm and card composition

| | |
| --- | --- |
| Issue | None yet: maintainer-requested aesthetic refinement |
| Status | Branch implementation in `392b87aca`; unreleased. Dated sections retain their historical implementation and verification state |
| Baseline | `171ac1052420ce7dce08a63606f3aea65d644f13` on `docs/recipes-page`, package `@cirthcss/cirth` 0.17.0 |
| Breaking | Yes when public spacing or card defaults change; enumerate the exact changes before implementation |
| Related | Documentation work plan; implementation prompt |

## Next direction, 2026-11-14

[Native defaults and API reduction](native-defaults-and-api-reduction.md)
selects the next contract. Preserve normal card geometry; the reduction draft
owns the dedicated table-card inset alignment and native command-footer
exception. This does not authorize a global card redesign or smaller text.

The implemented rules and acceptance below describe the existing candidate,
not approval of the next API. Historical Verified/Reported/Invalid evidence
retains its original scope; this edit changes no stylesheet.

Current scope, 2026-11-13: [Table presentation](table-presentation.md), implemented in the
working tree over `b75dec5cc` (uncommitted), gives table-only cards a
zero-inset body. It supersedes only their body-padding/band-margin
relations; the normal 24px body padding, media and mixed-content contracts
here remain in force for every other card.

Follow-up, 2026-11-05: card height in a `.grid`, the page introduction's
relation and the metadata/action patterns are specified in
[card collections and the page introduction](card-collections-and-page-intro.md).
The card geometry below is unchanged by it.

Improve the default composition of standalone cards and their internal
content without changing Cirth's palette. Existing semantic HTML should
produce deliberate groups and balanced insets with the distributed CSS alone.
The documentation receives its own reading hierarchy and page layout in a
separate workstream. This draft authorizes neither a replacement spacing
system nor a new global editorial heading scale.

## Contract

### Ownership

- A defect reproduced with the same HTML and only `dist/cirth.min.css`
  belongs to the library. Fix it in `src/**/*.scss`, not in docs overrides.
- The docs reading column, navigation layout, demo stage, source panel and
  home composition belong to the site. A problem in their geometry does not
  justify changing every consumer's component defaults.
- Example markup owns its particular composition. First correct misleading
  heading levels or missing semantic groups; do not add generic CSS to infer
  a product layout from arbitrary content. Record any genuine missing public
  capability separately before implementing it.

### Preserve the palette and public foundations

1. Preserve the baseline palette inputs, scales, status families, canvases,
   colour-role values and their derivation graph in both schemes and every
   preset. Do not desaturate the neutrals or replace the accent. Using an
   existing role in a different place must be documented as a component
   behavior change; it is not permission to retune that role's colour.
2. Preserve the semantic-first, classless and scoped modes, CSS-only package,
   browser floor, system font stacks, focus and disabled-state contracts.
3. Keep ordinary controls at least 44px high and the existing compact nav
   exception at 40px. Compactness comes first from grouping and layout.
4. Preserve public token names and author overrides. Do not introduce density
   classes, a new theme, a second spacing API or new interaction behavior as
   a shortcut for this work.
5. Keep the control/container radius relation and surface ordering. A card
   remains content on the raised level; overlay elevation remains distinct.

### Rhythm

The existing relation model in [container-owned-flow](container-owned-flow.md)
already provides line, element, group, section and chapter distances. Keep
that grammar, zero-specificity relation rules and container-owned gaps.
Do not declare it broken merely because a page feels poorly spaced.

For each library change, record a reproducible baseline, the affected
relation, a proposed value and the resulting measured distance. Check the
following relationships on isolated fixtures:

- A label-to-field or field-to-help distance is smaller than the distance to
  the next field group. Distinct fieldsets remain farther apart than fields
  within a fieldset. Compare visible gaps as well as CSS margins.
- A title and its supporting text form one group. A title introducing a new
  section is closer to that section than to preceding content. Header/footer
  titles do not inherit document-sized section margins.
- Stacked form groups and the same groups in a one-column `.grid` have the
  same separation within 1px. Layout gaps do not add to relation margins.
- First and last content align with their container's declared padding
  within 1px, with no accidental leading/trailing relation margin.

Do not change the root five-step values unless an isolated fixture shows
why a local component adjustment is insufficient. If those values or the
relation table must change, amend this draft with exact before/after values
and the affected consumers before editing source.

### Cards

Review a title/body card, a form card, and a card with direct header and footer
both outside the docs and inside its demo stage. A card must remain coherent
when either optional band is absent and when its text wraps.

- Header, body and footer content share an intentional inline alignment.
  Document any offset; a negative-margin bleed must stay synchronized with
  the public padding tokens.
- Distinguish related content from separate groups through spacing and type
  hierarchy. Do not make every internal heading large to compensate for an
  unclear layout.
- Compare the existing banded treatment with a lighter treatment using only
  the existing colour roles. Choose based on the card's composition in both
  schemes, not on the presence of more decoration. Record the chosen band,
  separator and inset behavior before changing it.
- Improve geometry and grouping before considering a shadow adjustment.
  Flatness is a reported design problem, not evidence that a shadow is absent.
  The default already has a contact shadow. Preserve its distinction from
  overlays and the presets' deliberate shadow choices.
- Token overrides for padding, surface, sectioning, radius and shadow keep
  working. The documented flush-card example remains usable; it must not
  produce negative padding, overflow or misaligned band corners.
- The same fixture renders with the same component geometry inside and
  outside docs. A site wrapper may position the fixture, but may not improve
  its internal padding, heading scale, borders or shadow.

## Evidence ledger

### Rendered diagnosis and selected contract, 2026-11-04

Before source implementation, `npm run lint && npm run build && npm run
check:dist && npm run docs:build` passed. The artifact is
`dist/cirth.min.css`, package 0.17.0, at the baseline SHA above with the
initial working-tree diff saved in `/private/tmp/cirth-refinement/initial.diff`.
Captures and computed measurements use Chromium 149.0.7827.55, Playwright,
1440×900, 390×900 and 320×900, both schemes. They live under
`/private/tmp/cirth-refinement/before/`; `measurements.json` records each
route, viewport, scheme and card geometry. These are current 0.17.0 captures,
not the historical v0.16 screenshots.

| Observed symptom | Owner | Measurement and decision |
| --- | --- | --- |
| Card bands feel compressed relative to their contents | Library | Body insets 20px, band block insets 12px. Use space-6 (24px) for both article padding tokens; bands become 16px vertically and 24px horizontally |
| A title band reads as a separate boxed row | Library | The direct header adds a 1px container edge. Remove that separator; retain its existing sectioning surface, bleed and radii. Keep the footer's 1px card-border separator to close the content before actions |
| The flush card already renders with zero band padding | Library, preserved behavior | The subtractive expression reaches −8px with zero tokens, but the browser uses 0px padding. Make the nonnegative contract explicit with `max(0px, …)`; this is not a newly discovered visible flush defect |
| Page title and section heading have little scale contrast | Documentation | Docs h1 is 28px against h2 at 24px, including the 1440px Card page. Give only direct reading-column titles a fluid 32–44px size |
| Small examples stretch across a reading-sized panel | Documentation | Card demo has 704px available at desktop. Use the existing narrow stage for this example and reduce the reading cap from 48rem to 44rem |
| The current card is different inside docs | Neither | Identical source and width produce identical padding, 24px leading and heights: 328/376/444px at 1440/390/320px. Preserve this boundary |

The isolated prototypes are `/private/tmp/cirth-refinement/prototype/`:
`geometry-*` retains both separators with the larger insets; `lighter-*`
removes the header separator. Both schemes and 390/1440px were captured.
Visual review selects the lighter header: the existing surface already
groups the title, while the footer still separates closing actions.
No shadow, radius, typography, global flow value or colour-role value changes.
No new token or selector API is introduced. Existing header background,
padding, radius and shadow overrides keep their meaning. Header/body/footer
inline content stays aligned on the same padding tokens. Selector changes
apply in all four builds, including classless-scoped.

The three open questions are resolved by this local geometry change, the
lighter header comparison and retention of the existing contact shadow.
Form relation and browser-suite results are recorded below when run; the
prototype is not evidence that those checks have passed.

`/private/tmp/cirth-refinement/relations.json` compares the original and new
`dist/cirth.min.css` in Chromium 149.0.7827.55, Firefox 151.0 and WebKit 26.5
at 1440×900, 390×900 and 320×900 in light/dark, using standards-mode fixtures
through `tests/helpers/render.js` (36 before/after cases).
All three measure the same before and after: title/description 8px,
label-line-box/field 8px, field/help 8px, next field group 16px, stacked/grid
field separation 16px, and fieldset separation 32px. The visible label ink
ends 10px before the field in Chromium/Firefox and 10.26px in WebKit;
controls remain 44px high. These relationships already satisfy the contract.
They do not justify changing the root five-step scale.

The Card example's actions are a separate markup finding: at 320px the
original inline buttons wrap with no vertical gap. The example now declares
the existing `.row` layout and `--cirth-row-min-column: 9rem`. This owns its
action grouping without changing arbitrary consumer buttons or adding a
docs component rule. Recipe markup remains unchanged.

Source observations below were reproduced on 2026-11-04 at the baseline SHA,
using `sed`, `cat` and `rg` via `exec_command`; Node was v24.18.0. They establish
what the source declares, not the computed styles of a built artifact. The
initial draft ran no browser, distribution or visual suite; the implementation
evidence above and below records the subsequent runs. Previous
specs retain their historical evidence, which was not re-run here.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The source already distinguishes five relationship distances | The five flow declarations and sibling relation rules are present | `src/theme/_styles.scss`, `src/content/_flow.scss`, baseline SHA above | Verified |
| The source gives ordinary articles 1.25rem padding and bands a different vertical inset | Article assigns `--cirth-space-5`; direct bands subtract `--cirth-space-2` from the vertical padding | `src/theme/_styles.scss`, `src/components/_card.scss`, baseline SHA above | Verified |
| Cards already have a contact-shadow declaration | Article reads `--cirth-card-box-shadow`, assigned through `raised-shadow()` | `src/components/_card.scss`, `src/theme/_dual.scss`, baseline SHA above | Verified |
| The source separates reading and demo line heights | `.docs-content` uses relaxed leading; `.docs-demo-preview` restores the saved library leading | `docs/src/styles/style.css`, baseline SHA above | Verified |
| Cirth has no relation-based spacing hierarchy | Inspection found the five-step model and explicit group/heading rules | `src/content/_flow.scss`, baseline SHA above; corrects the initial conversational hypothesis | Invalid |
| Cards feel flat and spacing mixes editorial and application rhythms | Maintainer's description in the design discussion, 2026-11-04 | Current task; not a rendered measurement | Reported |
| The proposed refinement improves the current built library and docs (initial draft) | No prototype or current before/after captures existed when this claim was recorded | Initial draft, before the rendered diagnosis above; retained as inherited evidence | Reported |
| The selected geometry and lighter header are present in the real artifact | Body padding 24px and band padding 16px; footer separator retained, header separator removed; the 8 prototype captures were visually reviewed before source implementation | `dist/cirth.min.css` 0.17.0, SHA-256 `a8d268b655bbc6db22f3e18b6597956744ad9e05d56c1545baa65e1d3fb790bc`, working tree on the baseline SHA; Chromium 149.0.7827.55; `/private/tmp/cirth-refinement/prototype/` and `after/` | Verified |
| The page hierarchy changes without enlarging distributed headings | Direct docs titles measure 44px at 1440px and 32px at 390/320px; native heading ladder stays unchanged; all six requested pages captured in both schemes and widths, plus 320px | `/private/tmp/cirth-refinement/after/measurements.json`, Chromium 149.0.7827.55; `tests/baseline-consistency.spec.js` final run | Verified |
| Card geometry agrees inside and outside docs | Identical current markup at the same available width gives 24px padding, 24px body leading, and equal 375/459/483px heights at 1440/390/320px; source action rows are included | `/private/tmp/cirth-refinement/comparison.json`, Chromium 149.0.7827.55; Card boundary tests pass in Chromium, Firefox and WebKit | Verified |
| Palette values and derivations are preserved | 120 named colour properties have identical declarations and resolved values for both schemes and all four themes (960 before/after comparisons). All 11 copied theme/preset source files except `_styles.scss` are byte-identical; that file changes only the two article padding defaults | `before/measurements.json`, `after/measurements.json`, `comparison.json`, `color-source-freeze.json` under `/private/tmp/cirth-refinement/`; `check:tokens` adds 717 default-theme colour comparisons across Chromium 149.0.7827.55, Firefox 151.0 and WebKit 26.5 | Verified |
| Component contracts survive the four selector builds and presets | 376 focused tests pass, including band/body alignment, zero/custom padding, long text, optional bands, native controls, surface levels and override behavior | `/private/tmp/cirth-refinement/library-tests.log`, Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5; real minified CSS and `tests/helpers/render.js` | Verified |
| Scoped card fixtures really exercise both schemes | An additional 12 tests force and assert `color-scheme` on the `.cirth` root, across all four builds and four themes. All pass. Eight isolated preset captures were reviewed in both schemes | `/private/tmp/cirth-refinement/flow-final.log`, `presets/review.png`; same final CSS and three browser versions above | Verified |
| The first full behavior run was green | It was not: 2,383 passed, 17 skipped, 10 failed. Nine failures expected the old wrapper shadow, viewport-sized hero or inline stage padding; one exposed Metro exceeding the comparator's 392px frame | `npm run check:behavior -- --workers=4`; `/private/tmp/cirth-refinement/behavior.log` | Invalid |
| All discovered behavior failures are resolved on the final build | The frame reserves 400px, updated tests retain real containment and spacing checks; 103 targeted tests pass across all three engines, including all Recipes tests and every page's 320px reflow. Another 13 pass after the final action-row minimum becomes 9rem | `/private/tmp/cirth-refinement/final-behavior.log`, `card-actions-tests.log`; the complete 2,410-test command was not repeated after these corrections | Verified |
| Stylesheet and documentation gates pass | Final lint, build, check:dist, check:size and docs:build pass; default CSS 17,393 bytes gzip against 17,500; scoped 17,649 against 17,750. Type checks and diff whitespace checks pass | Final 0.17.0 artifact above; `/private/tmp/cirth-refinement/final-build.log` contains docs output, terminal runs record the stylesheet gates | Verified |
| Accessibility audit introduces no new violations | `npm run check:a11y` passes across 127 pages × 4 themes × 3 modes, plus 3 open states per theme/mode, 5 shell-free specimens/state matrices and 5 surface matrices; the accessibility baseline is not changed | `/private/tmp/cirth-refinement/a11y.log`, final docs build, Chromium 149.0.7827.55 | Verified |
| The visual gate is green against the pre-existing local sets | It is not: 1,416 tests run, 122 skip, 670 fail for absent expected snapshots and 624 fail image comparisons. There are no other failure categories. The canonical pull kept all 12 already-modified local sets, downloading none | `npm run check:visual -- --update-snapshots=none --workers=12 --reporter=list,json`; `/private/tmp/cirth-refinement/visual-results.json` and `visual-summary.json`; Chromium, Firefox, WebKit, both schemes and widths | Invalid |
| Baseline storage is preserved | All 1,537 pre-run files retain their SHA-256; the tracked manifest stays unchanged at SHA-256 `8b546a156324d68cf36169e84dec623cfc5326fb39f35798097fbba126b9b3b0`. No snapshot update or upload was run | `/private/tmp/cirth-refinement/snapshot-hashes-before.json`, `visual-summary.json`; final tree comparison | Verified |

### Visual review and remaining gate

The current-artifact before/after review covers the six requested routes at
1440, 390 and 320px in light/dark, the isolated title/body and banded/form
cards, the 36 cross-browser form-relation captures, all eight preset cards
and all eight prototypes. Captures, measurements and links are indexed in
`/private/tmp/cirth-refinement/README.md`. The larger insets, aligned bands,
lighter header and explicit action row are deliberate; docs title scale,
reading width, section rhythm, source framing and hero geometry are local
site changes.

Historical snapshot comparison is a separate result. Reviewed examples
include reading pages, shell chrome, home scenes and preset/surface specimens;
their mismatches also include earlier branch changes such as the Recipes
header link, already present in the initial captures. The 624 comparisons
are not claimed to be 624 newly introduced or individually approved changes.
Missing expectations include Card and the Plain specimen in the pre-existing
local sets. This task does not replace those sets or assert a green visual
gate. Baseline reconciliation remains a separate, explicitly authorized task.

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Freeze the current palette | Maintainer instruction, 2026-11-04 | The requested work concerns spacing, cards and contextual density |
| Isolate component diagnosis from site composition | Existing demo-boundary contract | Consumers must receive component improvements without the docs stylesheet |
| Retain the relation model; measure its application first | Current source | Replacing an existing system would broaden the change without establishing the defect |
| Keep reading typography local to docs | Design | A page title and an application heading have different jobs |
| Rejected: fix demo cards with `.docs-* article` overrides | Existing contract | It would hide the published component's actual behavior |
| Rejected: make the entire library more spacious or more compact | Design | A single density adjustment cannot resolve relationships in different contexts |
| Rejected: larger shadows, rounder corners or more animation as the primary fix | Design | They do not establish internal grouping or a reading hierarchy |

## Acceptance

- [x] Capture the current `dist/cirth.min.css` with package version, source
      SHA, browser versions and viewport dimensions. Render identical HTML
      isolated and in docs before assigning each defect an owner.
- [x] Record the selected numerical tuning, token effects, band/separator
      behavior and exact contract changes here before source implementation.
- [x] Review title/body, form and banded cards with short and wrapping text;
      review equivalent stacked and grid form groups at 390px and 1440px,
      in light and dark. Check 320px reflow as well.
- [x] Verify the relation and padding conditions above within 1px through
      `tests/flow-spacing.spec.js` or a focused extension using
      `tests/helpers/render.js`. Retain the real production stylesheet.
- [x] Check all four selector builds (default, classless, scoped and
      classless-scoped) and Plain, Material and Metro. Preserve preset
      distinction, author overrides and modal/popover geometry.
- [x] Extend meaningful regressions in `tests/framework-specimen.spec.js`,
      `tests/baseline-consistency.spec.js` and `tests/docs-boundary.spec.js`
      where affected. Explain changes to old assertions by contract.
- [x] Compare palette declarations and resolved colour roles against the
      captured baseline; `check:tokens` alone is not a before/after freeze.
- [x] Run `npm run lint && npm run build && npm run check:dist`, then
      `npm run check:size`, `npm run check:tokens`, `npm run docs:build`,
      `npm run check:behavior`, `npm run check:a11y` and
      `npm run check:visual`, respecting shared-tree concurrency.
- [x] Inspect intentional visual differences. Baseline publication is a
      separate task requiring explicit authorization; do not push archives
      or change `tests/visual-baselines.json` for this implementation task.
- [x] Update `docs/src/pages/components/card.md` and relevant spacing/token
      documentation. Document any changed consumer defaults in
      `docs/src/pages/upgrading.md`; replace the migration placeholders below.
- [x] Record actual outcomes in this ledger. Source inspection, historical
      screenshots and successful numerical tests do not establish aesthetic
      improvement by themselves.

## Migration

| Consumer dependency | Selected migration |
| --- | --- |
| Default card padding | 20px → 24px in both axes (`space-5` → `space-6`). Set both `--cirth-block-spacing-*` tokens to `var(--cirth-space-5)` on the article to retain the previous geometry |
| Direct header/footer block insets | 12px → 16px by the existing padding-minus-space-2 relation, now clamped at zero. Explicit padding-token overrides still control the bleed and insets together |
| Header separator | 1px card-border → none. Restore with `article > header { border-bottom: var(--cirth-border-width) solid var(--cirth-card-border-color); }` |
| Footer separator, band surface and shadow | Unchanged; all existing public overrides remain supported |
| Global flow, palette, semantic markup and token names | Unchanged; no migration |

## Open questions

1. **Which distances fail in the current artifact?** Measure the isolated
   fixtures first. Close with before/after values and ownership. Keep global
   defaults unchanged if the defect is local to docs or to one component.
   Resolved: retain the five global steps and field relations; increase only
   article insets from 20 to 24px and band insets from 12 to 16px.
2. **Which card treatment best expresses grouping?** Compare current bands
   and a lighter treatment at fixed palette and radius. Close with chosen
   geometry, existing role usage and light/dark captures before source edits.
   Resolved: retain the existing sectioning surface on both bands and the
   footer separator; omit the header separator. The `lighter-*` comparison
   above records the choice before SCSS implementation.
3. **Does the contact shadow need tuning after geometry is corrected?**
   Default to retaining it. Close with a rendered comparison if changed;
   preserve shadow overrides and preset-specific flat treatments.
   Resolved: no shadow change. Larger insets and a lighter header establish
   the grouping without changing content elevation.

The implementation agent can settle these design questions from measurements
and visual comparisons within this scope. They are not additional approval
checkpoints. Append their resolution; retain rejected evidence and alternatives.

## Follow-up evidence: facts and recipe catalog, 2026-11-05

The maintainer's follow-up exposed site defects the first pass had left in
place. Why Cirth's four-item definition list occupied a three-column grid
whose separator background filled the empty tracks. The Recipes catalog
used transparent bordered list items, not native articles. Both therefore
belong to site composition. The facts become native tables, also on the
Accessibility guide; catalog bodies and preview stages use existing raised
and recessed roles, with separate title, description and metadata spacing.
No further library or recipe-source change is made. Numerical site choices
are recorded in the work plan.

Artifact: package 0.17.0 at the same base SHA and branch, plus the local
implementation recorded here. `dist/cirth.min.css` retains SHA-256
`a8d268b655bbc6db22f3e18b6597956744ad9e05d56c1545baa65e1d3fb790bc`
before and after this follow-up. Checks use a separate copy of the working
sources so the active docs dev server can continue running. Before/after
captures and logs are under `/private/tmp/cirth-refinement-2/`.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The initial article-padding change resolved the facts and catalog composition | It did not: facts used a grid with unoccupied tracks; catalog cards were transparent list items outside article styling | Maintainer follow-up; `before/why-cirth-1440-light.png`, `before/recipes-1440-light.png`; current source diagnosis | Invalid |
| Four facts remain associated with their labels at narrow widths | Native tables have captions, four two-cell rows and scoped row headers; tests cover both pages at 1440, 900, 390 and 320px across Chromium 149.0.7827.55, Firefox 151 and WebKit 26.5 | `tests/docs-stack.spec.js`; `behavior.log`, 136 focused tests pass | Verified |
| CSS zoom preserves native component styling in catalog thumbnails | Rejected prototype produced 18 parity failures for the card, form and table in both schemes across three engines; computed font and border values changed | `final-behavior.log`, 102 passes and 18 failures; prototype not shipped | Invalid |
| Final thumbnail placement preserves native component styling | Original scale transform retained; short previews centre and tall ones start at zero. Card, form and table computed styles match isolated copies under the real distributed CSS in both schemes | `tests/docs-boundary.spec.js`, `tests/docs-recipes.spec.js`; `final-behavior-2.log`, 123 tests pass across all three engines | Verified |
| Site revision leaves native Card and Vertical card pages unchanged | All six before/after PNG pairs for each control page are byte-identical at 1440, 390 and 320px in light/dark; compiled library hash above is identical | `before/`, `after/`; Chromium 149.0.7827.55 | Verified |
| Revised pages retain accessibility and reflow in shipped themes | 108 audits pass: Why Cirth, Accessibility and Recipes; 1440/390/320px; Default, Plain, Material and Metro; light/dark/forced colors; reduced motion enabled. No WCAG A/AA violation or page overflow; contrast rule omitted only in forced colors, matching the canonical audit | `a11y.cjs`, `a11y.json`; Chromium 149.0.7827.55. Targeted follow-up, not a repeated global audit | Verified |
| Final source passes stylesheet and docs checks | `npm run lint && npm run build && npm run check:dist && npm run docs:build` passes in the isolated copy; type, source parity, size and demo-boundary checks included; no palette declarations changed | Final local 0.17.0 source; terminal output, isolated workspace | Verified |
| Exported tokens match browser resolution | `npm run check:tokens` passes: 228 light and 229 dark tokens, 717 colour comparisons within ΔOklab 0.002 across Chromium 149.0.7827.55, Firefox 151 and WebKit 26.5 | `tokens.log`; final local 0.17.0 compiled artifact in the isolated workspace | Verified |
| The focused visual gate is green | It is not: 36 comparisons give 24 mismatches on Why Cirth and Accessibility and 12 missing Recipes expectations, with no other errors. Recipes was absent from the visual page list and is now included | `visual-results.json`, `visual.log`; three engines, light/dark, desktop/mobile; `--update-snapshots=none` | Invalid |
| Baselines remain untouched after the follow-up | All 1,537 original files retain their hashes, no new files appear, manifest SHA-256 stays `8b546a156324d68cf36169e84dec623cfc5326fb39f35798097fbba126b9b3b0`. The isolated comparison uses copies of 24 expectations | `preservation.json`; original baseline hash inventory from the first pass | Verified |

Visual review covers the changed site compositions in light/dark at all
three widths and the changed table regions in all three engines' visual
output. This does not reclassify unrelated historical differences as
approved changes. The palette freeze, public migration and remaining
historical visual gate from the first pass are unchanged. No branch switch,
commit, push, PR, release or baseline publication was performed.

## Native catalog correction, 2026-11-05

The maintainer requires the catalog cards themselves to be reproducible
without custom component CSS. The previous follow-up only proved that the
recipes inside the thumbnails were authentic. Its local list-item card
styling did not meet this broader requirement. That intermediate styling
has been replaced with native `article`, direct `header` and `footer`,
`h3`, `p` and `small`, arranged by the public `.grid`. Heading links use
the public `.contrast` class. No library default changes in this correction.
The new Card-page snippet `card-catalog.html` reproduces the structure with
an ordinary image and no custom CSS. Technical thumbnail scaling, filtering
and page chrome remain site responsibilities.

Artifact: the same 0.17.0 base SHA, current local sources, unchanged compiled
library hash recorded above. Further evidence is stored under
`/private/tmp/cirth-refinement-native/`.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The previous thumbnail parity checks proved the whole catalog card was library-only | They excluded the surrounding list item and its custom body rules. Those rules have now been removed, rather than copied into the library | Previous follow-up artifact; maintainer clarification; source diff for `style.css` and `recipes/index.njk` | Invalid |
| The final catalog and copyable card use native Cirth appearance and flow | New parity cases include outer articles, bands, body and metadata, plus catalog margins, display and gaps. All 135 final boundary/Recipes tests pass across Chromium 149.0.7827.55, Firefox 151 and WebKit 26.5 | `final-behavior.log`; `tests/docs-boundary.spec.js` | Verified |
| The first native-card run passed without failures | 134 passed, one unchanged home-state check timed out in Firefox at 30s. It was rerun as part of the complete 135-test focused command at two workers, which passes | `behavior.log`, `final-behavior.log` | Invalid |
| Static tooling rejects local catalog appearance overrides | Temporary fixtures for article padding and heading font-size fail the guard; the filter's display rule passes. The real source passes lint and docs build | `guard.json`; `scripts/check-demo-boundary.js`; isolated source copy and terminal output | Verified |
| The first centred thumbnail grid fit every narrow frame | Its implicit minimum track exceeded the 238px frame in all three engines. A zero-minimum explicit track corrects it; no component style changed | `thumbnail-grid-prototype.log`, 30 pass and 3 geometry failures; superseded technical-stage prototype | Invalid |
| Final capped thumbnails preserve native appearance and fit their stage | A 64rem source cap keeps sparse-grid previews readable; short sources centre on both axes, tall ones start at the leading edge. All 33 affected parity/geometry tests pass after the explicit-track fix | `final-thumbnail-tests.log`; three engines, with geometry checked at 1440/390/320px | Verified |
| The copyable composition works without site CSS | Six standalone renders load only the copied `dist/cirth.min.css`, with no style element, style attribute or token override. Images load and no page overflows at 1440/390/320px in light/dark | `standalone/index.html`, `standalone/results.json`; Chromium 149.0.7827.55 | Verified |
| Final Card and Recipes pages retain accessibility and reflow | All 72 combinations pass: two pages, three widths, four themes, light/dark/forced colors, reduced motion enabled. No WCAG A/AA violations or document overflow; contrast omitted only in forced colors | `final-a11y.log`, `a11y.json`; Chromium 149.0.7827.55 | Verified |
| The native-card visual gate has expected images | Neither route has expectations in the original local sets: the focused 24-test command reports 24 missing snapshots, with no updates enabled | `visual-results.json`, `visual.log`; three engines, light/dark, desktop/mobile | Invalid |
| Library and baseline storage are preserved | The library and manifest retain their recorded hashes; all 1,537 original baseline files are unchanged and no new files appear | `preservation.json`; final source diff | Verified |

Final page captures and standalone renders have been visually reviewed in
light/dark at 1440, 390 and 320px. The artifact index is
`/private/tmp/cirth-refinement-native/README.md`. Final docs build, type and
static boundary checks pass. The full lint passed before the final
thumbnail-stage-only adjustment; the library checks recorded in the earlier
sections remain attached to the unchanged compiled library. No baseline
update, branch switch, commit, push, PR or release was performed.

## Media in the header band, 2026-11-07

A direct `header` that holds only an image, or a `figure` of one, framed the
image in the band: 16px of band colour above and below it and 24px at its
sides, measured over `dist/cirth.min.css` with the card-collections changes
at 1440px in Chromium 149.0.7827.55, light and dark. The independent UX
reviews of 2026-11-05 and 2026-11-06 read it as an unintended mat, most
visible in dark. Raised by the audit's follow-up list, not by a user report.

**Contract.** In every build, `article > header` whose only child is a
`figure` with an `img` or a `picture` among its children has no padding and
clips its overflow, so the image meets the card's top and side edges and
its top corners follow the card's inner corners (the radius less the
border). The image, or the picture and its image, is a block as wide as the
card, so no band shows below it. A `figcaption` keeps the card's inline
padding, in line with the text below. A bare `img` alone in the header (a
logo, an icon), an image inside a link, and a header with an image and
anything else keep the band's padding, so a small image is never stretched
across the card.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The image sat inside a mat of band colour | 17px from the card's top edge (border included), 25px from each side, 16px of band below | Probe over the artifact before this change, Chromium, light and dark | Verified |
| A media-only header now meets the card's edges in every build | Image at 0px from the inner top and side edges, no band below; caption aligned with the body text; an image beside a heading keeps the padding. Four builds, three engines | `tests/flow-spacing.spec.js`, "an image alone in a card's header meets the card's edges", RED before the change, 78 tests green after | Verified |
| The first rule suited every image alone in a header | It did not: an independent review found that it would stretch a small logo across the card and miss a `picture` or a linked image. The rule now takes a figure of an `img` or `picture`; the test adds a picture (bleeds), a bare logo and a linked image (keep the band), RED on the first rule | Same test, 300 library tests green in three engines after the change | Invalid |

| Decision | Basis | Rationale |
| --- | --- | --- |
| Full bleed for an image alone in the header | Design, after both reviews | The image belongs to the full card width; a mat the size of the band padding interrupts that composition |
| Rejected: equal padding on all four sides | Design | It keeps the mat, only even |
| Rejected: a class for bleeding media | Prompt | The markup already says it: a header that is only a figure of an image |
| A `figure` is required, a bare `img` is not enough | Independent CSS review, 2026-11-07 | A figure marks self-contained media; a bare image alone in a header is as often a logo or an icon, which must not grow to the card's width |

| If you | Then |
| --- | --- |
| Want the image framed by the band again | Put the image in the header without a `figure`, or wrap the figure in a `div`; or, in CSS that is not in a layer before `cirth`, `article > header { padding: max(0px, calc(var(--cirth-block-spacing-vertical) - var(--cirth-space-2))) var(--cirth-block-spacing-horizontal); }` |
