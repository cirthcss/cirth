# Library and documentation design refinement

Status: implemented and checked locally, revised 2026-11-05; historical visual gate
remains red. Baseline:
`171ac1052420ce7dce08a63606f3aea65d644f13` on `docs/recipes-page`, Cirth 0.17.0.
Implementation and verification are recorded below as they are completed.

The maintainer wants better spacing, more deliberate cards, and a clear
distinction between reading and application density. The palette stays.
The public contract is in
[component rhythm and card composition](../specs/component-rhythm-and-card-composition.md).
This plan covers site-only work without treating documentation styling as
a public library specification. The [implementation prompt](prompts/design-refinement.md)
starts the work.

## Ownership map

These are inspection targets, not a claim that each one is a confirmed bug.

| Symptom | Owner | Source entry point | Verification |
| --- | --- | --- | --- |
| Card silhouette, body padding and direct header/footer treatment | Library | `src/components/_card.scss`, `src/theme/_styles.scss` | Same HTML with distributed CSS alone |
| Title/supporting-text and field/help/group relationships inside standard components | Library, if reproduced in isolation | `src/content/_flow.scss`, `src/content/_typography.scss`, `src/forms/_basics.scss` | Stacked/grid and wrapping fixtures |
| Global flow distances | Library, only with cross-context evidence | `src/theme/_styles.scss`, `src/content/_flow.scss` | Reading, form, card and layout fixtures |
| Page title too close in scale to section headings | Docs | `docs/src/styles/style.css`, Content column | Page hierarchy, excluding live examples |
| Reading width, space between sections and repeated heading rules | Docs | `docs/src/styles/style.css`, Layout and Content column | Reference and long guide pages |
| Sidebar, outline and header density relative to prose | Docs | `docs/src/styles/style.css`, Index tree, Header, Page outline | Navigation, keyboard focus and responsive shell |
| Excess empty area around a small example | Docs | `.docs-demo`, `.docs-demo-preview`, `.docs-demo-narrow` | Stage geometry versus untouched example |
| Repeated framing around preview and code | Docs | Live examples and Prose and code sections | Preview/source hierarchy and boundary checks |
| Hero composition and mismatch between presentation and actual components | Docs | `docs/src/styles/home.css`, `docs/src/_includes/home.njk` | Authentic specimens, both schemes and widths |
| A specific recipe's content arrangement | Example markup | `docs/src/content/demos/recipe-*.html` | Exact source/preview parity; shipped CSS only |

## Sequence

1. Read root and docs instructions, the linked draft, and the relevant
   sections of the existing flow, type, card/surface and radius specs.
   Check the current branch, dirty files and conflicting processes before
   builds or suites. Do not reset the tree or interrupt another session.
2. Build and capture the current artifact. Use the same semantic fixture
   outside docs and inside the demo stage. Record each symptom, owner,
   measured geometry and capture. Source declarations do not establish the
   browser's final distances.
3. Prototype the library changes in isolation. Compare current card bands
   with a lighter treatment while preserving palette inputs and derivations.
   Settle the draft's open questions and record exact tuning before editing
   `src/`. Keep this comparison separate from site layout experiments.
4. Implement component fixes in source and verify them before tuning docs.
   A docs selector may never compensate for a component defect inside a demo.
5. Give the reading column its own title hierarchy and vertical rhythm.
   Keep navigation compact and demos on the library's native type/spacing.
   Then refine the demo/source framing and home composition.
6. Recheck the same captures and fixtures. Update affected public docs,
   migration notes and evidence. Run the relevant repository checks and
   inspect intentional screenshot differences.

## Site design direction

- **Reading:** make the page title, introductory paragraph, section and
  subsection visibly distinguishable. Use proximity to bind a heading to
  its section and give new subjects a clear pause. Avoid a repeated rule
  above every heading when space and type already express the structure.
- **Navigation:** preserve a compact, scannable index and a clear current
  item. Its density is independent of the prose column; keep accessible
  targets, focus and sticky behavior.
- **Demonstrations:** the stage frames an authentic component without
  making it look stranded in empty space. Distinguish preview from code
  with restrained framing. Change stage width and padding, not the example's
  component styles.
- **Home:** use the same real components. Refine scale, alignment and the
  balance of text and specimen before adding effects. No new decorative
  animation, font, palette or visual identity is required.
- **Recipes:** maintain their exact-source and shipped-CSS-only contract.
  Do not expand this task into the pending complete-application work.

Choose and record the final docs title sizes, reading measure, section gaps
and stage insets after comparing real pages. Do not copy the library's global
heading ladder into every site role or enlarge that ladder to fix a docs H1.

