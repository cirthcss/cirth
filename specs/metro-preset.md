# The metro preset

| | |
| --- | --- |
| Issue | None yet: preset round on `design/technical-language-system` |
| Status | Landed on `develop`; amended 2026-12-20 by [application presets](application-presets.md) and **amended 2026-12-24** by [metro fidelity](metro-fidelity.md) (32/24/18/16/14/14px headings, 2px control strokes on 1px cards/tables, bordered neutral buttons, crisp popover borders, fast exits and zero press drop) |
| Baseline | `f1caa145` on `design/technical-language-system`, with `specs/default-palette.md` and `specs/material-preset.md` applied |
| Breaking | No: a new export and a new file. Two tests relax "the container radius is larger than the control radius" to allow both at zero |

A third Cirth preset, `metro`, uses a cobalt accent, achromatic neutrals,
square corners, no shadows, light heading weights and 20px flow spacing.
The contract is the local token set in `src/presets/metro.scss`; it requires
no external stylesheet, component implementation or font service. Consumers
who do not load it retain their current presentation.

## Contract

### Loading

`dist/presets/metro.css` and `.min.css`, exported as
`@cirthcss/cirth/presets/metro`: custom properties only, in `@layer cirth`,
no request, no font, every build.

### What it sets

| Token | Light | Dark | Meaning |
| --- | --- | --- | --- |
| `--cirth-primary` | `#0050ef` | `oklch(72% 0.14 262.6)` | cobalt; lighter in dark for legible text and active states |
| `--cirth-canvas` | `oklch(97% 0 0)` | `oklch(14% 0 0)` | a theme's background, white or black, held off the ends so the surface levels have room |
| Ink, muted, secondary text and its active step and underline, field ink, contrast text and surface, selected option | the default's steps at chroma 0, the ink one step stronger | same | achromatic neutrals |
| `--cirth-link-visited-color` | `oklch(50% 0 0)` | `oklch(65.7% 0 0)` | achromatic, as Cirth's visited always is |
| `--cirth-font-family`, `-display` | `"Segoe UI Variable", "Segoe UI", Selawik, "Open Sans", var(--cirth-font-family-sans)` | | local font preferences, then Cirth's system fallback |
| `--cirth-heading-font-weight` | 350 | | semilight content headings |
| `--cirth-display-font-weight` | 300 | | light display headings |
| `--cirth-display-font-size` | `clamp(3rem, 1.5rem + 5vw, 4.5rem)` at the default base | | display scale up to 72px; a share of `--cirth-base-size` (amended 2026-12-18, [base size](base-size.md)) |
| `--cirth-border-radius` | `var(--cirth-radius-none)` | | square |
| `--cirth-spacing` | 20px at the default base (`var(--cirth-space-5)` until 2026-12-20, when the scale came to derive from the component knob, [base size](base-size.md)) | | 20px rhythm between blocks; derived steps 10, 20, 30, 30 and 40px since the application rhythm ([application layout](application-layout.md)); the space inside components stays the core's |
| `--cirth-box-shadow` | `none`; since 2026-12-10, on every scheme root, `0 0 0 transparent` for `--cirth-elevation-1` to `-4`, `--cirth-rim`, `--cirth-box-shadow`, `--cirth-card-box-shadow`, `--cirth-modal-box-shadow`, `--cirth-button-box-shadow`, `--cirth-button-hover-box-shadow` and `--cirth-switch-thumb-box-shadow` ([depth and light](depth-and-light.md); amended 2026-12-20) | | flat, a focused control still adds its halo |
| `--cirth-floating-backdrop-filter`, `--cirth-floating-background-mix`, `--cirth-card-border-color` (amended 2026-12-20) | `none`, `100%`, the container edge | | opaque menus and popovers; a card's visible edge |
| `--cirth-modal-overlay-backdrop-filter` | `none` | | |
| `--cirth-transition` | `167ms cubic-bezier(0.1, 0.9, 0.2, 1)`; since 2026-12-10 not set: `--cirth-motion-state`, `-small-in`, `-large-in`, `-travel` and `-glide` at 167ms, `--cirth-ease-state` and `--cirth-ease-enter` on that curve, `--cirth-ease-spring` the entrance curve; the exits keep the core's ([motion system](motion-system.md); amended 2026-12-20) | | quick ease-out transition |

