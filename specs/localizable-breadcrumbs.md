# Localizable breadcrumb styling

| | |
| --- | --- |
| Issue | No issue yet; audit of 2026-11-09, N4 |
| Status | Branch implementation in `392b87aca`; unreleased. Dated sections retain their historical implementation and verification state |
| Baseline | `aa3c8e988869be04d39fc0b4116fe295cc2b07db` on `docs/recipes-page` plus local actions/notice/responsive changes; package 0.17.0; `dist/cirth.min.css` SHA-256 `a2bcbbd18b1ddb42112022f7e2033dac4ddc80074a9d2b39a0791096b355d20b` |
| Breaking | Yes, narrowly: a new short class in class builds; planned visual refinement may also change existing breadcrumb rendering |

Add `nav.breadcrumb` as an explicit opt-in whose accessible name can be
translated. Preserve the existing `nav[aria-label="breadcrumb"]` path.
Improve the distinction between ancestor links, separators and current page
without treating an accessible label as a styling API.

## Contract

- `nav.breadcrumb` enables breadcrumb styling in default and scoped builds,
  independently of the text of `aria-label` or an `aria-labelledby` target.
  It does not add an accessible name: the author must provide one.
- `nav[aria-label="breadcrumb"]` remains supported in all builds where it
  is currently supported, including classless. `.breadcrumb` is not emitted
  in classless builds. Do not broaden the exact legacy label matcher by
  guessing translated names or making every labelled nav a breadcrumb.
- Both entry points share one implementation of the breadcrumb treatment.
  Generic navigation, stacked navigation and page navbar contracts remain.
- The canonical pattern is nav + ol + li, with actual ancestor links and
  `aria-current="page"` on the current item. Keep the existing ul rendering
  compatibility. Also verify a non-link current item.
- Ancestors remain recognisable as links; the current item has no selected
  tab underline or button-like fill. Separators are visually secondary.
  Record the final role mapping and focus/hover treatment before changing
  those defaults; preserve the existing divider token and its override.
- Preserve the default `>` divider unless the native comparison justifies
  a change recorded here before implementation. A slash alone is not the
  intended improvement. Keep RTL and long-trail wrapping correct.
- Preserve target size, keyboard access to ancestors and document order.
  Separators do not add focus stops. Do not introduce an overflow menu
  requiring JavaScript or suppress focus indicators to make links smaller.
- This change does not silently redefine the legacy current-link
  interaction. If pointer or keyboard behaviour needs changing, specify it
  separately here before implementation and explain migration.

### Final mapping, 2026-11-09

Chosen from the rendered comparison (variant B2) before implementation.

- One rule serves both entry points: `nav:is([aria-label="breadcrumb"],
  .breadcrumb)` in class builds and `nav[aria-label="breadcrumb"]` in the
  classless ones, both (0,1,1), the weight the legacy selector has today.
  The legacy matcher stays exact and case-sensitive; no `i` flag.
- **Ancestors**: a link that is not current
  (`a:where(:not([aria-current]), [aria-current="false"])`) takes the
  accent's text role, `--cirth-primary-text`, so it reads as a link; the
  nav's underline-on-hover is unchanged.
- **Current**: whatever carries `aria-current` other than `"false"` (the
  link, a span, or the `li` itself) takes `--cirth-ink` at
  `--cirth-font-weight-medium`. The current link keeps the legacy
  interaction exactly: no selected underline, no fill, no underline, and
  `pointer-events: none`. Keyboard activation of a current link is the
  browser's, as before; a non-link current item is the documented
  alternative when the page should not link to itself.
- **Separators**: the divider stays `--cirth-nav-breadcrumb-divider`
  (default `>`, Bidi-mirrored), drawn in `--cirth-muted-color` mixed 70%
  into `--cirth-surface` (`in oklab`), and written as
  `content: var(--cirth-nav-breadcrumb-divider) / ""`, so the generated
  character has an empty alternative and is not read as text. The
  alternative-text syntax is supported from Chrome 77, Firefox 128 and
  Safari 17.4, inside the browser floor.