## Acceptance and checks

- The ownership record identifies which observed defects were fixed in the
  library, site or example markup. Do not manufacture changes in every row.
- Use at least `/`, `/components/card/`, `/forms/text-inputs/`,
  `/content/typography/`, `/installation/vite/`, and `/recipes/` for visual
  review at 1440px and 390px in both schemes, plus 320px reflow. Verify these
  routes in current source before use.
- A library-only control fixture remains compact and usable while the docs
  reading hierarchy is more pronounced. No prose selector leaks into demos,
  shadow-root specimens or `/lab/` comparisons.
- Use direct-child prose selectors and existing public tokens. Add docs-only
  tokens only where a genuine site role needs one; do not make a parallel
  component styling system.
- Preserve search, theme/preset switching, responsive navigation, outline,
  copying, anchors, source parity, no-script behavior, reduced motion,
  forced colors and keyboard focus.
- Extend existing relevant tests rather than duplicating CSS declarations in
  assertions. Relevant suites include `flow-spacing`, `framework-specimen`,
  `baseline-consistency`, `docs-boundary`, `docs-stack`, `docs-navigation`,
  `docs-home`, `docs-recipes` and `accessibility-resilience`.
- Run the stylesheet checks required by the root instructions, the docs
  build, token/size checks, behavior, accessibility and visual suites as
  described in the public spec and [Contributions](src/pages/contributions.md).
  Broad suites share generated artifacts; run them sequentially after
  checking for other sessions. A passing check does not replace visual review.
- Intentional screenshot mismatches must be inspected and reported. Do not
  upload baselines or change their tracked manifest under this prompt.
  If local snapshot regeneration is needed to validate the intended result,
  inspect every changed image and report the unpublished local sets.
- Final report: changes grouped by owner, before/after capture locations,
  exact public default changes, palette preservation evidence, checks and
  unresolved failures. Do not report a visually changed suite as green until
  its actual result supports that claim.

Existing architecture references remain valid unless implementation changes
ownership, rendering or the asset pipeline. Update only affected entries in
`docs/ai-context/` if that happens. Frozen `docs/versions/`, release files,
generated outputs and unrelated work are outside this task.

## Selected site tuning, 2026-11-04

Current baseline captures are in `/private/tmp/cirth-refinement/before/`,
Chromium 149.0.7827.55, package 0.17.0 at the SHA above. Each of the six
acceptance routes was captured in light/dark at 1440, 390 and 320px.
The matching card source measures identically inside and outside docs.
The public library contract was resolved before the SCSS changes in the
linked spec. Its global flow, palette, type ladder, radii and shadows stay.

The site uses a 44rem reading cap (previously 48rem); direct prose and
showcase-intro h1 use
`clamp(2rem, 1.5rem + 1.5vw, 2.75rem)`, giving 32px at 390px and 44px at
1440px. Direct h2 starts a section at 40–48px, guides at 48–64px, with no
repeated top rule. The 24px h2 and 20px h3 sizes remain native Cirth sizes.
Lead paragraphs use 18px in references and guides. Sidebar and outline
targets use a 40px minimum; ordinary controls retain their 44px floor.

Demo insets become 16–24px, with the source band painted on the existing
canvas role to distinguish it from the recessed preview. Card uses the
existing 28rem narrow stage, without any article-specific docs rule. The
home hero gives more width to the specimen (the existing 33rem copy track
with a 48px maximum gap), keeps its display-title scale and two-line desktop
composition, loses the extra wrapper shadow, and uses content-driven height rather
than a full viewport minimum. Its real card and shadow-root specimens still
receive their entire component treatment from Cirth.

The preset comparator reserves 25rem (400px), previously 24.5rem (392px).
The larger card padding made Metro reach 393px in Firefox and 393.25px in
WebKit at 320/390px. The frame must fit the tallest authentic specimen so
preset selection does not shift its caption or subsequent sections. The
three-browser measurements are in
`/private/tmp/cirth-refinement/compare-frame.json`.

Initial-pass example ownership: no recipe composition defect was established, so recipe
markup stays intact. At 320px the Card example's inline actions wrap with no
vertical gap. Its footer now uses the published `.row` layout with the
existing `--cirth-row-min-column: 9rem` override. This is explicit example
grouping, not a new card behavior or docs component rule. The adopted listing
also matches the demo's existing longer description. Both markup changes
preserve source/preview parity.

## Verification outcome

