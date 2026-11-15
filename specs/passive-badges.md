# Passive badges and their variants

| | |
| --- | --- |
| Issue | No issue yet; audit of 2026-11-09, N8; maintainer's badge decision in this session |
| Status | Branch implementation in `392b87aca`; unreleased. Dated sections retain their historical implementation and verification state |
| Baseline | `aa3c8e988869be04d39fc0b4116fe295cc2b07db` on `docs/recipes-page`, package 0.17.0 plus the local actions/notice/responsive changes; baseline minified CSS SHA-256 `a2bcbbd18b1ddb42112022f7e2033dac4ddc80074a9d2b39a0791096b355d20b` |
| Breaking | Yes, narrowly: the new short class can collide with a consumer's existing `.badge` in class-enabled builds |

Add a passive inline metadata component. The maintainer chose primary as
the default and the same modifier convention as notices. The badge does
not implement selection, dismissal or another interaction.

Semantic choice: span is a neutral inline container, appropriate when no
more specific element expresses this metadata. Do not substitute i, label,
mark, ins or del just for their drawing. Any decorative icon uses SVG or a
neutral span and does not add a duplicate announcement. See the
[markup review](../docs/semantic-markup-review.md).

## Contract

In the default and scoped class-enabled builds:

| Markup | Meaning of its appearance |
| --- | --- |
| `<span class="badge">Featured</span>` | Primary accent; the default |
| `<span class="badge secondary">Backend</span>` | Neutral, secondary metadata |
| `<span class="badge success">Completed</span>` | Success family |
| `<span class="badge warning">Pending</span>` | Warning family |
| `<span class="badge error">Failed</span>` | Error family |

- `.badge` weighs (0,1,0) and a modifier `.badge.secondary` (0,2,0). The
  class is not tied to a tag: span is the documented element, and `time`,
  `data`, `abbr` or `output` may carry it where they mean more. A link or
  button with `.badge` is not supported: it would mix a control's states
  with a passive chip.
- Modifiers are scoped to `.badge`; they do not restyle arbitrary spans.
  Use at most one modifier. Conflicting modifiers are not a supported
  way to select a variant. No dedicated `.primary` selector is needed.
- A badge is compact inline content in the meta type role, with a
  subtle fill, a quiet edge and the pill radius. It has lower visual
  emphasis than a filled primary button and no control looks the same:
  no Cirth control uses the pill radius.
- Final geometry, closed from the prototypes recorded below:
  `display: inline-block`, `max-inline-size: 100%`, padding `0.0625rem
  0.5rem`, a `--cirth-border-width` edge, `--cirth-radius-pill`,
  `--cirth-meta-font-size` at `--cirth-font-weight-medium`, line height
  `1.125rem` and the optical tracking every meta role uses. At the default
  that is 22px tall, inside the 24px line of body text, so a badge in a
  sentence does not open the line.
- It wraps with `overflow-wrap: break-word`, which never lowers the
  min-content width: in an automatic-layout table the column keeps the
  longest word of the label and the table scrolls in its region instead of
  breaking a word. A long label wraps between words. In a table that is
  the direct child of `.overflow-auto` a badge keeps one line
  (`white-space: nowrap`) and the table scrolls: a state split over two
  lines read as broken at 390px (final UX review, 2026-11-10). Outside a
  scroll wrapper nothing changes, so no page widens, the same boundary as
  the code-cell minimum.
