# Metro preset fidelity

| | |
| --- | --- |
| Issue | Maintainer decisions of 2026-12-20 and 2026-12-23 |
| Status | Implemented in the working tree, 2026-12-24 (uncommitted; verified across three engines and `check:a11y`) |
| Baseline | `f5644bf05` on `docs/recipes-page`, `dist/cirth.min.css` `9808b6bc…ae36267`, `dist/presets/metro.min.css` `936d02b7…9f6d347a` |
| Breaking | 💥 Yes, for consumers of `@cirthcss/cirth/presets/metro` (neutral button visibility on cards, control stroke width, heading scale, motion exits and press offset change visually). Core default theme visual output stays unchanged |
| Related / supersedes | Builds on [metro preset](metro-preset.md) and [application presets](application-presets.md); shares neutral-button tokens proposed in [material fidelity](material-fidelity.md) |

This spec defines a dedicated fidelity pass for the `metro` preset
(`src/presets/metro.scss`) on Cirth's application core. Unlike `material`,
`metro` kept its earlier compiled output unchanged during spec 7, leaving
concrete regressions and missed identity traits on the application core:
neutral buttons disappear against raised cards in light mode, dialogs exit
slower than they enter, pressed buttons still drop by `0.5px` despite flat
elevation, and controls keep hairline 1px borders and the default heading
ladder.

## Scope and API review

Outcome: **Mostly existing tokens + shared core tokens from
[material fidelity](material-fidelity.md)**, with one additional candidate
core token (`--cirth-form-element-border-width`) evaluated below for
general customization benefit. `src/presets/metro.scss` stays custom
properties only in `@layer cirth`.

Concrete gaps verified in `src/presets/metro.scss` and `src/` at
`f5644bf05`:

1. **Neutral buttons have no visible boundary on raised cards in light mode.**
   `src/content/_button.scss:233` paints neutral buttons with
   `--cirth-surface-raised` and `border-color: transparent`, relying on
   `--cirth-button-box-shadow` for separation. `src/presets/metro.scss:118`
   sets `--cirth-button-box-shadow: 0 0 0 transparent`, so `.secondary`,
   `[type="reset"]` and dialog `Cancel` buttons share the exact background
   of a card with no border and no shadow in light mode.
2. **Asymmetric overlay motion and leftover press movement.**
   `src/presets/metro.scss:89-97` sets state, entrance, travel and glide to
   `167ms` on `cubic-bezier(0.1, 0.9, 0.2, 1)`, but leaves
   `--cirth-motion-large-out` at `200ms` (slower leaving than entering) and
   leaves `--cirth-control-press-offset` at `0.5px` (a tactile drop on a
   completely flat, shadowless preset).
3. **Typography and density identity.** `metro.scss` leaves headings on the
   default application ladder (`26/22/20/18/16/14px`), changing only weight
   (`350`) and display (`48–72px`). Larger contrast between `h1`/`h2` and
   body text reinforces flat typographic hierarchy without shadows or
   rounded chrome.
4. **Control stroke weight.** Flat square interfaces rely on crisp control
   edges (often 2px on inputs, checkboxes, radios, buttons and focus
   frames) while keeping table rules, card separators and `hr` at 1px.
   Today `--cirth-border-width` drives both controls and every structural
   divider (`table` rules, `hr`, card bands, code blocks).

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Set `--cirth-border-width: var(--cirth-border-width-2)` (2px) globally in `metro` | Thickens every table row rule, card band divider, `hr` and `<kbd>` edge to 2px, making dense application tables heavy; also needs verification against `$control-block-size` and table row heights | Rejected as global override; evaluate targeted control-stroke token instead |
| Reuse `--cirth-button-secondary-background-color`, `-hover-background-color`, `-border-color`, `-color` (from [material fidelity](material-fidelity.md)) | Directly fixes invisible neutral buttons on flat cards in `metro` light (and every flat custom theme) without breaking cards, notices or `_dual.scss` wash tokens | **Chosen** |
| Add `--cirth-form-element-border-width` (default `var(--cirth-border-width)`) in the core | Lets any theme or consumer thicken form/button control edges (2px for bold/high-contrast/flat UIs) without thickening table rules or separators | **Candidate** (evaluate cost in table below; see Open question 1) |
| Add preset-only selectors for tiles, panoramas or lateral page transitions | Violates `check:dist` preset invariant and belongs to application layout/routing | **Out of scope** |