On every theme root and `[data-theme]` element (`selectors.scheme-roots`,
`specs/material-preset.md`): the fill is cobalt `#0050ef` in both schemes,
with the light scheme's hover (cobalt mixed 91.7%
toward black) in both; the dialog's backdrop dims to black at the default
opacities.

Under `prefers-contrast: more`: cobalt deepens to `oklch(40% 0.2 262.6)` as
text and fill in light; in dark the text lightens to `oklch(84% 0.08 262.6)`
while the fill stays at the deep cobalt, and its hover at
`oklch(34% 0.17 262.6)`; muted and secondary ink, the visited link and the
dark switch track are restated achromatic, since the theme's own pass would
hand back olive ones.

### What it leaves to the default

Status colours, control padding and heights, the structural border width,
the semibold title weight, and the switch, radio and range thumb shapes.

### What this does not promise

- **Font loading.** The stack names optional installed faces. Cirth loads no
  fonts and always falls back to its system stack.
- **Additional layouts or lateral motion.** A preset changes tokens rather
  than adding components, page transitions or application behavior.
- **White text on any accent.** Any replacement fill must retain the Cirth
  label contrast contract.

## Evidence ledger

"This build" is `dist/` built from this change on `f1caa145` with the
palette and material changes applied, not yet committed. Engines: Chromium
149.0.7827.55, Firefox 151.0 and WebKit 26.5.

### Verified: this build

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Cobalt keeps a white label; cyan does not | White on `#0050ef` 6.19:1; on `#1ba1e2` 2.90:1 | Computed on the hex values | Verified |
| The label holds at rest, hover and pressed | 6.19 / 7.47 / 8.85 in both schemes; `more` 9.71 / 12.34 / 13.61 in both. Before the hovers were pinned, dark derived a greyed blue from its input (`#4967a2`, and `#32466d` under `more`) | This build, Chromium | Verified |
| Text roles | Ink 14.45 / 15.22; muted 5.44 / 6.36; secondary 6.55 / 7.51; visited 5.04 / 5.41; accent text 5.19 / 6.82; control edge 3.18 / 3.49; status text ≥ 7.99; under `more` every text ≥ 7.79 | This build, Chromium | Verified |
| The checked fill against the dark page | 2.75:1 (the default theme: 1.84:1); the white mark carries the state, as in the default | This build, Chromium | Verified |
| Meter order holds | Same as the default: the preset sets no status input | `tests/meter.spec.js` | Verified |
| Signals under CVD meet the default theme's floors | Worst pair 0.048 light, 0.054 dark, 0.037 and 0.042 under `more`; with the visited link at L 0.40 the light worst was 0.028 (success text and visited, deuteranopia) | This build, Chromium, the method of `tests/signal-separation.spec.js` | Verified |
| Accent 123° from the error | 123.4° in every mode | `scripts/check-accent-distance.js`, which now reads a single accent on the theme roots as both schemes | Verified |
| Cobalt is 0.079 ΔOklab from plain's light accent | `#0050ef` against `#1c65c8` | Computed | Verified |
| The preset is 695 bytes gzipped | `npm run check:size` | This build | Verified |

### Reported

| Claim | Source | Verdict |
| --- | --- | --- |
| Every optional font name resolves on its target platform | Not tested on the macOS machine used for the historical run; the system stack remains the fallback | Reported |

### Invalid

