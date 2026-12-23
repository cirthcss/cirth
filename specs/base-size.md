# Base size

| | |
| --- | --- |
| Issue | Maintainer decision of 2026-12-18: one root token from which text, text-bound metrics and spacing derive, so a consumer changes one value and then only what they want different |
| Status | Implemented in the working tree, 2026-12-18 (phase 3, uncommitted) |
| Baseline | `09edea832` on `docs/recipes-page`, package 0.17.0, with the phase 3 working tree of 2026-12-18 |
| Breaking | No change at the default: every derived value computes to the pixels it had. One token is added, `--cirth-base-size`. The font-size, spacing and text-bound tokens become shares of it, so setting it moves them all; a token set directly still wins |
| Related | [Density and metrics](density-and-metrics.md) (the values), [editorial layer](editorial-layer.md) (a region with its own base), [application-first direction](application-first-direction.md) |

The density of an application screen is set by many tokens: twelve font
sizes, the heading ladder, the label and meta sizes, a spacing scale, the
flow rhythm, row heights and a few measures. Changing the density means
rewriting each of them. One base token, every one of them a share of it,
makes it one value.

## Scope and API review

Outcome: **one public token**, `--cirth-base-size`.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| The root font size (`html`), 87.5% at application density, so `1rem` is the body size | `--cirth-font-size` already sets it, at 100%. At 87.5% every rem of the page shrinks, the host application's included; the scoped build cannot set the root, so it would draw 14% larger than the others; a region (an `.editorial` section) cannot have a rem of its own | Rejected (maintainer and design, 2026-12-18) |
| A Cirth token every size derives from, the root size left at 100% | Works on the root, in the scoped build's `.cirth` and in a region that redeclares the derived tokens; the host's rem and the reader's font size are untouched | **Chosen** |
| Derive `--cirth-font-size-md` only, and leave spacing in rem | One value would not move the rhythm with the text | Rejected (maintainer: spacing derives too) |
| Derive the radii, borders, rings and shadows too | They are drawing details, not text metrics; a hairline must stay a whole pixel | Rejected (maintainer) |
| Every value proportional to its layer's base, through a derived unit (`--cirth-base-unit`, the base over 14, over 16 on `.editorial`) | Each layer stays at its designed pixels, but only at its own default: an application at a 16px base drew a 22.9px checkbox, the editorial layer at 12px a 15px one, and a layer for 12px text would have needed its own reference | Implemented 2026-12-18; replaced 2026-12-19 (maintainer) |
| Objects and measures in three stretches: their designed pixels from 14 to 16px of text, proportional outside at the nearer end's ratio; sizes of text proportional to the layer's base | The value depends on the text alone, whatever the layer; no unit token | **Chosen** (maintainer, 2026-12-19) |
| The spacing scale from the base, the rhythm knob one step of it | A denser or roomier component, at the same text size, meant rewriting twelve steps; a preset that opened the rhythm could not leave the components alone, nor the reverse | Implemented 2026-12-18; replaced 2026-12-20 |
| One knob for all spacing, the scale made of it | One value for the space between blocks and inside components: Metro's 20px rhythm would have padded every card, popover and cell by a quarter | Considered (maintainer, 2026-12-19) |
| Three inputs: the base for text, `--cirth-spacing` for the rhythm, a new `--cirth-component-spacing` for the space inside components, the scale made of it; both knobs default to an object of the base | Each answers a common need on its own (a dense screen with readable text, an airy page with the same components); the new token takes the place of the removed unit | **Chosen** (maintainer, 2026-12-20) |

API cost: two tokens, `--cirth-base-size` and `--cirth-component-spacing`
(the derived unit of 2026-12-18 is removed with the three stretches,
2026-12-19); `--cirth-spacing` exists and keeps its role. Testing: every
value is pinned at the default by the existing suites; the derivation, the
knobs and a region are tested (`tests/base-size.spec.js`). Documentation:
Customization and Tokens.

## Contract

- `--cirth-base-size` is declared on the theme roots (the root and a
  shadow host; `.cirth` in the scoped builds), `0.875rem` by default: 14px
  at the reader's default 16px, and it follows the reader's font size.