### Candidate core token evaluated

| Candidate token | Default value (core unchanged) | Cross-theme / user benefit | Cost and invariants |
| --- | --- | --- | --- |
| `--cirth-form-element-border-width` | `var(--cirth-border-width)` | Separates interactive control stroke width (buttons, inputs, selects, textareas, checkboxes, radios, chosen segmented options) from structural dividers (table rows, card bands, `hr`, recessed segmented track). Useful for high-contrast accessibility themes, flat presets (`metro`), and brand customization | 1 token in `_styles.scss`; `metrics.$control-block-size`, `_button.scss`, `forms/_basics.scss`, `_checkbox-radio-switch.scss`, `_group.scss`, `_segmented.scss` (chosen option edge; recessed track stays `--cirth-border-width`) and `_table.scss` read it consistently so buttons and fields keep equal height and joined `.group` borders collapse to one seam |

## Contract

Once approved and implemented:

### Shared core changes (default theme visually identical)

- Neutral buttons read `--cirth-button-secondary-background-color`,
  `--cirth-button-secondary-hover-background-color`,
  `--cirth-button-secondary-border-color` and
  `--cirth-button-secondary-color` (shared with [material fidelity](material-fidelity.md)).
- If approved (Open question 1), interactive controls read
  `--cirth-form-element-border-width` (default `var(--cirth-border-width)`),
  while `metrics.$control-block-size` subtracts it so control height floors
  stay exact (`36px` fine, `44px` coarse) and joined groups align cleanly.

### Metro preset (`src/presets/metro.scss`)

Using custom properties only in `@layer cirth`:

- **Visible flat neutral buttons:** set `--cirth-button-secondary-background-color: transparent`,
  `--cirth-button-secondary-border-color: var(--cirth-form-element-border-color)`,
  `--cirth-button-secondary-hover-background-color: color-mix(in oklab, var(--cirth-ink) 8%, transparent)`
  and `--cirth-button-secondary-color: var(--cirth-ink-strong)` holding
  ≥ 4.5:1 (≥ 7:1 under `prefers-contrast: more`).
- **Crisp flat overlays:** set `--cirth-popover-border-color: var(--cirth-form-element-border-color)`
  so square, shadowless popovers and select pickers stand out clearly
  against both cards and dialogs in light and dark schemes.
- **Coherent flat motion:** set `--cirth-control-press-offset: 0px`
  (no vertical drop on flat buttons), `--cirth-motion-small-out: 120ms`,
  `--cirth-motion-large-out: 167ms` (exits never slower than entrances),
  and `--cirth-ease-exit: cubic-bezier(0.7, 0, 1, 0.5)` (or matching quick
  exit curve).
- **Typographic hierarchy:** evaluate a more architectural heading ladder
  via `metrics.text()` (e.g. `h1` 32px, `h2` 24px, `h3` 18px, `h4` 16px,
  `h5` 14px, keeping semilight `350` on `h1`/`h2` and semibold `600` on
  `h3`–`h6`; see Open question 2).
- **Control stroke (if approved):** set `--cirth-form-element-border-width: var(--cirth-border-width-2)`
  (2px) on controls while keeping table rules, card borders and `hr` at 1px.
- **Control density:** keep `36px` fine-pointer application controls (44px
  coarse) or tighten to `34px`/`32px` (see Open question 3).
- **High-contrast flat fields and accent slider (amended 2026-12-24,
  maintainer, W1):** fields take crisp flat fills
  (`--cirth-form-element-background-color: light-dark(#fff, #000)`,
  `--cirth-form-element-box-shadow: 0 0 0 transparent`) inside their `2px`
  frames so they separate clearly from both canvas and cards with zero
  shadow. `[type="range"]` pairs a flat accent thumb
  (`--cirth-range-thumb-color: var(--cirth-primary)`) cut with
  `--cirth-canvas` against a flat high-contrast track
  (`light-dark(oklch(82% 0 0deg), oklch(34% 0 0deg))`).