| Claim | What happened | Verdict |
| --- | --- | --- |
| An inspected palette was claimed to include taupe `#87794E` | The inspected palette did not include that value; it cannot justify a Cirth input | Invalid |
|  Cobalt can be the dark input | `check:a11y` failed the metro states specimen in dark: an accordion summary's active text, derived from the input (`l × 1.124`), stayed under 4.5:1 on black. Where: `npm run check:a11y`, first run with metro. | Invalid  |
|  The customization example's link failed target size because of metro | It failed only under metro because this machine has Open Sans installed, whose taller line box put the link 11.5px from the button above it; the default face left exactly 12.0px, the threshold. The example set its buttons as bare inline children of a `div`, so the paragraph after them took no flow space; they now sit in a paragraph, and the link is 28px clear. Where: `npm run check:a11y`; `docs/src/content/demos/customization.html`. | Invalid  |

## Decisions

Cleanup, 2026-11-13: design rationale is stated in Cirth terms. Retired
comparison-based arguments are not local measurements; historical rendered
results retain their artifact and verdict and were not rerun for this edit.

| Decision | Basis | Rationale |
| --- | --- | --- |
| Cobalt | Design | Keeps a white label at 6.19:1 and remains 123° from the Cirth error hue |
| Rejected: cyan `#1ba1e2` | Constraint | White on it reads 2.90:1, below the Cirth label floor |
| Considered, not taken: indigo `#6A00FF` | Design | Keeps a white label and differs from other Cirth presets; cobalt was selected |
| One fill for both schemes; a light cobalt as the dark input | Design, constraint | A constant fill keeps label contrast stable; a lighter dark input keeps active text above 4.5:1 |
| Near white and near black, not white and black | Constraint | The raised level needs room above the canvas in light (plain.scss), the recessed one below it in dark |
| Achromatic neutrals, ink one step stronger | Design | Keeps the accent as the only chromatic neutral-surface signal |
| Radius none; switch, radio and range thumb keep their shapes | Existing contract | A shape is the control's meaning (`specs/radius-relations.md`); the derived radii all reach zero with the knob |
| The radius tests accept zero and zero | Existing contract | `theme/_styles.scss` derives every radius so that zeroing the knob zeroes cards too; "container is 1.5 times the control" still holds |
| No shadows, no blur, a black backdrop | Design | Metro is flat; a floating surface keeps its level and its edge |
| Headings 350, display 300, titles 600 | Design | A light content/display hierarchy distinguishes the preset while titles retain stronger emphasis |
| ~~32px for the 3xl step~~ Withdrawn 2026-12-18 | Maintainer ([editorial layer](editorial-layer.md), question 1) | The headings read their own ladder since [density and metrics](density-and-metrics.md), so the 3xl step no longer reached h1; Metro keeps the core's ladder and takes its heading character from weight |
| Flow at 20px | Design | Existing spacing primitive; derived flow steps remain proportional |
| 167ms ease-out | Design | Quick feedback using the existing transition token |
| Visited at L 0.50 in light | Constraint | A darker grey met the success text under deuteranopia |

## Acceptance

- [x] `src/presets/metro.scss`; export, size budget, consumer smoke test.
- [x] Specimen pages `docs/src/pages/specimen/metro.njk` and
      `states/metro.njk`; the visual, a11y and specimen lists pick it up
      through `listPresetNames()`.
- [x] `npm run check:tooling` (`check-accent-distance`), `check:size`,
      `check:package`, `check:consumer`.
- [x] `npm run check:behavior`, `check:a11y` and `check:visual` with the
      preset in place; macOS baselines regenerated, Linux ones still to
      regenerate.
      The Linux set has since been regenerated by the workflow (latest
      `a324c38c4`); CI run 39861460667 on `ee5e5d343` passed 1294 visual
      captures against it.

## Open questions

1. ~~**Cobalt beside plain.**~~ Closed 2026-12-20: Plain is removed
   ([application presets](application-presets.md)), so cobalt is the only
   blue preset.
2. **The switch.** Resolved for this preset: retain Cirth's switch shape
   under [radius relations](radius-relations.md).
3. **Stroke width.** Resolved: retain Cirth's shared structural border width.
