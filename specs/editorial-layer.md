# Editorial layer

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 6; maintainer decision of 2026-12-06 to decide it last |
| Status | Implemented in the working tree, 2026-12-18 (phase 3, uncommitted): the mechanism decided by the maintainer the same day, a class in an opt-in stylesheet |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38`; implemented on `09edea832` with the phase 3 working tree of 2026-12-18 |
| Breaking | No by itself: it restores, for text pages and regions, what the other specs change. It adds one class, one stylesheet and one export |
| Related / supersedes | Restores what [density and metrics](density-and-metrics.md) and [application layout](application-layout.md) change for reading; revises the reading presentation of [typographic roles](typographic-roles.md); built on [base size](base-size.md) |

Text pages need a reading presentation that the core no longer gives:
16px running text on a 24px line, the section and chapter rhythm, a 60rem
measure, a reading heading ladder. This spec defines that presentation as
one class, `.editorial`, in an opt-in stylesheet. On `html` it sets the
whole site; on any other element, that region, so a documentation home or
an article reads as a page beside the screens of an application. Following
the maintainer, it came last: first one editorial presentation, then the
place of Material and Metro (identity presets, orthogonal to it).

## Scope and API review

Outcome: **Justified core extension**: one public class, `.editorial`, in
one stylesheet, `dist/cirth.editorial.css` (and `.min.css`), exported as
`./editorial`.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| One token-only editorial preset | A preset sets tokens on the theme roots only (`check:dist`), so it restores 16px for the whole page and cannot hold a region; a page that mixes a screen and long text would need a rule anyway | Proposed 2026-12-06; rejected 2026-12-18 (maintainer) |
| A class in an opt-in stylesheet, loaded after Cirth and any preset | Works on `html` and on a region; a custom property keeps the value computed where it is declared, so the class redeclares the derived tokens ([base size](base-size.md)); the class is the only selector it introduces | **Chosen** (maintainer, 2026-12-18) |
| The class in the core builds | Every screen build would carry a reading layer most applications never use | Rejected (design) |
| Editorial versions of Material and Metro | The maintainer kept Material and Metro as identity presets at application density, with the editorial layer orthogonal to them | Closed 2026-12-18 |
| No editorial path | Text sites lose their presentation on upgrade | Rejected |

API cost: one class; one stylesheet pair, listed in the dist manifest
(`scripts/lib/dist-manifest.js`, `layerBuilds`), held by `check:dist` to
its own invariant (every selector starts at `.editorial` or at
`:where(.editorial)` and reaches only inside it; inside, custom properties
only; on the class itself, custom properties, `font-size` and
`line-height`; no pseudo-element), packed by `check:package` and resolved by
`check:consumer`. Testing: `tests/editorial.spec.js`. Documentation: the
Editorial layer page, Presets and Customization.

## Contract

`.editorial` sets, on the element that carries it:

| Token or property | Core (applications) | Editorial |
| --- | --- | --- |
| `--cirth-base-size` | 0.875rem | 1rem |
| `--cirth-font-size-md`, `--cirth-h6-font-size` | the base, 14px | the base, 16px |
| `--cirth-line-height` | `calc(20 / 14)` | `var(--cirth-line-height-normal)`, 1.5 |
| `--cirth-h1-font-size` … `--cirth-h5-font-size` | 26, 22, 20, 18, 16px | 40, 34, 28, 24, 20px: a minor third (1.2) from h6, the size of running text (maintainer, 2026-12-18; a perfect fourth was tried the same day and put h1 at 68px, past the display role) |
| h1 and h2 leading | 32 / 26, 28 / 22 | 48 / 40, 40 / 34, on the 4px grid; h3 to h6 keep the core's snug leading |
| `--cirth-display-font-size` | `clamp(40px, 24px + 3.5vw, 64px)` | `clamp(48px, 24px + 3.5vw, 68px)`: the ladder continued past h1 at the same ratio, one fluid token bounded by its first and third steps (58px at about 970px wide); no new token |
| `--cirth-label-font-size` / `--cirth-meta-font-size` | 13px / 12px | 14px / 13px |
| `--cirth-flow-group` / `-section` / `-chapter` | 1.5 / 1.5 / 2 × spacing | 2 / 3 / 5 × spacing (32 / 48 / 80px) |
| `--cirth-container-max-width` | `100%` | 960px (60rem at the default) |
| `--cirth-table-row-height` | 32px | 44px (confirmed by the maintainer 2026-12-18) |
| `--cirth-table-head-white-space` | `nowrap` | `normal` (maintainer, 2026-12-24: column headers and row heads in scrolling tables wrap freely so editorial tables fit narrow mobile screens) |
| `--cirth-table-row-head-min-width` | 160px (10rem) | 120px (7.5rem; maintainer, 2026-12-24: leaves 40px more width for prose columns on mobile; code cells stay at 136px) |
| `font-size`, `line-height` | | on the element itself: `line-height` everywhere; `font-size` (the base) on any element but the root, which keeps `--cirth-font-size`, 100%, so rem keeps the reader's preference |

Pixel values are at the default base. The layer's sizes of text keep their
ratio to its base over 16px; objects and measures keep the pixels they
have in the core, since 16px is the upper end of their designed stretch
([base size](base-size.md), amended 2026-12-19: this replaces a derived
unit, the base over 16). Setting `--cirth-base-size` on `.editorial` moves
the region's text with it, and its objects once the text leaves 14 to
16px. A region keeps the page's two spacing knobs, `--cirth-spacing` and
`--cirth-component-spacing` (base size, three inputs, 2026-12-20), so a
preset's rhythm holds in it; set on the region, a knob moves its rhythm or
its components. What is made of the knobs alone (the spacing scale, the
line and element steps, the block and running-text spacing, the grid gaps)
is declared again at zero weight, `:where(.editorial)`, so it follows a
knob set on the region, and a component's own value on the same element (a
card's inset on an `article.editorial`) still wins. On `html` the knobs are
declared on the same element from the layer's base.

- **Where.** On `html` the whole page; on any other element, the region.
  In the scoped builds, on the `.cirth` root or inside it, not above it:
  the h1 and h2 leading of the layer would reach the screen inside.
- **Order.** Loaded after the main stylesheet and after any preset. The
  theme roots and `.editorial` weigh the same in the one `cirth` layer, so
  source order hands `.editorial` the win on `html`.
- **Presets.** The flow knob, `--cirth-spacing`, stays the page's: a
  preset's rhythm holds in the region (Metro's 20px: 40 / 60 / 100px).
  Weights, colours, radii, depth and motion are the preset's. The sizes
  the layer sets are its own: Material's and Metro's display sizes give
  way to the editorial range inside the region.
- **Controls** follow the text: 24 + 2 × 8 + 2 = **42px** (0.17.0: 44px);
  the 44px floor under a coarse pointer stays. Card and dialog insets stay
  16px; depth and motion stay those of the core.

Not promised: a token a consumer sets on `:root` that the layer derives
(a step of the spacing scale, a font size) is redeclared in the region and
must be set on `.editorial` too; the knob is the exception. The serif role
(`--cirth-font-family-serif`), which no element reads by default, keeps its
value. The h1 and h2 leading are ratios, so a heading
size set by the author keeps the ratio, not the 4px grid.

**Rows (2026-12-18).** The maintainer asked for 40 or 44px, considering
buttons. Measured with the editorial text (16px on 24px) on the build of
2026-12-17: a text row is 40 or 44px, and a row that holds a button (42px
at 16px) is 51px in both, because a control cell kept a 4px inset
(`decision-editorial-rows.png` in `tmp/captures/2026-12-17/decisions/`).
Recommended and confirmed: **44px**. It is the row every pointer gets (45px
under a coarse one), so a table does not change height between mouse and
touch, and it gives 16px text the 10px it had before the application
density. The core now makes a control in a cell compact, 4px under the row
(density and metrics, question 6): in a 44px editorial row a control is
40px, and a row of controls is 44px.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The rhythm and the cap are tokens read by the rules | `src/content/_flow.scss` reads `--cirth-flow-*`; `.container` and the classless landmarks read `--cirth-container-max-width` | Source | Verified by reading |
| A preset may only override custom properties on the theme roots | `scripts/check-dist.js` preset invariant | Source | Verified by reading |
| Display and serif tokens are read by no element by default | `docs/src/pages/content/typography.md` ("which no element takes by default"); no rule in `src/` reads them | Source | Verified by reading |
| Controls read `--cirth-font-size-md` and `--cirth-line-height` | `src/helpers/_metrics.scss`, `src/content/_button.scss`, `src/forms/_basics.scss` | Source | Verified by reading |
| Controls at 44px and text at 16px on a 24px line in 0.17.0 | 0.17.0 baseline measurement recorded in [application-first direction](application-first-direction.md#evidence-ledger), 2026-12-04 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| 0.17.0 set 16px text on a 1.5 line, labels at 14px, meta at 13px, flow steps of 2, 3 and 5 times 16px and a 60rem cap | `git show v0.17.0:src/theme/_styles.scss` and `_foundations.scss` | Source at the tag | Verified by reading |
| On `html`, `.editorial` gives 16px text on 24px, h1 40 on 48px, h2 34 on 40px, h3 28px, h6 16px, 48px before an h2 and 32px before an h3, 14px labels, 42px fields, a 20px checkbox, 44px rows, a 960px cap and a 6px radius; the root's font size stays 16px | `tests/editorial.spec.js` | `dist/cirth.css` and `dist/cirth.editorial.css`, working tree 2026-12-18; Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| On a section it draws the region so and leaves the screen around it at 14px, 32px rows and 36px fields | Same | Same | Verified |
| Loaded without the class it changes no measured value | Same | Same | Verified |
| With Metro it keeps the 20px knob (60px before an h2, 40px before an h3), the 350 heading weight and square corners | Same | Same | Verified |
| A base of 1.125rem on `.editorial` scales text, headings, spacing, rows and the checkbox by 18/16 and not radii | Same | Same | Verified |
| On a scoped `.cirth` root and inside one it draws at 16px with 44px rows; a sibling `.cirth` stays at 14px and 32px | `dist/cirth.scoped.css` with the layer | Same | Verified |
| The first row of a body is 31 to 31.5px in the core, not 32, because half of its top rule is collapsed away (WebKit drops all of it) | Measured beside the middle row, which is 32px (44px under the layer) in the three engines | Same | Verified; the tests measure a middle row |
| Redeclaring the knob-made tokens on `.editorial` gave an `article.editorial` under Metro a 20px inset in `cirth.css` and 16px in `cirth.scoped.css` | CSS review, 2026-12-18; reproduced: 20px with the old declarations, 16px without, Chromium 149; `tests/editorial.spec.js` pins 16px in both builds | `dist/cirth.css`, `dist/cirth.scoped.css`, `dist/presets/metro.css` | Verified, fixed |
| Not declaring them at all left the line and element steps at the page's knob when a knob was set on the region: 16px between paragraphs while the section step was 54px | Measured 2026-12-19 with base and knob at 1.125rem on an `article.editorial`; at zero weight they give 18px and 54px, the card still 16px | `dist/cirth.editorial.css`, Chromium 149; `tests/editorial.spec.js` | Verified, fixed |
| At 16px a three-option segmented track between 15rem and about 16.3rem stays a row and breaks words | CSS review 2026-12-18; measured 2026-12-19: 240 to 249px (260px in DejaVu Sans) for three options, 352 to 367px (385px) for four; the thresholds now in em of the group ([base size](base-size.md)) | Chromium 149, Firefox 151, WebKit 26.5 | Verified, fixed |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Decided last; one editorial presentation first | Maintainer, 2026-12-06 | The application direction first |
| A class in an opt-in stylesheet, not a token preset | Maintainer, 2026-12-18 | It applies to the whole site or to a region |
| Material and Metro stay identity presets; the layer is orthogonal | Maintainer, 2026-12-18 | Any identity combines with the reading presentation |
| The layer declares its own base and redeclares the derived tokens | [Base size](base-size.md) | A custom property keeps the value computed where it is declared; at 16px the three stretches keep the region's checkbox, icons and measures at their pixels (a derived unit did so until 2026-12-19) |
| The flow knob is not redeclared; what is made of it alone is, at zero weight | Design; CSS review 2026-12-18; measurement 2026-12-19 | A preset's rhythm holds in the region, a knob set on the region moves all of it, and a card's inset keeps its weight |
| Display stays one fluid token | Scope review | The three steps as tokens would add API no element reads |
| Controls follow the text under the layer. Rejected: a separate interface text token | Q3 of the framework (one text size) | One token for text; an editorial page has few controls |
| Metro keeps the core's heading ladder and its weight | Maintainer, 2026-12-18 | Its 3xl step no longer reached h1 ([metro preset](metro-preset.md), amended) |
| A region under a screen's title lowers its headings with a documented recipe, not a second class. Rejected: a modifier class with an intermediate ladder; an automatic rule for regions | Maintainer, 2026-12-19 | A region's `h2` (34px) outranks a screen's 26px `h1`, but the same class holds pages whose region contains the `h1` (an article, a documentation home), and CSS cannot tell the two apart; a class would be API for one context. The recipe sets `h2` and `h3` two steps down (24 and 20px; `tmp/captures/2026-12-19/region-headings.png`) |
| Scrolling table headers and row-head floor differ between application core and `.editorial` via `--cirth-table-head-white-space` and `--cirth-table-row-head-min-width`; `tbody td` wraps in both | Maintainer, 2026-12-24 (Proposal B1) | Blanket `nowrap` on `td` clipped descriptive columns in web apps and prose reference tables in documentation; token-driven wrapping keeps application headers and identifiers wide without viewport breakpoints and lets 2 to 3 column editorial tables fit 390px screens with zero horizontal scroll |

## Acceptance

- [x] The mechanism and the fate of Material and Metro decided by the maintainer.
- [x] A text fixture under the layer matches 0.17 in text size, line height, label and meta sizes, rhythm and measure, in three engines; the heading sizes are the maintainer's minor third. Expected to differ, from the measurement: control heights (42px against 44px), card insets (16px against 24px), the metrics and weights of spec 1, the materials of spec 3, the motion of spec 4 and the relations and filter form of spec 5.
- [x] Exports, manifest and checks list the layer (`check:dist`, `check:package`, `check:consumer`, `check:prefix`).
- [x] The docs describe it (Editorial layer page, Presets, Customization).

## Open questions

1. ~~**Material and Metro.**~~ Closed 2026-12-18 (maintainer): Material and
   Metro stay identity presets at application density, and the editorial
   layer is orthogonal to them, so any identity combines with it. Metro
   keeps the core's ladder and takes its heading character from weight.
   Tracking is not part of it: no preset sets a heading tracking today.
2. ~~**Mixed pages.**~~ Closed 2026-12-18: the class holds a region.
3. ~~**A control cell's inset.**~~ Closed 2026-12-18: controls in cells
   are compact in the core, 4px under the row, which holds at 44px too.
4. **The documentation home as a region.** The maintainer named it as an
   example of a region. The docs site does not load the layer yet; putting
   `.editorial` on the home is a design change to that page, left to the
   maintainer.