The stylesheet, distribution, size, token and docs-build checks pass. The
full behavior run initially recorded 2,383 passes, 17 skips and 10 failures;
the three stale docs expectations and one comparator sizing defect were
resolved and verified in 103 final targeted tests. Another 13 tests pass for
the final action-row markup, and 12 verify card geometry with each scoped
root explicitly forced into light/dark. The full behavior command was not
repeated after those corrections.

The WCAG audit reports no new violations across 127 pages, four themes and
three modes plus interactive and isolated specimens. The visual command
ran all 1,416 tests: 122 skipped, 670 lacked expected snapshots and 624
differed from the available images. No other failure category occurred.
Those pre-existing local sets were already modified and incomplete; all
1,537 files and the tracked manifest remain unchanged. No snapshots were
regenerated or published. The visual gate is not green.

The current baseline and final captures, including the required six pages
at all three widths in both schemes, are indexed in
`/private/tmp/cirth-refinement/README.md`. The public spec records artifact
hashes, exact tuning, measured distances, palette preservation, review scope
and the historical-baseline limitation. Recipe source and Examples work were
preserved. No branch change, commit, push, PR or release was performed.

## Facts and recipe catalog revision, 2026-11-05

This intermediate catalog treatment is superseded by the native composition
below. Its checks remain evidence for that intermediate artifact.

The first pass did not resolve two site composition defects identified in
the maintainer's follow-up. Neither comes from the native article: the facts
are a definition-list grid and the catalog cards are list items. Increasing
the library article's padding cannot repair either structure.

Why Cirth and Accessibility each placed four facts in a three-column grid.
The separator background painted the two unused tracks as a solid grey
block. Both now use an ordinary Cirth table with a caption, four rows and
scoped row headers. The obsolete `.docs-facts` rules are removed. There is
no special table appearance rule.

The Recipes catalog previously used transparent, bordered tiles with one
8px gap for every relationship and four narrow columns at 1440px. The
catalog now uses the existing card background and shadow roles for the
body and the recessed surface for the thumbnail stage. Titles are 20px
with a 44px link target, descriptions retain body size, and contexts use
the 13px metadata role. Body padding is 16px above and 24px on the other
edges. A 24px grid gap and 20rem minimum track produce three approximately
389px cards at 1440px, while fitting one column at 390px and 320px.
Sections start 48px after the previous group, without another border.

The preview stage is 192px high. Its source remains at 250% width and
scale 0.4, with 32px source padding. A paint-only translation centres
short previews and leaves tall recipes at their leading edge. The stage
declares the recessed surface it paints. The static boundary check permits
that declaration on this exact wrapper; browser tests compare native card,
form and table thumbnails with the same HTML under the distributed CSS
alone. Recipe snippets and their standalone pages are unchanged.

A CSS `zoom` prototype was rejected because it changed computed border and
font values. Its failing parity checks are retained in the spec ledger.
The final implementation keeps the original transform, so the components
remain authentic even though the catalog arranges their presentation.

Verification used an isolated source copy at
`/private/tmp/cirth-refinement-2/workspace`, leaving the existing docs dev
server running. The before state already includes the first pass's library
changes. Thirty before and thirty final Chromium 149.0.7827.55 captures
cover Why Cirth, Accessibility, Recipes, Card and Vertical card at 1440,
390 and 320px in light/dark. All twelve control-page images are byte-for-byte
identical. The changed site compositions were reviewed at all three widths
in both schemes, including the changed table regions in Chromium, Firefox
and WebKit visual output. Paths and checks are indexed in
`/private/tmp/cirth-refinement-2/README.md`.

Final lint, build, distribution, token and docs-build checks pass. The initial
focused run passed 136 tests; after thumbnail centring, 123 final boundary
and Recipes tests pass across Chromium, Firefox and WebKit. The focused
WCAG/reflow audit passes all 108 combinations of three affected pages,
three widths, four themes and light/dark/forced-colors modes, with reduced
motion enabled. This is a targeted follow-up, not a repeat of the complete
behavior or accessibility audits recorded above.

The focused historical visual comparison has 24 image mismatches and 12
missing Recipes expectations, with no other failure category. Recipes is
now included in the visual page list. No snapshots were regenerated or
uploaded: all 1,537 original baseline files and their manifest retain their
hashes. The compiled library also retains its first-pass SHA-256
`a8d268b655bbc6db22f3e18b6597956744ad9e05d56c1545baa65e1d3fb790bc`.
No additional public default, palette or migration change is introduced by
this revision. The historical visual gate remains red.

## Native catalog composition, 2026-11-05