- **Rows**: the breadcrumb sets `--cirth-nav-element-spacing-vertical` to
  `--cirth-space-2`, the navbar's value, so a wrapped trail's rows sit
  about 40px apart instead of 56px, and a one-line breadcrumb is 16px
  shorter than before. Links keep their 40px band.
- **In a navbar**: the navbar selector excludes breadcrumbs at zero
  weight (`> nav:not(:where(…))`), so a breadcrumb inside a page header
  keeps the breadcrumb treatment, not the chrome one.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Styling currently depends on the exact English accessible label | The breadcrumb block is nested under `&[aria-label="breadcrumb"]` | `src/components/_nav.scss`, source inspection on 2026-11-09 | Verified |
| Translating the label changes separator/current-page appearance | The audit fixture compared two otherwise identical navs | Audit N4; Chromium 149.0.7827.55 over the baseline minified CSS; not rerun while preparing this draft | Reported |
| Ancestors/current/separators can be differentiated using Cirth surface and ink roles | Proposed direction in the audit | Native alternative not yet implemented | Reported |
| The new class preserves all legacy/scoped/classless behaviour | No candidate artifact yet | Required acceptance work | Reported |
| The translated label loses the treatment today | Rendered: "Percorso di navigazione" shows no dividers and the current link's accent underline; the same markup with `.breadcrumb` matches the legacy look | Prototype over `dist/cirth.min.css` `a2bcbbd1…`, Chromium 149.0.7827.55, 2026-11-09 | Verified |
| B2 separates ancestors, separators and current | Accent ancestors at 5.77:1 or more, separators 3.21:1 or more against the page, current item in ink; B1 (muted ancestors) read as disabled in dark | Prototype, 4 presets × 2 schemes, Chromium; UX review of the captures | Verified (prototype) |
| Rows of a wrapped trail at the navbar spacing | 42px per row instead of 58px, links unchanged | Prototype, Chromium | Verified (prototype) |
| The legacy current link blocks keyboard activation | `pointer-events: none` stops the pointer only; Enter still follows the link | Accessibility review, from the source; not run | Reported |

Implementation results, 2026-11-10, over `dist/cirth.min.css` SHA-256 `69b249afce3addb16b1e7c15e0fb9282dab28339fb7df32bacb17bb74726c975`; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Legacy label, `.breadcrumb` with an Italian label and `.breadcrumb` with `aria-labelledby` render identically in default and scoped; classless keeps the legacy path and ignores the class; names untouched | Computed ancestors, `aria-current="false"`, current colour and weight, separator content, item padding; `getByRole` by name | `tests/breadcrumb.spec.js` | Verified |
| A long Italian trail wraps in rows at most 44px apart with no overflow, LTR and RTL, at 320px | Same file | `tests/breadcrumb.spec.js` | Verified |
| Keyboard reaches the links and no separator; the divider override applies; inside a page header the breadcrumb keeps its roles | Same file (WebKit with Option+Tab) | `tests/breadcrumb.spec.js` | Verified |
| The divider is out of the accessibility tree | No `>` text node in the CDP tree with this change; the same test finds it on the baseline artifact | Chromium 149.0.7827.55 only | Verified |
| A legacy breadcrumb in a `main` without gutter overflows by 8px at 320px | Measured identically before and after (the nav pulls its first and last link into a gutter); 0px inside `.container` | Probe on both artifacts | Verified (pre-existing, not changed) |
| In forced colours the current item and separators stay distinct | Firefox with page colours overridden; ancestors also show the nav link's transparent bottom edge as a line, as every nav link does | Final fixture capture (temporary) | Verified |
| Screen readers skip the divider | Not run with assistive technology |: | Reported |