- **Deep `metro` component pass (amended 2026-12-25, maintainer):**
  uses the shared general core tokens evaluated in
  [material fidelity](material-fidelity.md) (default theme unchanged) to
  bring every `metro` control into one flat, square grammar:
  - Pure stark canvas (`--cirth-canvas: light-dark(#fff, #000)`) with
    explicit flat surface levels (`--cirth-surface-raised: light-dark(#f3f3f3, #171717)`,
    `--cirth-surface-recessed: light-dark(#e6e6e6, #111)`,
    `--cirth-surface-overlay: light-dark(#fff, #1f1f1f)`), cards on
    `light-dark(#fff, #000)` with crisp borders, explicit >= 3:1 control
    borders (`light-dark(oklch(55% 0 0deg), oklch(65% 0 0deg))`) and Light
    (`300`) signage headings (`h1` 40px, `h2` 28px, `h3` 20px, `h4` 16px,
    `h5` 14px).
  - `--cirth-focus-halo-width: 0px` removes the translucent outer focus halo.
  - Square `0px` badges (`--cirth-badge-border-radius: var(--cirth-radius-none)`).
  - Rectangular `0px` switches (`--cirth-switch-border-radius:
    var(--cirth-radius-none)`, `--cirth-switch-thumb-border-radius:
    var(--cirth-radius-none)`, `--cirth-switch-border-width:
    var(--cirth-border-width-2)`, hollow `--cirth-canvas` track with
    `--cirth-form-element-border-color` border and `--cirth-ink-strong`
    thumb when off; cobalt track `light-dark(#0050ef, oklch(56% 0.19 262.6deg))`
    with `#fff` thumb when on, holding >= 3:1 against `#1f1f1f` overlays and
    >= 4.2:1 under the white thumb).
  - Rectangular bar range thumb (`--cirth-range-thumb-border-radius:
    var(--cirth-radius-none)`, `--cirth-range-thumb-width: 0.625rem`,
    `--cirth-range-thumb-border-color: var(--cirth-primary)`,
    `--cirth-range-thumb-active-color: var(--cirth-primary)` so active/focused
    thumbs stay >= 5.6:1 on the dark track).
  - Flat linear progress (`<progress>` and `<meter>`):
    `--cirth-progress-background-color: light-dark(#e0e0e0, #333)`,
    `--cirth-progress-border-color: var(--cirth-form-element-border-color)`
    (holding >= 3:1 extent contrast, plus `CanvasText` in `forced-colors: active`
    and print reset), `--cirth-progress-color: var(--cirth-primary)`.
  - Square `0px` divided segmented choice with full cobalt selected segment
    (`--cirth-segmented-border-radius: var(--cirth-radius-none)`,
    `--cirth-segmented-selected-inset: 0px`,
    `--cirth-segmented-background-color: var(--cirth-canvas)`,
    `--cirth-segmented-border-color: var(--cirth-form-element-border-color)`,
    `--cirth-segmented-divider-color: var(--cirth-form-element-border-color)`,
    `--cirth-segmented-selected-background-color: var(--cirth-primary-surface)`,
    `--cirth-segmented-selected-color: var(--cirth-primary-on-surface)`,
    `--cirth-segmented-selected-border-color: light-dark(var(--cirth-primary-surface), var(--cirth-primary))`
    and `var(--cirth-form-element-border-color)` under `prefers-contrast: more`,
    `--cirth-segmented-selected-box-shadow: 0 0 0 transparent`).
  - Under `prefers-contrast: more` dark, `--cirth-primary-border` takes
    `var(--cirth-form-element-border-color)` so primary buttons hold >= 11:1
    boundary contrast on `#000` and `#1f1f1f`.