The maintainer clarified that the catalog cards themselves must be
reproducible with Cirth, without custom component CSS. The preceding revision
kept the recipes authentic but built their surrounding catalog tiles with
local appearance rules. That boundary was too narrow.

The catalog now places ordinary `article` elements in the public `.grid`.
Each article has a direct preview `header`, an `h3` with a public `.contrast`
link, a description and a metadata `footer` containing `small`. The library
supplies the surface, shadow, edge, radius, body and band padding, typography
and flow. The local card, copy, context and grid appearance rules are removed.
Default body padding is 24px, band padding 16px, h3 20px, small 14px and grid
gap 16px, all supplied by the existing library. There is no new library
default, token, class or migration requirement.

The docs still own page hierarchy, filtering and the technical thumbnail
stage. That stage remains 192px high, with 250% source width, scale 0.4 and
centring for short sources; its source inset is now 24px. The source is
capped at 64rem and centred horizontally on a zero-minimum grid track, so
a sparse native grid does not stretch the miniature to an unreadable width.
The public `.grid` still fills a row containing only one or two articles,
as its existing contract specifies. Those rules arrange
a miniature picture of the recipe, without styling the enclosing article
or components inside the picture.

The Card page includes `card-catalog.html`, a copyable version of the same
structure with an ordinary image instead of a scaled live recipe. It has
no style tag, style attribute or token override. The independent artifact
`/private/tmp/cirth-refinement-native/standalone/index.html` loads only the
current compiled `cirth.min.css` and uses `.container`, `.grid` and `.contrast`.
Site chrome and editorial page layout continue to use docs CSS; they are
not presented as library-only recipes.

The static boundary guard now covers both the catalog article itself and
its semantic children. A smoke check confirms it rejects local padding and
heading-font overrides while permitting the filter's `display: none`.
Browser parity now includes the outer catalog articles and the new copyable
demo, with extra margin/display/gap comparisons for the catalog. The first
run passed 134 tests with one Firefox timeout on an unchanged home state;
the final run at two workers passes all 135 tests across the three engines.
See `/private/tmp/cirth-refinement-native/final-behavior.log`.

Further captures and audit results for this final composition are indexed
in `/private/tmp/cirth-refinement-native/README.md`. Earlier screenshot and
test outcomes above remain scoped to their named artifacts.

After the thumbnail width cap, all 33 affected boundary and centring tests
pass across the three engines. The final 72 WCAG/reflow combinations for
Card and Recipes pass at 1440/390/320px, four themes and light/dark/forced
colors, with reduced motion enabled. Twelve final page captures and six
standalone CSS-only renders were reviewed in light/dark at all three widths.
No page overflows. Final docs build, type and static boundary checks pass;
lint passed before the last technical-stage adjustment.

The native-card visual command reports 24 missing expectations for Card
and Recipes, with snapshot updates disabled. There are no available expected
images for these routes in the original local sets. This is not a passing
visual gate. All 1,537 original baseline files and the tracked manifest are
unchanged, as is the compiled library hash.

## Composition and documentation consistency, 2026-11-05

Second intervention after the [UX/UI audit](design-audit-2026-11-05.md),
from [its prompt](prompts/composition-and-docs-consistency.md). Library
changes and their evidence are in
[card collections and the page introduction](../specs/card-collections-and-page-intro.md);
this section records the site and example side. Base and artifacts as in
that spec; checks run in an isolated copy of the sources while the
maintainer's dev server kept running.

**One source for preview and copied code (A2).** The demo shortcode always
prints the snippet in the source band, so copying it reproduces the
preview. The `open` option shows the band expanded. An HTML listing
written right after a demo no longer replaces the source: it becomes a
"Simplified pattern" excerpt above the full source, and a listing equal to
the snippet fails the build. Of the 49 listings the old mechanism adopted,
42 differed from their snippet. The 24 that duplicated the example (equal,
a subset, or different only in ids, URLs or wording) were removed in favour
of the open source band. The 24 that teach markup a static preview cannot
show (a dialog's trigger, a page-level `main.container`, fallback text,
real link destinations) remain as declared excerpts. Text inputs and
Typography, the audit's two cases, now show their full source; the Link
demo's visited-colour swatch, a site element, moved into the page's prose.
The modal demo stays a staged rendering, as its own source says.

**Versions and layout guidance (A3).** Installation and Delivery take the
pinned version from the same source as the SRI tooling
(`{{ release.version }}`); the link tags and hashes are unchanged. Text
inputs, Forms and Button point fields and action lines to Row; Grid stays
for collections.