- `--cirth-font-size-md` and `--cirth-h6-font-size` are the base. Every
  other value below is written in the source as the pixels it has at the
  default base, and follows the base in one of two ways (amended
  2026-12-19, maintainer):
  - **A size of text keeps its ratio to the base** (`metrics.text()`): the
    base times its pixels over its layer's own default, 14px on the theme
    roots, 16px on `.editorial`. These are the font sizes
    `--cirth-font-size-xs` to `-7xl`, the display, label and meta sizes,
    the heading ladder `--cirth-h1-font-size` to `--cirth-h5-font-size`,
    the table row (`--cirth-table-row-height`, as tall as its text needs),
    and the display sizes Material and Metro set, Material's heading ladder
    (2026-12-20) and an avatar's initials (2026-12-20,
    [application patterns](application-patterns.md)). Metro no longer sets
    `--cirth-font-size-3xl`, which no heading has read since the heading
    ladder ([metro preset](metro-preset.md), amended 2026-12-18).
  - **An object or a measure takes three stretches** (`metrics.base()`):
    its designed pixels while the text is between 14px (the application)
    and 16px (the editorial layer), and the text's ratio to the nearer end
    outside, one `clamp()` of the base: `clamp(base × px / 16, px,
    base × px / 14)`. A 20px checkbox is 17.1px at 12px of text, 20px from
    14 to 16, 25px at 20. These are the spacing scale `--cirth-space-1` to
    `-24`, and through it `--cirth-spacing`, the flow rhythm and the block,
    grid and nav spacing; the navigation row; the column minimums of
    `.grid` and `.row`; the popover's and the modal's maximum widths; the
    editorial reading width; and in the components the form measure, the
    filter's search basis and floor, a toolbar search's basis, a picker's
    inset and height, the label-to-field and help text distances, a
    checkbox's box and its hanging indent, the switch, a range's thumb and
    track, a notice's and the search field's icon, the column minimums of a
    scrolling table and its selection cell's reach; and since 2026-12-20
    ([application patterns](application-patterns.md)) the keycap's block
    padding, the default avatar, and the pagination's squares, gap and side
    padding.
- Three inputs (amended 2026-12-20, maintainer). The base sets the text
  and what is bound to it, above. Two knobs set the spacing, each
  `metrics.base(16px)`, so the base moves them by default:
  - `--cirth-spacing`, the rhythm: the flow steps, the padding of the
    landmarks, sections, articles and running-text blocks, the gaps of a
    `.grid`, a popover's margin to the viewport;
  - `--cirth-component-spacing`, the space inside components: the spacing
    scale `--cirth-space-1` to `-24` is quarters of it, so the padding and
    gaps the components read from the scale follow it (a card, a dialog, a
    popover, a notice, a table cell, an accordion panel, the navigation's
    spacing).

  Neither knob moves a control (its padding is in em), a table row, a
  checkbox, an icon or the geometry bound to a row: the head band and the
  compact controls in cells, the inset of a control cell, the position and
  room of a field's icon, the padding of `kbd` and `mark`, a progress bar
  and a meter, an accordion summary's block padding, a legend's and a
  meta's distance. Those read the base (`metrics.base()`). The page
  gutters read the base too. The 24px target floor of a navigation link is
  `1.5rem` whatever the base.
- Not derived: radii, border, outline and ring widths, shadows, blur,
  motion distances, the optical tracking (it is about absolute size), the
  touch floors (44px, `2.75rem`) and the 24px target floor, which are
  minimums in CSS pixels, and the thresholds of media queries, which CSS
  cannot write with a custom property. A container query that measures
  text writes its thresholds in em of the container, which follow the
  text there: the segmented control's, 80px and 88px an option at 14px
  (amended 2026-12-19, maintainer).
- The derived tokens are declared together (`theme/_base.scss`), on the
  theme roots. A custom property keeps the value computed where it is
  declared, so an element that sets its own base must redeclare them: the
  editorial layer does so on `.editorial`.
- The DTCG export resolves each derived size at the default base (a
  length times or over numbers, and a `clamp()`, `min()` or `max()` of
  lengths in one unit), so it lists the same rem values as before, with
  the CSS it came from under `$extensions`; `--cirth-font-size-md` and
  `--cirth-h6-font-size` are exported as aliases of `base-size`.
- Set the base in rem. A nested radius (`helpers/_metrics.scss`) takes
  `atan2()` of a distance that may be a share of the base and a radius in
  rem, and Firefox resolves it only when both share a unit.