- **Preserved Metro identity:** cobalt `#0050ef` accent fill in both
  schemes (light cobalt text in dark), achromatic near-white/near-black
  canvas and neutrals, `0px` box corners (`--cirth-border-radius: var(--cirth-radius-none)`,
  `0px`), zero shadows/blur, 20px block rhythm (`--cirth-spacing`) with 16px core
  component interiors, and high-contrast restatements under
  `prefers-contrast: more`.

### What this spec does not promise

- **Live tiles, horizontal panoramas, pivot tabs or lateral page-turn
  transitions.** These are application layout and routing patterns, not CSS
  tokens.
- **Square radios.** Radio inputs remain circular so they stay visually
  distinct from square checkboxes across every preset.
- **Webfont loading.** Segoe UI / Selawik / Open Sans remain local/optional
  with system-stack fallback.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| `metro` compiled output was unchanged during spec 7 (`936d02b7…9f6d347a`) | `shasum -a 256 dist/presets/metro.min.css` and `specs/application-presets.md` | `dist/presets/metro.min.css` at `f5644bf05` | Verified |
| In `metro` light mode, neutral buttons (`.secondary`, `[type="reset"]`, close commands) have the same `--cirth-surface-raised` background as cards, transparent border and `0 0 0 transparent` shadow | `src/content/_button.scss:233-239` + `src/presets/metro.scss:118` | Source at `f5644bf05` | Verified by reading |
| `metro` leaves `--cirth-motion-large-out` at `200ms` (slower than its `167ms` entrance) and `--cirth-control-press-offset` at `0.5px` | `src/presets/metro.scss:89-97` vs `src/theme/_styles.scss:51,85` | Source at `f5644bf05` | Verified by reading |
| `metro` leaves `--cirth-h1-font-size`..`h5` and `--cirth-border-width` on the core defaults | `src/presets/metro.scss` | Source at `f5644bf05` | Verified by reading |
| Neutral button border/fill contrast, 2px control strokes in joined groups, segmented chosen border, and revised heading ladder in `metro` across light, dark and `prefers-contrast: more` | `tests/presets.spec.js`, `tests/choice-marks.spec.js`, `tests/framework-specimen.spec.js`, `tests/radius-relations.spec.js`, `check:a11y` (0 violations), full `check:behavior` (4414 passed; remaining 24 fixed and re-verified green), and captures `tmp/captures/2026-12-24/metro-fidelity/` (`overflow=0` at 390px touch and 320px) | `dist/cirth.min.css` `5ef3dff0…7343dca`, `dist/presets/metro.min.css` `46ae1300…f5e`, Chromium 149, Firefox 151, WebKit 26.5, 2026-12-24 | Verified |
| Deep `metro` component pass and CSS/a11y/UX review fixes (stark `#fff`/`#000` canvas, `40/28/20/16/14px` weight `300` ladder, square `0px` badges/switches/range-bar/segmented, `oklch(56% 0.19 262.6deg)` dark checked switch >= 3.88:1 on overlays, `--cirth-range-thumb-active-color: var(--cirth-primary)` >= 5.6:1, framed progress track, high-contrast dark primary/segmented borders) | `lint`, `build`, `check:dist`, `check:tokens`, `check:prefix`, `check:package`, `check:consumer`, `check:tooling`, `docs:build` (169 pages), 15 targeted three-engine Playwright suites (880+ passed, 0 failed) and captures in `tmp/captures/2026-12-25/deep-presets/` | `dist/cirth.min.css` `d98690f7…ca09f5`, `dist/presets/metro.min.css` `8563eaf7…31c6ed`, Chromium 149, Firefox 151, WebKit 26.5, 2026-12-25 | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Dedicated fidelity spec for `metro` separate from `material` | Maintainer, 2026-12-23 | Addresses `metro`-specific flat-UI regressions and architectural identity without conflating it with `material` |
| Fix neutral-button visibility via shared `--cirth-button-secondary-*` tokens rather than restoring button shadows in `metro` | Design, 2026-12-23 (renamed 2026-12-24 to avoid `_dual.scss` collision) | `metro` is strictly flat; tokenized neutral surface/border solves flat themes generally |
| Keep `--cirth-border-width` at 1px for structural dividers (`table`, `hr`, card bands) | Design, 2026-12-23 | Avoids heavy 2px rules inside dense data tables |
| Add `--cirth-form-element-border-width` (default `var(--cirth-border-width)`, `2px` in `metro`), expand `metro` heading ladder to `40/28/20/16/14/14px` at weight `300` (superseding the initial `32/24/18/16/14/14px` draft), keep `36px` mouse controls (`44px` coarse), and use bordered flat neutral buttons | Maintainer, 2026-12-24 and 2026-12-25 | Gives `metro` crisp 2px flat controls and unmistakable signage typographic hierarchy while keeping table rules at 1px and neutral buttons clearly bounded on cards |