**Card patterns (A5).** The Card page shows four compositions with no
custom CSS, `style` attribute or token override: title/description/link,
media with metadata in `<p><small>`, a form with help and a primary and
secondary action, and bands as real sections. The card demo loses its
`--cirth-row-min-column` attribute, now documented as an optional
adjustment. The Recipes catalog and the Article card recipe move a single
metadata line from a footer band to the body. The page compares natural,
extended and stacked actions with measurements and recommends a row.

**Introduction rhythm (A6).** `.docs-showcase-intro` loses its bottom
margin: the library's `main > header + *` relation now spaces Recipes,
recipe pages and Examples (32px before, 48px after).


**After review.** Both independent reviews found no blocking defect in the
site or examples. Their findings are applied: the excerpt label now says
the markup is partial and may differ from the preview; the Card page states
that natural height holds in a `.grid` only, that `align-items` on the grid
no longer reaches cards, and the full costs of the optional aligned
closures; the card grid demo shows a banded card ending above a taller
neighbour; the Pricing recipe declares that its calls to action sit at
different heights; the upgrade notes of this branch, including the earlier
card padding, move to "Next release, from v0.17.x", since 0.17.0 is
published. The opening Card example keeps its stacked actions: the earlier
side-by-side row depended on a `style` token override that a base pattern
must not need.

Final checks on the isolated copy: stylesheet and docs gates pass; the
behavior suite passes except one Firefox search wait that passes alone 15
times in three engines; the accessibility audit passes. The visual suite,
run without updates against the local sets, fails on both the previous and
the new site in the same way (624 mismatches, 682 missing expectations);
comparing the two runs' actual images isolates the pages this work
changed. Baselines and their manifest are unchanged.

**Maintainer's revision, 2026-11-06.** Cards in a grid keep equal heights:
a row's spare height belongs to its content and to the column count. A card
with a footer now closes on the row's bottom edge, so the Pricing plans line
up their calls to action; the Card, Grid and Upgrading pages say so, with
`align-items` on the grid as the control for cards at their own height.
Preview and source are one snippet everywhere: the 24 remaining listings are
gone, their better markup moved into the snippets (navigation labels, meter
fallback text, realistic form choices, a real image), and the build refuses
a listing written right after a demo. The modal demo is now the real
pattern, a button and a closed dialog, so the modal stage styles left the
site stylesheet. Container and Landmarks keep a preview inside this page and
say in one sentence where the markup goes in a real page.

The evidence of 2026-11-05 lived in a session scratchpad and in
`/private/tmp`, and an overnight reboot deleted it; the audit's four links to
its own temporary artifacts became plain paths so the link check passes.


## Remaining audit items, 2026-11-07

The maintainer asked for the remaining items without a design round, so the
choices are the implementer's, recorded here. Each finding was reproduced on
the current state first; the library changes have specs
([dialog footer actions](../specs/dialog-footer-actions.md), media in the
header band in [component rhythm and card composition](../specs/component-rhythm-and-card-composition.md))
and a bug fix in the search group needed none.

**Atlas (A4).** Nine static screens at `/examples/crud/`, each a snippet
published with Cirth's default build only and printed as its source on the
Examples page: list, no results, new, created, edit, edit with a server
error, saved, confirm deletion, deleted. Forms lead to fixed answers; the
Examples page says which. Deleting is confirmed on a page, so the screens
need no script.

**Home (A10).** A section after the hero shows a live, inert frame of an
Atlas screen and the way into the example, before the facts about the file.

**Installation (A8).** The page opens with the complete quickstart page,
its expected result and a pointer to Common problems; the later sections
explain that page rather than repeat it.

**Recipes (A7).** Every section lays its cards out in the columns of a full
one (395px at 1440px instead of up to 1216px); on phones the thumbnails lay
the recipe out at a phone's width, so their text grows from 5.6 to 8.7px.

**Tables (A9).** In docs tables an identifier breaks at hyphens and spaces,
never inside a word, and the table scrolls in its region: 45 mid-word breaks
at 320px became 0.

**Usability (A11).** `docs/usability-test-plan.md` is the protocol for five
sessions; none has been run.

Checks for this phase, in an isolated copy: stylesheet and docs gates pass
(budgets raised where these changes need it, with the reason in
`scripts/check-css-size.js`); colours unchanged against the original
library; the accessibility audit passes, now with the Atlas screens; the
behavior suite run as CI runs it passes with 13 WebKit tests that needed a
second attempt, all navigation timeouts that do not reproduce alone. The
visual suite stays red for its old and missing baselines, which are
unchanged.