Not promised: values at another base are not rounded (at 18px of text,
`--cirth-font-size-lg` is 23.14px and `space-3` 13.5px). Between 14 and
16px of text an object keeps its pixels, so a heading grows faster than
the spacing around it in that stretch.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The root font size is already a token, applied to `html` | `--cirth-font-size: 100%` and `font-size: var(--cirth-font-size)` | `src/theme/_styles.scss`, `src/layout/_document.scss` | Verified by reading |
| A custom property inherits its computed value, so a token derived on the root does not follow a base set on a descendant | CSS Custom Properties, computed value; the scheme tokens are redeclared on every `[data-theme]` element for the same reason (`src/theme/_schemes.scss`) | Specification and source | Verified by reading |
| The DTCG export lists `calc()` values as unrepresented | `dist/tokens/light.tokens.json`, `$extensions.com.github.cirthcss.unrepresented` | Build of 2026-12-18 | Verified |
| A rounded ratio (`* 1.14286`) resolves to the exact pixel | A 16px step computed 16.00004px; the shares are written as fractions (`* 16 / 14`) instead | `dist/cirth.css`, working tree 2026-12-18, Chromium 149 | Invalid |
| At the default base every share computes to its former pixel | 20 tokens and 5 drawing tokens probed, text, h1, the checkbox box, help text distance, form measure, a table row and a row head's minimum; `tests/base-size.spec.js` and the existing suites | `dist/cirth.css`, working tree 2026-12-18; Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| At a base of 1rem every share grows by 16/14 and radii and borders do not | Same probes, within 0.05px: Chromium and WebKit keep layout lengths to 1/64px, Firefox to 1/60px | Same | Verified on 2026-12-18 for the unit model; superseded |
| At bases of 12, 15, 16 and 20px, sizes of text keep their ratio to the base, objects and spacing keep their pixels from 14 to 16px and take the nearer end's ratio outside (a 20px checkbox: 17.1, 20, 20, 25px), radii and borders do not move | `tests/base-size.spec.js`, within 0.05px | `dist/cirth.css`, working tree 2026-12-20; Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| A theme root that sets its base draws at it; a plain element that sets it does not | Two `.cirth` roots in `dist/cirth.scoped.css`, one at 1.25rem; a `div` at 1.25rem inside the other keeps 14px text | Same, 2026-12-20 | Verified |
| In rem, the segmented thresholds broke words at 16px: Monthly, Yearly, Lifetime between 240 and 249px (260px in DejaVu Sans), four options between 352 and 367px (385px); in em of the group none, the row from 275 and 403px; at 14px the same pixels | `tmp/captures/2026-12-19/segmented-thresholds.txt`; `tests/editorial.spec.js`, `tests/segmented.spec.js` | `dist/cirth.css` and the layer, 2026-12-19; Chromium 149, Firefox 151, WebKit 26.5; system font and DejaVu Sans | Verified |
| A threshold in em rounded down and an intrinsic width equal to it made a group in a flex row a column | Layout keeps a width to a 64th of a pixel, under 17.1428em at 14px; the intrinsic width is half a pixel over the threshold | Chromium 149, `tests/segmented.spec.js` | Verified, fixed |
| The component knob moves the padding of a card, a notice, a table cell and a popover (16, 16, 12 and 12px to 12, 12, 9 and 9px at 0.75rem) and not the space between paragraphs, the text, a table row, a field or a checkbox; the rhythm knob moves only the space between paragraphs; a region keeps the page's knobs and follows a knob set on it | `tests/base-size.spec.js` | `dist/cirth.css` and `dist/cirth.editorial.css`, working tree 2026-12-20; Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| The export lists the same values as before | The export of `dist/cirth.css` against the export of the same CSS with every derived size replaced by its rem: no value differs; md and h6 become aliases of `base-size`; 32 (light) and 31 (dark) unrepresented tokens in both | `scripts/lib/tokens.js`, working tree 2026-12-20 | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| A Cirth base token, the root font size left at 100% | Maintainer, 2026-12-18 | One value without touching the host page; works in the scoped build and in a region |
| Spacing derives from the base; radii and drawing details do not | Maintainer, 2026-12-18 | The rhythm follows the text; a hairline stays a pixel |
| Objects, measures and spacing in three stretches; sizes of text proportional; no unit token | Maintainer, 2026-12-19 | A value depends on the size of the text alone, not on the layer it sits in: the designed pixels from 14 to 16px, proportional below and above |
| Three inputs: base, rhythm knob, component knob | Maintainer, 2026-12-20 | Text, the space between blocks and the space inside components are set on their own; by default the base sets all three |
| Geometry bound to text or a row reads the base, not the scale | Design | So the component knob never moves a row, a band or a target |
| Touch and target floors stay absolute | Design | They are accessibility minimums in CSS pixels |

## Acceptance

- [x] At the default base every computed size, gap and row is the pixel value it had (the existing suites, three engines).
- [x] At another base on the root, text and rows keep their ratio to it, objects and spacing take the three stretches; radii and borders do not move.
- [x] A region that sets its base and redeclares the derived tokens draws at its base, the page around it at the root's (a scoped `.cirth` root here; `.editorial` with the editorial layer).
- [x] The DTCG export lists the same values, the two tokens equal to the base as its aliases.
- [x] Customization and Tokens document the token.
- [x] The component knob moves the space inside components and nothing else; the rhythm knob the space between blocks and nothing else.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Sizes and spacing derive from `--cirth-base-size` | Everyone | Nothing at the default. To change the density, set `--cirth-base-size` in rem; a token set directly still wins |
| Metro no longer sets `--cirth-font-size-3xl` (32px); the core's 28px applies | Metro users whose own CSS reads that token | Set `--cirth-font-size-3xl: 2rem` after the preset, or read a heading token |
| `--cirth-spacing` no longer reads `--cirth-space-4`; the scale is made of `--cirth-component-spacing` | Anyone who set `--cirth-space-4` to move the rhythm, or `--cirth-spacing` to move a card's padding | Set the knob you mean: `--cirth-spacing` for the space between blocks, `--cirth-component-spacing` for the space inside components |

## Open questions

None.