## Acceptance

- [x] The scope outcome follows good native defaults, few composition primitives and application recipes; any added core token leaves the default theme visually identical (`tests/nested-radii.spec.js`, `tests/docs-stack.spec.js`, `tests/surface-derivation.spec.js`, 2026-12-24).
- [x] Neutral buttons (`.secondary`, `[type="reset"]`, dialog Cancel) are visually distinct boxes against both canvas and cards in `metro` light and dark, with ≥ 4.5:1 label contrast (≥ 7:1 under `prefers-contrast: more`) and ≥ 3:1 interactive boundary contrast (`tests/presets.spec.js`, `check:a11y`, `tmp/captures/2026-12-24/metro-fidelity/`, 2026-12-24).
- [x] Popovers and styled select pickers carry crisp borders in `metro` light, dark and forced colours; dialog exits are ≤ `167ms` and `--cirth-control-press-offset` is `0px` (`tests/presets.spec.js`, 2026-12-24).
- [x] `--cirth-form-element-border-width` (`2px`) aligns flush in `.group`, `[role="search"]`, table control cells, checkboxes/radios, chosen segmented options and nav bars without height drift across Chromium, Firefox and WebKit (`tests/presets.spec.js`, `tests/choice-marks.spec.js`, `tests/framework-specimen.spec.js`, `tests/segmented.spec.js`, 2026-12-24).
- [x] All checks pass (`lint`, `build`, `check:dist`, `check:tokens`, `check:prefix`, `check:exclusion`, `check:package`, `check:consumer`, `check:tooling`, `check:a11y`, `tests/presets.spec.js` and full `check:behavior`, 2026-12-24).
- [x] Before/after captures generated in `tmp/captures/2026-12-24/metro-fidelity/` (1440px, 390px touch, 320px, light, dark, `prefers-contrast: more` light/dark, emulated `forced-colors: active`, `:focus-visible`, editorial layer) and reviewed by CSS, a11y and UX reviewers (2026-12-24; all findings resolved).
- [x] `specs/metro-preset.md`, `docs/src/pages/presets.md`, `docs/src/pages/tokens.md` and `docs/src/pages/upgrading.md` updated (2026-12-24).

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| `metro` gives neutral buttons a distinct flat fill/edge, sets `0px` press movement, tightens overlay exits, strengthens popover borders, and (if approved) adopts 2px control strokes and an expanded heading scale | `metro` users | Nothing; override individual tokens after `metro` to restore earlier defaults |

## Open questions

1. ~~**2px control borders (`--cirth-form-element-border-width`).**~~ Closed
   2026-12-24 (maintainer): add `--cirth-form-element-border-width`
   (default `var(--cirth-border-width)`, `2px` in `metro`), keeping table
   rules and structural dividers at `1px`.
2. ~~**Heading ladder in `metro`.**~~ Closed 2026-12-24 and amended
   2026-12-25 (maintainer): `40 / 28 / 20 / 16 / 14 / 14px` at weight `300`
   via `metrics.text()`.
3. ~~**Control height in `metro`.**~~ Closed 2026-12-24 (maintainer): keep
   `36px` fine-pointer (`44px` coarse).
4. ~~**Neutral button look in `metro`.**~~ Closed 2026-12-24 (maintainer):
   bordered flat button (`transparent` fill over parent surface, `2px`
   `--cirth-form-element-border-color`, subtle neutral hover wash).