Final review fix, 2026-11-10, over `dist/cirth.min.css` SHA-256 `3f68716d7b2a86a5603256338ddfaf946ce70943fe3c5a55abace0631f1b1bae`: in real forced colours
(Firefox 151.0 with `browser.display.document_color_use` 2) every nav link
painted its transparent bottom edge as a line, so a breadcrumb's ancestors
and a pager's pages looked current. The edge is now `Canvas` there except on
the current entry; `tests/breadcrumb.spec.js` reads the painted pixels under
three links and the current one (failed before, passes now). Verified, in
Firefox only: the other engines only emulate the media query.

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| `nav.breadcrumb` | Minimal opt-in | Decouples appearance and accessible name without changing HTML semantics |
| Keep the legacy attribute selector | Compatibility | Existing examples and classless consumers continue to work |
| Rejected: infer breadcrumbs from translated label strings | Accessibility and localisation | Accessible names are authored content, not a dictionary maintained by CSS |
| Rejected: class on every item or automatic JS overflow menu | Semantic-first | One container opt-in is enough for the native ordered-list pattern |
| B2: accent ancestors, quiet separators, current in ink | Rendered comparison | Links read as links; B1's muted links looked disabled; the legacy look gave the three the same weight |
| Keep `>` | Comparison | A slash is not what separates the roles; colour and weight do |
| Separator with empty alternative text | Accessibility review | A drawn divider is decoration; the list already conveys order |
| Rejected: case-insensitive legacy matcher | Compatibility | It would widen the classless default silently; the class is the localisable path |
| Rejected: removing `pointer-events: none` | Existing contract | The legacy interaction is kept as it was; a non-link current item is taught instead |

## Acceptance

- [x] Native fixtures render the same treatment for English, Italian,
      aria-labelledby and the legacy entry point, with names preserved.
- [x] Default/scoped/classless behaviour, ordinary navs, navbar and stacked
      navs are covered by meaningful regression checks.
- [x] Long labels and trails wrap at 320px; focus, target sizes and RTL
      remain correct; the public divider override still works.
- [x] Selected visual roles are recorded before implementation and tested
      in all presets, light/dark and forced colours.
- [x] Nav documentation and Next release migration distinguish recommended
      class markup from the supported legacy/classless path.

## Migration

| Existing use | Action |
| --- | --- |
| `nav[aria-label="breadcrumb"]` | Keep it; no markup migration required |
| A translated name in a class-enabled build | Add `.breadcrumb`; keep the meaningful accessible name |
| Classless build | Keep the existing supported native/attribute pattern; the new class is unavailable |
| A consumer-owned `nav.breadcrumb` | Review the new declarations and rename or override the class |
| The legacy look, after this release | Ancestors take the accent text, the current item is medium weight, a one-line trail is 16px shorter, and the divider is no longer read aloud; set `--cirth-nav-element-spacing-vertical` on the nav to restore the old height |

## Open questions

1. Closed: mapping above.
2. Closed: `>` kept.
3. Whether screen readers skip the divider with its empty alternative is
   not verified with assistive technology; the engine's accessibility
   tree is the evidence this spec can collect.

## Decision after the independent audit, 2026-11-11 (A8)

The ledger above records, as pre-existing, that a breadcrumb in a `main`
without a gutter overflows by 8px at 320px: the nav's lists pull their
first and last link outward by negative margins. The independent audit
reproduced it in three engines, LTR and RTL, and measured that inside
`.container` the first entry sits 8px into the gutter, still inside the
viewport.

Decision: correct it in the library rather than declare `.container` a
requirement of the breadcrumb. A `main` without a container is valid
markup, and an 8px document overflow at 320px is a reflow failure
(WCAG 1.4.10) the author cannot see coming. The breadcrumb keeps its
negative inline margins only where its container gives them room; the
proposal to specify and measure first is to drop the outer negative
margin of the first and last entry of a breadcrumb (`nav.breadcrumb` and
the legacy attribute selector alike), keeping the links' 44px targets and
the rows' spacing. Acceptance when it is implemented: overflow 0 at
320px, LTR and RTL, in a `main` without a gutter and inside `.container`,
three engines, in the audit's fixture and in `tests/breadcrumb.spec.js`;
the ordinary nav and the navbar unchanged. Status: decided, not specified
or implemented; scheduled for phase 2 of the plan (T5).

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| 8px of document overflow at 320px without a gutter; 8px into the gutter inside `.container` | Audit fixture, three engines, LTR and RTL | `docs/audits/2026-11-10/evidence/breadcrumb-fixture-320-rtl@2x.png`, `measures.json` key `breadcrumb` | Reported (not re-measured for this note) |