- Roles per family, written out per variant through a Sass mixin (no
  custom property of the badge's own, of any prefix):

  | Variant | Fill | Edge | Text |
  | --- | --- | --- | --- |
  | primary (base) | light: `--cirth-primary` 10% into `--cirth-surface-raised`; dark: 24% | light: 35%; dark: 55% of the same mix | `--cirth-primary-text` |
  | `.secondary` | `--cirth-ink` 6% into `--cirth-surface-raised` | `--cirth-muted-border-color` | `--cirth-secondary-text` |
  | `.success` / `.warning` / `.error` | the family's `-surface` | the family's `-border` 45% into its `-surface` | the family's `-text` |

  Mixes are `in oklab`; the scheme split is `light-dark()`, inside the
  browser floor. The fill is mixed into the raised level, not into
  `--cirth-surface`: a notice rebinds `--cirth-surface` to a status tint,
  and the primary text drops under 4.5:1 there (page-notices ledger), so
  a badge paints the same chip on every surface it sits on.
- In print the badge drops its fill (as the browser does) and prints its
  label in `--cirth-print-color` inside a `--cirth-print-border-color`
  edge: the dark scheme's pale status texts barely register on paper.
- Text remains at least 4.5:1 against the painted background in supported
  presets and light/dark schemes. In forced colours the text and shape
  remain perceivable. The visible label carries the category or state;
  colour is not its only meaning.
- Long text wraps without clipping or widening the page at 320px. Badge
  groups can wrap in normal flow; a badge does not acquire arbitrary
  external margins, become a page flow block, or force fixed row heights.
- It works in table cells, paragraphs, headings and card metadata. It
  does not change table layout or the ancestor's font/colour roles.
- A passive badge adds no role, tab stop, pointer cursor, hover affordance
  or fake remove control. It is not a button-sized target: it has no action.
- No `.badge` rules in classless builds; scoped rules stay inside `.cirth`.
  The partial is `src/components/_badge.scss`, with one pair of component
  markers outside its `@if $enable-classes`, listed in `_modules.scss`
  before the flow. Existing component exclusion, CSS-only delivery and
  browser floor remain.
- Inside a heading the badge's text joins the heading's accessible name.
  The documented card pattern puts a status badge beside the title, not
  in it.

Selection chips, removable tokens, clickable badges and a size API are
outside this first contract. Use real inputs, links or buttons for those
behaviours; do not simulate them by adding ARIA to a passive span.

## Evidence ledger

These are preparation records, not results for the future component.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| There is no badge component in the source registry inspected for this draft | No badge module in `src/_modules.scss` or `src/components/`; the Table demo uses ins/del for two states | Source inspection, 2026-11-09, named baseline plus local changes | Verified |
| Primary and status families already exist | Their roles are declared in `src/theme/_light.scss` and `_dark.scss` | Source inspection, same state; not a rendered contrast measurement | Verified |
| The default is primary, not neutral | Maintainer's explicit request: primary with `.badge`, then secondary/success/warning/error | Conversation, 2026-11-09 | Reported |
| A subtle passive badge will improve state scanning | Design proposal for Cirth state labels | Not implemented or tested with users | Reported |
| All variants meet the contrast and reflow contract | No candidate artifact yet | Must be tested after implementation | Reported |


Prototype comparison, 2026-11-09. Fixture `proto.html` and `proto.css` in
the session scratchpad (temporary), over `dist/cirth.min.css` SHA-256
`a2bcbbd1…` and its presets; Chromium 149.0.7827.55, Firefox 151.0,
WebKit 26.5. Contrast is canvas-resolved computed colour composited over
the painted background.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The tint mixed into `--cirth-surface` keeps 4.5:1 | Primary text 4.46:1 in Plain light at a 12% tint | Chromium, first round | Invalid |
| `overflow-wrap: anywhere` is safe in table cells | "Rolled back" broke as "R/oll/e/d/b/ac/k" at 390 and 320px: `anywhere` lowers min-content, so the auto table squeezed the column | UX and accessibility reviews of the captures; Chromium | Invalid |
| The final formulas keep 4.5:1 for every variant on every surface tested | Text minimum 4.68:1 (primary, light), secondary 5.59, success 5.94, warning 5.70, error 7.83, including badges inside success and error notices; 4 presets × 2 schemes × 3 engines | Third round | Verified (prototype; to be re-measured on the artifact) |
| Secondary stays the quietest, primary close to the statuses in dark | Fill against the page in dark: secondary 1.22–1.30, primary 1.48–1.91, success 1.71–1.83 | Third round, Chromium | Verified (prototype) |
| With `break-word` a badge never breaks inside a word in a table | Captures at 390 and 320px, light and dark, three engines: words wrap whole, the table scrolls | Third round | Verified (prototype) |
| A small radius (variant B) reads apart from controls | In Plain and Metro, B's "Primary" was a scaled-down outline button | UX review | Invalid |

Implementation results, 2026-11-10, over `dist/cirth.min.css` SHA-256 `69b249afce3addb16b1e7c15e0fb9282dab28339fb7df32bacb17bb74726c975` built from the working
tree in an isolated copy; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Every variant keeps 4.5:1 on its chip, the same chip on the page, a card, success and error notices, a framed table's header and striped rows | 35 chips per run, 4 presets × 2 schemes × 3 engines | `tests/badge.spec.js` | Verified |
| Secondary is the quietest chip; primary is a pill at 13px, 22px tall, without opening a 24px line | Same file; WebKit adds 0.14px to the line, inside the test's half-pixel tolerance | `tests/badge.spec.js` | Verified |
| No word breaks inside a badge at 320px, in a paragraph, a framed table or a plain scrolling table; the page does not widen | Range rectangles per word, three engines | `tests/badge.spec.js` | Verified |
| Print from the dark scheme: print ink, no fill | `emulateMedia` print + dark | `tests/badge.spec.js` | Verified |
| Scoped build draws the same chip inside `.cirth` and nothing outside; classless has no `.badge` | Same file | `tests/badge.spec.js` | Verified |
| In forced colours the edge and text stay | Firefox with page colours overridden (`browser.display.document_color_use` 2): `matchMedia` matches, edge solid, chips drawn as outlined pills | Final fixture capture (temporary) | Verified |
| The tests detect the change | Run against the baseline artifact `a2bcbbd1…`, the badge tests fail (9 of them) | Isolated copy with the baseline `dist/` | Verified |

Final review fix, 2026-11-10, over `dist/cirth.min.css` SHA-256 `3f68716d7b2a86a5603256338ddfaf946ce70943fe3c5a55abace0631f1b1bae`: in a table inside
`.overflow-auto` a badge keeps one line (`tests/badge.spec.js`, text
rectangles of every badge in two scrolling tables at 320px; failed on the
previous artifact, where "Rolled back" took two lines, passes now in three
engines). Verified.

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Primary default, four modifiers | Maintainer | Consistent, small vocabulary; secondary is recommended for repeated neutral metadata |
| Span for the documented passive pattern | Semantics | Metadata does not need an interactive role or an unrelated HTML element |
| No `.primary` selector or broad severity rules | Minimal API | The base class already represents primary; modifiers have no meaning outside the component |
| Rejected: ins/del/mark for colour | Semantic-first | An operational state is neither a text revision nor an arbitrary highlight |
| Rejected: remove buttons and selection states in the same first API | Scope | They need behaviour and a separate interaction contract |
| Pill radius (variant A) | Rendered comparison | No Cirth control is a pill, in any preset; B's small radius copied the outline button in Plain and Metro |
| Fill mixed into the raised level, split by scheme | Contrast and emphasis | Context-independent text contrast; in dark the primary chip needed more accent to read as primary rather than as an outline |
| `break-word`, not `anywhere` | Rendered defect | `anywhere` shreds labels in table cells, the same mechanism table-code-cells corrected for code |
| Print as an outlined label in print ink | Existing print pass | Status `-text` roles are not remapped for paper |
| Rejected: private custom properties for the variant roles | CSS review | Any custom property is public in Cirth's builds; a Sass mixin writes the roles out |

## Acceptance

- [x] Final dimensions, role mapping and colour formulas are recorded before
      implementation, with a comparison of primary and neutral emphasis.
- [x] Tests use compiled default/scoped CSS, every preset, light/dark, long
      labels, RTL and widths 1440/390/320; no badge rules leak into classless.
- [x] Contrast is measured for every variant on its actual painted surface;
      forced-colours limitations are reported honestly.
- [x] The component adds no interaction and does not alter neighbouring
      text, card flow, table controls or table-cell display.
- [x] A Badge reference, native examples and Upgrading's Next release note
      document the API; the complete copied snippets reproduce the preview.
- [x] Table state examples use honest text/badges, with no ins/del shortcut.
- [x] Component exclusion, token inventory, CSS build and package checks
      appropriate to the implementation pass.

## Migration

| Existing use | Required action |
| --- | --- |
| A consumer already owns `.badge` | Rename it, or reset `display`, `max-inline-size`, `padding`, `border`, `border-radius`, `background-color`, `color`, `font-size`, `font-weight`, `line-height`, `letter-spacing`, `overflow-wrap` and `vertical-align`, plus the print rule |
| State text uses ins/del only for colour | Replace with plain text or the passive badge; retain real textual meaning |
| An actual link or selectable/removable value | Keep its real control and behaviour; this passive contract does not replace it |

## Open questions

1. Closed: formulas and spacing above. No public token was needed.
2. A custom accent much lighter than the shipped ones can lower the
   primary chip's text contrast in dark; the Colors page's advice on
   checking a custom accent applies. Not measured beyond the shipped
   accents and the documented custom blue.

## Decision after the independent audit, 2026-11-11 (A11)

The independent audit
measured wrapped rows of chips 2px apart (2.14px in WebKit) at 390 and
320px: a 22px chip in a 24px line. Accepted as the contract states it: the
chip's height is chosen so a badge inside a sentence does not open the
line, and a run of badges is text that wraps like text. No row gap or
dedicated line height for groups of badges is added; an author who lists
many badges as a group can lay them out with a flex row and its own gap.
Not a defect: the rows stay legible and do not overlap in three engines.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Wrapped rows of badges are 2px apart and do not overlap | Audit fixture, three engines | `docs/audits/2026-11-10/evidence/badge-rows-320@2x.png`, `measures.json` key `badge` | Reported (not re-measured for this note) |
