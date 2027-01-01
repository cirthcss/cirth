# The material preset

| | |
| --- | --- |
| Issue | None yet: preset round on `design/technical-language-system` |
| Status | Landed on `develop`; amended 2026-12-20 by [application presets](application-presets.md) and **amended 2026-12-24** by [material fidelity](material-fidelity.md) (4px fields, 12px cards, pill buttons, 28px/24px dialogs, tonal neutral buttons and active stacked-nav pill) |
| Baseline | `f1caa145` on `design/technical-language-system`, with `specs/default-palette.md` applied |
| Breaking | 💥 Yes: `./presets/playroom` and `dist/presets/playroom*.css` are removed, with no alias |
| Depends on | `specs/fill-labels.md` (the danger button's own label) |
| Decisions | 2026-09-29, maintainer: playroom becomes material, removed without an alias because the only known users load plain |

`playroom` is replaced by `material`, a Cirth preset with a violet palette,
tinted neutrals, regular-weight headings, 8px control corners, 12px container
corners and distinct overlay shadows. It demonstrates broad overrides of
Cirth inputs and derived roles. Consumers loading `playroom` must move to
`material` or retain their own values. The preset is defined entirely by the
local tokens below and `src/presets/material.scss`.

## Contract

### Fidelity and accessibility precedence (maintainer decision, 2026-12-27)

Cirth follows Material 3 to roughly 95% visual fidelity, and fixing any
WCAG 2.2 AA accessibility or contrast defect always takes precedence over
literal M3 token values. Where a literal M3 color, border or state fails
text contrast (`>= 4.5:1`), non-text UI contrast (`>= 3:1`), forced-colors
visibility, or high-contrast parity (`prefers-contrast: more`), the preset
adapts the token to satisfy WCAG 2.2 AA while preserving the recognizable
character of the theme.

### Loading

`dist/presets/material.css` and `.min.css`, exported as
`@cirthcss/cirth/presets/material`. Like plain, it contains only custom
properties in `@layer cirth`, makes no request, loads no font, and works with
every build, scoped ones included. `./presets/playroom` is gone from
`package.json` and from `dist/`.

### What it sets

The following Cirth input values define the base schemes.

| Cirth token | Light | Dark | Cirth role |
| --- | --- | --- | --- |
| `--cirth-primary` | `#6750a4` | `#d0bcff` | primary |
| `--cirth-canvas` | `#fef7ff` | `#141218` | page canvas |
| `--cirth-ink`, `--cirth-ink-strong`, `--cirth-form-element-color`, `--cirth-contrast-text` | `#1d1b20` | `#e6e0e9` | body, strong and control ink |
| `--cirth-muted-color` | `#49454f` | `#cac4d0` | muted ink |
| `--cirth-secondary-text` (and its underline at 50%) | `#625b71` | `#ccc2dc` | secondary |
| `--cirth-secondary-active` | `#4a4458` | `#e8def8` | active secondary text |
| `--cirth-form-element-selected-background-color` | `#e8def8` | `#4a4458` | selected option fill |
| `--cirth-contrast-surface` | `#322f35` | `#e6e0e9` | contrast fill |
| `--cirth-error` | `#8c1d18` | `#f2b8b5` | error input |
| `--cirth-link-visited-color` | `#545454` | `#969696` | visited link |

Derived roles, set on the theme roots and on every `[data-theme]` element
(`selectors.scheme-roots`, below):

| Cirth token | Value | Meaning |
| --- | --- | --- |
| `--cirth-primary-surface` | `var(--cirth-primary)` | a filled button's container is primary in both schemes |
| `--cirth-primary-on-surface` | `#fff` / `#381e72` | label on the primary fill |
| `--cirth-primary-surface-active` | `color-mix(in srgb, var(--cirth-primary-on-surface) 8%, var(--cirth-primary-surface))` | label-color hover wash over primary |
| `--cirth-primary-focus` | `var(--cirth-secondary-text)` | the focus ring is secondary |
| `--cirth-form-element-border-color` | `#79747e` / `#938f99` | control edge |
| `--cirth-muted-border-color` | `#cac4d0` / `#49454f` | separator edge |
| `--cirth-modal-overlay-background-color` | black at 32% | the scrim |
| `--cirth-danger-on-surface` (added 2026-12-20) | `#fff` / `#410e0b` | the danger label: since [depth and light](depth-and-light.md) the danger fill takes the accent fill's lightness, light in dark, and its label aliased the accent's violet; `#601410`, first chosen, fell to 4.49:1 pressed |
| `--cirth-card-box-shadow` | `0 0 0 transparent` (2026-12-10) | flat cards |
| `--cirth-button-hover-box-shadow` (amended 2026-12-20) | `0 1px 2px 0 rgb(0 0 0 / 30%), 0 1px 3px 1px rgb(0 0 0 / 15%)` | level 1 under the pointer |
| `--cirth-floating-backdrop-filter`, `--cirth-floating-background-mix` | `none`, `100%` (2026-12-10) | opaque menus and popovers |
| `--cirth-card-border-color` (amended 2026-12-20) | `var(--cirth-muted-border-color)`; the container edge from 2026-12-10 | an outlined card in outline-variant, on Cirth's raised level. A first build also put the card on the canvas and its bands on the card's colour, withdrawn the same day ([application presets](application-presets.md), scope review) |
| `--cirth-button-box-shadow` (amended 2026-12-20) | `0 0 0 1px light-dark(rgb(29 27 32 / 12%), transparent)`; `0 0 0 transparent` from 2026-12-10 | a faint on-surface ring at rest in light, so a neutral button reads as a button |
| `--cirth-button-secondary-border-color` (amended 2026-12-31, accessibility precedence) | `var(--cirth-form-element-border-color)` (`#79747e` / `#938f99`) | M3 `outline` stroke framing tonal neutral buttons (`#e8def8` / `#4a4458`) so `.secondary` holds >= 3:1 edge contrast on light (`#ece6f0`, 3.70:1) and dark (`#2b2930`, 4.41:1) dialog panels |
| `--cirth-popover-border-color` (added 2026-12-20) | `transparent`; under `prefers-contrast: more` `var(--cirth-card-border-color)` | menus and popovers without an outline, as M3 draws them, on Cirth's overlay level; the edge returns with more contrast. A first build also tinted them `#f3edf7` / `#211f26`, withdrawn the same day |

Everything else:

| Cirth token | Value | Meaning |
| --- | --- | --- |
| `--cirth-font-family`, `-display` | `Roboto, "Roboto Flex", var(--cirth-font-family-sans)` | local font preference, then Cirth system fallback |
| `--cirth-heading-font-weight` | 400 | headline and display: regular |
| `--cirth-title-font-weight` | 500 | title medium and small: medium |
| `--cirth-display-font-size` | `clamp(2.25rem, 1.5rem + 3vw, 3.5625rem)`; since 2026-12-18 each length a share of the base, `metrics.text()` ([base size](base-size.md)) | fluid display role, 36px to 57px at the default base |
| `--cirth-h1-font-size` … `--cirth-h5-font-size` (added 2026-12-20) | 28, 22, 16, 14 and 14px at the default base, `metrics.text()` | headline-medium, title-large, title-medium, title-small; h6 stays the base |
| `--cirth-border-radius` | `var(--cirth-radius-lg)`, 8px; containers derive 12px | small corner for controls, medium for cards |
| `--cirth-checkbox-border-radius` (added 2026-12-20) | 2px | a checkbox's own corner |
| `--cirth-form-element-spacing-vertical` (added 2026-12-20) | `calc(9em / 14)`; under `any-pointer: coarse` the larger of that and the core's 44px formula | 40px buttons, fields, selects and segmented options |
| `--cirth-outline-width`, `-offset` | 3px, 2px | focus indicator thickness and outer offset |
| `--cirth-box-shadow` | `0 1px 2px 0 rgb(0 0 0 / 30%), 0 2px 6px 2px rgb(0 0 0 / 15%)` | menu/popover shadow |
| `--cirth-modal-box-shadow` | `0 1px 3px 0 rgb(0 0 0 / 30%), 0 4px 8px 3px rgb(0 0 0 / 15%)` | dialog shadow |
| `--cirth-modal-overlay-backdrop-filter` | `none` | a scrim, not a blur |
| `--cirth-transition` | 200ms, `cubic-bezier(0.2, 0, 0, 1)`; since 2026-12-10 not set: it derives from `--cirth-motion-state` (200ms) and `--cirth-ease-state` (the same curve), which the preset sets ([motion system](motion-system.md)) | standard transition timing |
| `--cirth-motion-small-in`, `-small-out`, `-large-in`, `-large-out`, `-travel`, `-glide` (added 2026-12-20) | 300, 150, 500, 200, 500, 300ms | entrances and exits by size |
| `--cirth-ease-enter`, `--cirth-ease-exit`, `--cirth-ease-spring` (amended 2026-12-20) | `cubic-bezier(0.05, 0.7, 0.1, 1)`, `cubic-bezier(0.3, 0, 0.8, 0.15)`, the entrance curve | emphasized deceleration and acceleration; no overshoot |
| `--cirth-control-press-offset` (added 2026-12-20) | `0px` | a pressed button does not move |

The surface levels, the container edge, the mark and the text selection are
not set: they derive from the Cirth canvas, edges and primary.

### Increased contrast

Under `prefers-contrast: more`, the preset sets primary
`#381e72` / `#f6edff`, primary label `#fff` / `#000`, ink `#000` / `#fff`,
muted text `#322f37` / `#e6e0e9` (>= 10:1 AAA on canvas, cards and dialogs),
secondary text `#332d41` / `#f6edff`, control edge `#322f37` / `#f5eefa`,
separator edge `#49454f` / `#cac4d0`, and error
`#601410` in light. The dark error keeps its base value: the danger fill is a
deeper mix of it, and a paler candidate (`#fceeee`) would leave
the white label under 7:1. The visited link, the invalid border and the
switch track are restated so that the theme's own pass, which pins them to
the default palette, does not hand back olive values.

### Forced-scheme subtrees

A preset declares on the theme roots, and the build re-derives its derived
tokens on every `[data-theme]` element. A preset value for a derived token
therefore stopped at the edge of a forced-scheme subtree, and there the
build's formula applied to material's light `#d0bcff`: a white label on a
`#8d7fae` fill, 3.63:1. `selectors.scheme-roots`
(`src/helpers/_selectors.scss`) adds `:where([data-theme])` and
`.cirth [data-theme]` to the roots, for the derived tokens only. Each
weighs just enough to beat the build it follows: the unscoped build
re-derives at zero specificity, the scoped one at (0,1,0) inside `.cirth`.
A separate Cirth instance with its own wrapper, a scoped build under
another prefix or the isolated examples of this site, declares these
tokens on that wrapper at (0,1,0) and keeps its own. The inputs stay on
the roots: restated on a `[data-theme]` element, an input would stop a
consumer's `:root` override at that edge, which is the reach gh#92 fixed.

### What it leaves to the default

Superseded 2026-12-20 by the paragraph after it. Was: success and warning,
spacing and density, control heights (the 44px floor), the heading sizes
(set per element, not by a token), the optical tracking, the card and button
shadows (none), and the icons a data URI bakes from the default neutrals.

Amended 2026-12-20 ([application presets](application-presets.md)): the
control height (40px, 44px under a coarse pointer), the heading sizes (now
tokens) and the button's hover shadow are the preset's. Left to the
default: success and warning, the rhythm and the space inside components,
table rows, the optical tracking and the icons.

### What this does not promise

- **Pill buttons, 4px fields and 28px dialogs.** Cirth has one control
  radius and one container radius, derived from it, and no box is rounder
  than a container (`specs/radius-relations.md`). See Decisions.
- **Spring motion.** The preset uses Cirth CSS transitions and reduced-motion rules.
- **Tonal elevation overlays and dynamic colour.** The baseline scheme is
  fixed; no colour is computed from a source colour.
- **Roboto.** The preset names it; the page, or the platform, supplies it.
- **Additional component anatomy.** The preset changes tokens, with no ripple,
  floating label or extra field markup.

## Evidence ledger

"This build" is `dist/` built from this change on `f1caa145` with the palette
change applied, not yet committed. Engines: Chromium 149.0.7827.55, Firefox
151.0 and WebKit 26.5. Contrast is WCAG 2 on colours painted to an 8-bit
canvas in the engine, the worst of the four surface levels.

### Verified

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The base and increased-contrast schemes use the local token values above | Token declarations in the preset | `src/presets/material.scss` at `b75dec5cc`, inspected 2026-11-13; source only | Verified |
| The hover fill uses an 8% label-colour mix over primary | Local declaration; historical rendered values `#735eab` in light, `#c4aff4` in dark | Historical candidate `dist/` based on `f1caa145`, Chromium 149.0.7827.55; not rerun in this cleanup | Reported |
| The label holds 4.5:1 at rest, hover and pressed, both schemes; 7:1 under `more` | Light 6.44 / 5.36 / 6.50; dark 7.71 / 6.75 / 5.23; light `more` 13.15 / 10.53 / 11.88; dark `more` 18.48 / 15.46 / 11.87. Pressed is the hover fill under the 12% black wash of `content/_button.scss` | This build, three engines within 0.12 | Verified |
| The same label marks the checkbox, the switch thumb and the selected segment | Thumb on the unchecked track 4.55 light, 4.15 dark, 13.15 and 18.49 under `more`; on the checked track as the label | This build, Chromium | Verified |
| The danger label stays white and readable | 9.11:1 light, 7.28:1 dark; at least 7.07 in the simulations `tests/framework-specimen.spec.js` checks | This build, `--cirth-danger-on-surface` | Verified |
| On the application core the dark danger label is Material's error label | White on `rgb(146 49 47)` 7.77:1 light; `#601410` on `rgb(243 164 157)` 6.61:1 dark; under `prefers-contrast: more` 14.43:1 and 10.19:1, with no restatement. At `a8cb8ff8e` the dark label was the accent's `#381e72`, 6.64:1 | `dist/` of the working tree, 2026-12-20; Chromium 149, Firefox 151, WebKit 26.5; `tests/presets.spec.js` | Verified at rest |
| The dark label `#601410` holds 4.5:1 pressed | 4.49:1 in Firefox 151, 4.52:1 in Chromium 149 and WebKit 26.5, the fill read from the painted pixels under the press wash | `tmp/captures/scripts/spec7/states-contrast.cjs`, 2026-12-20 | Invalid; the label is `#410e0b` since: 8.21:1 at rest, 5.57:1 pressed, at least 8.65:1 under `prefers-contrast: more`, three engines |
| Text roles | Ink 14.86 / 11.54; muted 8.13 / 8.77; secondary 5.62 / 8.77; accent text 5.61 / 8.78; visited 6.59 / 4.75; control edge 3.96 / 4.72; every status text ≥ 7.56; under `more`, every text ≥ 7.56 and the control edge 11.44 / 13.17 | This build, three engines | Verified |
| Meter order holds | L 0.571 > 0.527 > 0.420 in light, 0.656 < 0.700 < 0.834 in dark, and under `more` | This build; `tests/meter.spec.js`, three engines | Verified |
| Signals under CVD meet the default theme's floors | Worst pair 0.043 light, 0.065 dark, 0.026 and 0.033 under `more` (floors 0.04 and 0.02); primary against danger ≥ 0.205 | This build, Chromium, the method of `tests/signal-separation.spec.js` | Verified |
| With the earlier `#b3261e` light error candidate the signals did not | `#b3261e`: error and warning marks 0.018 apart under deuteranopia, meter readings at L 0.527 and 0.501 | Same method, on the preset with the baseline error | Verified |
| Accent 94°, 84° and 97° from the error; dark `more` not judged | `#f6edff` has chroma under 0.04 | `npm run check:tooling`, `check-accent-distance` reading hex literals | Verified |
| Forced-scheme subtrees follow the preset | Nested `data-theme="dark"` in a light page: `#381e72` on `#d0bcff`, 7.71:1; without the `[data-theme]` branches, white on `#8d7fae`, 3.63:1. Same result in the scoped build, inside `.cirth` | This build, Chromium | Verified |
| An isolated Cirth instance keeps its own theme | The site's classless examples (`.cirth-classless[data-theme]`, their own accent): white on their own fill, `oklch(0.461 0.152 324)`, exactly as without the preset | This build, the Installation page, Chromium | Verified |
| The preset is 822 bytes gzipped | `npm run check:size` | This build | Verified |
| The dark visited link reads 4.5:1 on every level | `#919191` read 4.37:1 on the dark overlay level; `#969696` reads 4.66:1, and stays at least 0.12 Oklab from every other text role in normal vision and the three dichromacies. `tests/surface-depth.spec.js` now holds every text role on every level | `dist/presets/material.css` built from `b3e8fc46e`, Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5, 2026-10-23 | Verified; fixed in `b3e8fc46e` |

### Reported

| Claim | Source | Verdict |
| --- | --- | --- |
| The only known users of the presets load plain | Maintainer, 2026-09-29 | Reported |

### Invalid

| Claim | What happened | Verdict |
| --- | --- | --- |
| The scoped build ignores the preset in nested subtrees | The first harness put the probes outside any `.cirth` wrapper, so no scheme applied at all and every mode read light. Inside a wrapper the scoped build follows the preset as the unscoped one does | Invalid |
| Chromium failures in the first `check:behavior` run (seven `docs-stack` tests, three `framework-specimen` tests) | Timeouts while the machine was loaded, including a `blue` specimen this change does not touch; all pass on a rerun of the same files | Invalid |
|  A bare `[data-theme]` in `scheme-roots` is safe | `check:a11y` found the dark label `#381e72` on the default accent inside an isolated example on the Installation page: `[data-theme]` at (0,1,0) reached a separate Cirth instance and overrode its own derived tokens. Replaced by the two weighted branches above. Where: `npm run check:a11y`, this build. | Invalid  |

## Decisions

Cleanup, 2026-11-13: design rationale is stated in Cirth terms. Retired
comparison-based arguments are not local measurements; historical rendered
results retain their artifact and verdict and were not rerun for this edit.

| Decision | Basis | Rationale |
| --- | --- | --- |
| Control radius 8px, container 12px | Design, existing contract | Cirth derives containers at 1.5 times the control radius; this preset deliberately opens the default geometry |
| Rejected: 12px controls, 18px containers | Design | The resulting containers were larger than the selected Cirth preset geometry |
| Rejected: 4px controls, 6px containers | Design | Insufficient difference from the earlier Cirth default geometry |
| Rejected: pill buttons through a new button-radius token | Existing contract | "No box is rounder than the container radius" would no longer hold, and the radius test enforces it for every preset |
| Filled button in dark: light fill, dark label | Design | Keeps the label legible on the light violet fill; danger retains its separate label role ([fill labels](fill-labels.md)) |
| Rejected: primary-container with a light label in dark | Design | Rejected in favour of the selected primary fill and contrasting dark label |
| Derived roles restated on `[data-theme]` | Constraint | Without it a forced-scheme subtree falls back to the build's formula, 3.63:1 on the label |
| Hover as `color-mix(in srgb, …)` of the label over the fill | Design | The 8% sRGB mix follows `--cirth-primary` and the label if a consumer changes them |
| Light error `#8c1d18` | Constraint | The earlier error candidate left error/warning marks 0.018 apart under deuteranopia; `#8c1d18` restored the Cirth signal floors |
| Visited: achromatic, darker than the accent in light | Constraint | The violet accent and grey at the same lightness merged under tritanopia (0.031); `#545454` keeps a distinct visited role |
| Success and warning inherited | Constraint | Cirth default values retain meter order and status-text contrast |
| No card shadow, no button hover shadow | Design | Tone and outline distinguish card surfaces; overlay shadows remain stronger. Amended 2026-12-20: still no card shadow; buttons take level 1 under the pointer and a faint ring at rest in light ([application presets](application-presets.md)) |
| Removal without alias | Maintainer | Recorded in the header; the migration is a table in `docs/src/pages/upgrading.md` |
| Tests enumerate presets through `listPresetNames()` | Existing contract | `scripts/lib/presets.js` already says so; the visual, a11y, specimen and consistency lists named playroom by hand |

## Acceptance

- [x] `src/presets/material.scss`; `src/presets/playroom.scss` removed; the
      export in `package.json`, the budget in `scripts/check-css-size.js`,
      the entry in `scripts/smoke-consumer.js`.
- [x] `npm run lint`, `build`, `check:dist`, `check:tooling`, `check:size`,
      `check:package`, `check:consumer`, `check:tokens` green.
- [x] `tests/meter.spec.js`, `tests/link-visited.spec.js`,
      `tests/framework-specimen.spec.js` and `tests/docs-stack.spec.js` pass
      in the three engines after the fixes listed in the ledger.
- [x] Specimen pages `docs/src/pages/specimen/material.njk` and
      `states/material.njk`.
- [x] Migration in `docs/src/pages/upgrading.md`.
- [x] `npm run check:a11y` green in every page, every preset.
- [x] `npm run check:visual` differences reviewed; macOS baselines
      regenerated, playroom's removed. Linux baselines still to regenerate.
      The Linux set has since been regenerated by the workflow (latest
      `a324c38c4`); CI run 39861460667 on `ee5e5d343` passed 1294 visual
      captures against it.

## Migration

| If you | Then |
| --- | --- |
| Load `dist/presets/playroom.min.css` or import `@cirthcss/cirth/presets/playroom` | Load `material` instead, or copy the playroom values you want into your own stylesheet |
| Relied on playroom's rounded face, 20px flow, 300ms ease-in-out or its lightening hover | `material` has none of them; set `--cirth-font-family`, `--cirth-spacing` and `--cirth-transition` yourself |
| Use `plain` | Nothing changes |

## Open questions

1. **Icons.** The select, date, time and search icons are data URIs baked
   from the default neutrals, so under material they are an olive grey.
   Re-baking four icons per scheme and per contrast mode would roughly
   double the preset.
2. **Heading sizes.** Superseded 2026-12-20: the preset sets its own
   ladder, 28, 22, 16, 14 and 14px ([application presets](application-presets.md)).
   Was resolved: keep the Cirth content ladder from
   [default theme refresh](default-theme-refresh.md); the preset changes
   heading weight and the separate display role.
3. ~~**Plain in forced-scheme subtrees.**~~ Closed 2026-12-20: Plain is
   removed ([application presets](application-presets.md)). A preset that
   overrides derived tokens uses `scheme-roots`, as Material and Metro do.
