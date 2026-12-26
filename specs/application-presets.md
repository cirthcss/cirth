# Application presets

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 7; maintainer decisions of 2026-12-01 and 2026-12-20 |
| Status | Implemented in the working tree, 2026-12-20, uncommitted: Plain removed; Material as close to its own design language as the existing tokens carry it (maintainer, 2026-12-20); Metro unchanged in its compiled output; reviewed (CSS, accessibility, UX) and the fixes verified the same day. Draft of 2026-12-06, **amended 2026-12-20** on the source of `a8cb8ff8e`, where specs 3 and 4 had already retuned most of both presets. Open: the two questions below |
| Baseline | `a8cb8ff8e` on `docs/recipes-page`, package 0.17.0: `dist/cirth.min.css` `01c20cb1…387a9aa3`, `dist/presets/material.min.css` `e54eaf2d…b720c8b1a`, `dist/presets/metro.min.css` `936d02b7…2d6f347a`, rebuilt identical in an isolated copy, 2026-12-20. The draft's baseline was `dd2799b1f`, `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes: Plain is removed (`./presets/plain`, `./presets/plain.css` through the wildcard export, `dist/presets/plain*.css`); Material changes its control height, heading ladder, motion, menu and card surfaces and its dark danger label; Metro, since 0.17, no longer sets `--cirth-font-size-3xl` or `--cirth-transition` and turns depth off through the elevation tokens |
| Related / supersedes | Revises [material preset](material-preset.md) and [metro preset](metro-preset.md) (both amended 2026-12-20); the editorial presentation is the class `.editorial` of [editorial layer](editorial-layer.md), orthogonal to the presets (maintainer, 2026-12-18), not an editorial version of each; the sizes follow [base size](base-size.md); the tokens they set belong to [depth and light](depth-and-light.md) and [motion system](motion-system.md) |

Material and Metro become application presets: each keeps its identity on
top of the new core, through tokens only. Metro is flat, square, cobalt,
quick and opens the rhythm between blocks to 20px. Material follows its own
design language as closely as Cirth's existing tokens allow (maintainer,
2026-12-20): violet roles, Roboto, 40px controls, its heading ladder, 8px
and 12px corners, outlined cards, menus without an edge and its emphasized
motion.
Plain is removed. If you load Plain, copy its declarations, listed under
Migration, into your own stylesheet. Either preset combines with the
editorial layer.

## Scope and API review

Outcome: **Existing primitive** (presets) retuned through existing tokens;
one **removal** with a migration. No token or class is added.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Keep Plain | The maintainer removed it (2026-12-01) | Rejected |
| Material and Metro unchanged | They would carry reading density and the 0.17 depth over the application core | Rejected |
| Material and Metro retuned with the new tokens | Token-only, `check:dist`'s preset invariant holds | **Chosen** |
| Editorial versions of the default theme, Material and Metro | One class, `.editorial`, in an opt-in stylesheet, holds a region and combines with any preset ([editorial layer](editorial-layer.md)) | Superseded 2026-12-18 (maintainer) |
| Material at the core's density, its identity in colour, shape, type, depth and motion only | Recommended 2026-12-20 (design), as Metro does since that day | Superseded 2026-12-20 (maintainer): Material follows its own design language, density included |
| Material's density through `--cirth-component-spacing` (20 or 24px) | Measured 2026-12-20: the knob pads every card, band, cell, notice and popover (16, 12, 12, 12 by 16, 8 by 12px become 20, 15, 15, 15 by 20, 10 by 15px at 20px); Material's own cards are 16px, the core's value, and the knob moves no control | Rejected 2026-12-20 (design, under the maintainer's criterion); `tmp/captures/2026-12-20/spec7/5-material-component-spacing.png` |
| Material as close to its own design language as the existing tokens allow | Controls, headings, card edge, menu edge, elevation on hover, checkbox corner, press and motion are tokens; see the contract | **Chosen** (maintainer, 2026-12-20) |
| Material's container tones: tinted menus (`#f3edf7` / `#211f26`), cards on the canvas, card bands without a tone | Built 2026-12-20 and reviewed: the core reads these tokens beyond the card. The picker's hovered option is the card band's tone and a neutral notice is the card's level, so a tinted menu inverted the hover (lighter than the menu in light, darker in dark) and a card on the canvas left the notice on the page's colour; in dark the menu stood 1.14:1 over a card, under the 1.15:1 of [depth and light](depth-and-light.md) | Withdrawn 2026-12-20 (design, after the CSS, accessibility and UX reviews): Material keeps Cirth's levels and outlines its cards |
| New tokens for what the existing ones cannot carry: pill-shaped buttons with square fields, a neutral button's own colours, a dialog's radius and padding apart from a card's, the navigation's current-item indicator | The maintainer asked for the tokens at hand; each would need its own scope review | Out of scope; listed under Contract, "not promised" |

API cost: one export and two dist files removed; `check:consumer` (it
pinned `./presets/plain` and `./presets/plain.css`), the specimen pages and
every test that named Plain updated; the bundle manifest, `check:prefix`,
`check:tokens`, the visual and accessibility matrices and the docs preset
picker enumerate `src/presets/` (`scripts/lib/presets.js`), so they drop
Plain with its source. Testing: `tests/presets.spec.js`. Documentation:
Presets, Package, Upgrading (Plain's declarations).

## Contract

Both presets: custom properties only, in `@layer cirth`, on the theme roots
and, for derived roles, on every scheme root (`selectors.scheme-roots`);
loaded after the main stylesheet, in every build; no request, no font.
Pixel values below are at the default base (14px text). How each follows
the base: `metrics.text()` keeps a size of text in ratio to the base;
`metrics.base()` keeps an object at its pixels from 14 to 16px of text;
`em` follows the control's own text; radii, borders, shadows, durations and
the touch floor (`2.75rem`) do not follow it ([base size](base-size.md)).
A preset's canvas is a value, never derived from a surface level (the
levels derive from the canvas).

### Material

On today's source (amended 2026-12-20, maintainer: as close to Material's
own design language as the existing tokens allow).

| Area | Tokens | Value | Follows the base |
| --- | --- | --- | --- |
| Colour roles | primary, canvas, ink, muted, secondary text and steps, selected option, contrast, error, visited | As [material preset](material-preset.md), unchanged | No |
| Type | `--cirth-font-family`, `-display` | `Roboto, "Roboto Flex"`, then Cirth's system stack | |
| | `--cirth-heading-font-weight`, `--cirth-title-font-weight` | 400 (h1, h2, display), 500 (h3 to h6) | |
| | `--cirth-h1-font-size` … `--cirth-h5-font-size` (amended 2026-12-20, maintainer) | 28, 22, 16, 14, 14px: h1 headline-medium, the page's title; h2 title-large, a card's or a dialog's; title-medium and title-small at the title weight; h6 stays the base, 14px. A first build gave h1 24px (headline-small): 1.09 times h2, too close for a page title (UX review) | `metrics.text()` |
| | `--cirth-display-font-size` | `clamp(36px, 24px + 3vw, 57px)` | `metrics.text()` for each length |
| Shape | `--cirth-border-radius` | 8px (`--cirth-radius-lg`); containers derive 12px | No |
| | `--cirth-checkbox-border-radius` (amended 2026-12-20) | 2px | No |
| Density | `--cirth-form-element-spacing-vertical` (amended 2026-12-20, maintainer) | `calc(9em / 14)`: 9px at 14px, so buttons, fields, selects and segmented options are 40px; under `any-pointer: coarse` the larger of that and the core's 44px formula, so a control on 16px text (an editorial region) keeps its 46.6px | `em` |
| | Rows, `--cirth-spacing`, `--cirth-component-spacing` | The core's: 32px rows, 16px rhythm, 16px card inset | As the core |
| Focus | `--cirth-outline-width`, `-offset`, `--cirth-primary-focus` | 3px, 2px, the secondary role | No |
| Depth | `--cirth-box-shadow` | Menus and popovers: `0 1px 2px 0 rgb(0 0 0 / 30%), 0 2px 6px 2px rgb(0 0 0 / 15%)` | No |
| | `--cirth-modal-box-shadow` | Dialogs: `0 1px 3px 0 rgb(0 0 0 / 30%), 0 4px 8px 3px rgb(0 0 0 / 15%)` | No |
| | `--cirth-card-box-shadow` | `0 0 0 transparent`: flat cards | |
| | `--cirth-button-box-shadow` (amended 2026-12-20) | `0 0 0 1px light-dark(rgb(29 27 32 / 12%), transparent)`: flat at rest, with a faint ring of the on-surface colour in light on every raised button (filled, danger, contrast, neutral, `.button`, the file button), imperceptible on a fill and what makes a neutral button on a card or a dialog read as a button; none in dark, where its level does. Outline, ghost, grouped and disabled buttons drop it, as in the core | |
| | `--cirth-button-hover-box-shadow` (amended 2026-12-20) | Under the pointer: `0 1px 2px 0 rgb(0 0 0 / 30%), 0 1px 3px 1px rgb(0 0 0 / 15%)` | No |
| | `--cirth-control-press-offset` (amended 2026-12-20) | `0px`: a pressed button does not move | |
| Surfaces | `--cirth-card-border-color` (amended 2026-12-20) | The separator edge, `--cirth-muted-border-color` (`#cac4d0` / `#49454f`): an outlined card on Cirth's raised level, its bands Cirth's | |
| | `--cirth-popover-border-color` (amended 2026-12-20) | `light-dark(transparent, var(--cirth-card-border-color))`: menus, popovers and select pickers on Cirth's overlay level, with no edge in light, where the shadow carries them, and the cards' edge in dark, where a black shadow does not and a popover in a dialog shares the panel's level; under `prefers-contrast: more` the cards' edge in both; forced colours paint it | |
| | `--cirth-floating-backdrop-filter`, `--cirth-floating-background-mix`, `--cirth-modal-overlay-backdrop-filter` | `none`, `100%`, `none`: opaque menus and popovers, a scrim without a blur | |
| | `--cirth-modal-overlay-background-color` | Black at 32% | |
| Fills | `--cirth-primary-surface`, `-surface-active`, `--cirth-primary-on-surface` | The primary in both schemes, an 8% wash of its label under the pointer, white or `#381e72` | |
| | `--cirth-danger-on-surface` (amended 2026-12-20, maintainer and design) | `#fff` / `#410e0b`: in dark the danger button, light like every Material fill, takes a dark red of the error palette instead of the violet label. The maintainer chose `#601410`, the palette's on-error; measured pressed, under the core's wash, it read 4.49 to 4.52:1, so the label is one tone deeper (error10): 8.2:1 at rest, 5.6:1 pressed; under `prefers-contrast: more` it holds without a restatement | |
| Motion | `--cirth-motion-state`, `--cirth-ease-state` | 200ms on the standard curve `cubic-bezier(0.2, 0, 0, 1)` | No |
| | `--cirth-motion-small-in`, `-small-out`, `-large-in`, `-large-out`, `-travel`, `-glide` (amended 2026-12-20) | 300, 150, 500, 200, 500 and 300ms | No |
| | `--cirth-ease-enter`, `--cirth-ease-exit`, `--cirth-ease-spring` (amended 2026-12-20) | Enter on an emphasized deceleration `cubic-bezier(0.05, 0.7, 0.1, 1)`, exit on an emphasized acceleration `cubic-bezier(0.3, 0, 0.8, 0.15)`; the spring is the entrance curve, with no overshoot | No |

Under `prefers-contrast: more`, Material keeps its high-contrast scheme
(as [material preset](material-preset.md)); the danger label needs no
restatement.

Not promised (amended 2026-12-20; **superseded for Material by
[material fidelity](material-fidelity.md), 2026-12-24**): pill-shaped
buttons, 4px fields, tonal neutral buttons, 28px/24px dialogs and tonal
active stacked-nav pills were subsequently implemented through dedicated
core tokens in `specs/material-fidelity.md`; Metro high-contrast active
borders and opaque secondary underlines were amended on 2026-12-26
(`A1-29`). The rest of this section records the 2026-12-20 baseline: pill-shaped buttons (Cirth has one
control radius, which fields share, and no box is rounder than a container,
[radius relations](radius-relations.md)); a dialog's larger radius and
inset, and a dialog without an outline (a dialog's panel is a card: 12px,
16px, the card's edge); a tonal neutral button and a tonal chosen segment
(`.secondary` and the segmented glider read the raised level, which is the
cards' and, in light, the overlay's); menus in a container tone (the
picker's hover and the notice read the levels, see the scope review); a
pill indicator for the current navigation item (the core's fill, weight and
bar); a focused button without its hover shadow and its 20% halo (the core
draws the hover state on `:focus` too, and the halo has no token; on the
dialog's close button the panel clips the halo, which is decorative, while
the ring stays inside the target); floating
labels; 56px fields; the per-heading line heights of its ladder (the core's
ratios apply). A table keeps the core's rows: the design language defines
no data table.

### Metro

On today's source; its own spec, [metro preset](metro-preset.md), is
amended to match (2026-12-20).

| Area | Tokens | Value | Follows the base |
| --- | --- | --- | --- |
| Colour | primary, canvas, achromatic neutrals, visited | As [metro preset](metro-preset.md) | No |
| | `--cirth-primary-surface`, `-surface-active` (scheme roots) | `#0050ef` in both schemes, hover mixed 91.7% toward black | |
| Type | `--cirth-font-family`, `-display` | `"Segoe UI Variable", "Segoe UI", Selawik, "Open Sans"`, then Cirth's system stack | |
| | `--cirth-heading-font-weight`, `--cirth-display-font-weight` | 350, 300; the core's heading ladder; no `--cirth-font-size-3xl` (amended 2026-12-18) | |
| | `--cirth-display-font-size` | `clamp(48px, 24px + 5vw, 72px)` | `metrics.text()` |
| Geometry | `--cirth-border-radius` | `--cirth-radius-none`: square boxes; radio, switch and range thumb keep their shapes | No |
| Space | `--cirth-spacing` (amended 2026-12-20) | 20px, `metrics.base(20px)`: flow steps 10, 20, 30, 30 and 40px; 10, 20, 40, 60 and 100px under the editorial layer | `metrics.base()` |
| | `--cirth-component-spacing` | Not set: the space inside components stays the core's | As the core |
| Flat (scheme roots) | `--cirth-elevation-1` … `-4`, `--cirth-rim`, `--cirth-box-shadow`, `--cirth-card-box-shadow`, `--cirth-modal-box-shadow`, `--cirth-button-box-shadow`, `--cirth-button-hover-box-shadow`, `--cirth-switch-thumb-box-shadow` | `0 0 0 transparent`, so a focused control still adds its halo | |
| | `--cirth-floating-backdrop-filter`, `--cirth-floating-background-mix`, `--cirth-modal-overlay-backdrop-filter` | `none`, `100%`, `none` | |
| | `--cirth-card-border-color` | The container edge: a floating surface is told apart by its level and its edge | |
| | `--cirth-modal-overlay-background-color` | Black at 37.5% light, 75% dark | |
| Motion | `--cirth-motion-state`, `-small-in`, `-large-in`, `-travel`, `-glide` | 167ms each; the exits keep the core's | No |
| | `--cirth-ease-state`, `--cirth-ease-enter`, `--cirth-ease-spring` | `cubic-bezier(0.1, 0.9, 0.2, 1)`, a sharp ease-out; no spring | No |

The draft's `--cirth-button-background-image: none` and
`--cirth-control-lift: 0px` are withdrawn: neither token exists since
2026-12-10 (buttons of direction B, no hover lift; [motion
system](motion-system.md)).

### Plain removed

`src/presets/plain.scss`, `dist/presets/plain.css` and `.min.css`, and the
export `./presets/plain` are removed; `./presets/plain.css` stops
resolving through the wildcard export. Its declarations, listed under
Migration, are what a consumer copies.

### With the editorial layer

Load Cirth, then the preset, then `cirth.editorial.css`. The layer's sizes
are its own (base 16px, its heading ladder and display range, 44px rows,
the 960px measure); a preset keeps its colours, weights, radii, depth,
motion, its rhythm knob (Metro's 20px) and its control padding: in a
Material region a control is 24 + 2 × 10.29 + 2 = 46.6px.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Presets may only override custom properties | `scripts/check-dist.js` | Source | Verified by reading |
| `check:consumer` pins `./presets/plain` and `./presets/plain.css` | `scripts/smoke-consumer.js`, lines 60 and 78 at `a8cb8ff8e` | Source | Verified by reading |
| Deriving the canvas from the raised level is circular and invalidates edges and surfaces | Variant C before its correction | Chromium 149 | Verified (Chromium only) |
| Material and Metro read correctly on the new core | Not built | None | Reported (2026-12-06); superseded by the rows below |
| At `a8cb8ff8e` both presets draw the application screen, its dialog and popover, and a text page under the editorial layer, in light and dark, at 1440 and 390px | `tmp/captures/2026-12-20/spec7/1-presets-screen-1440.png`, `2-presets-screen-390.png`, `3-presets-overlays.png`, `4-presets-editorial.png`: the shell example with a notice, badges, selection, a settings form, a popover and a dialog | `dist/` of `a8cb8ff8e`, Chromium 149, reduced motion | Verified (Chromium only) |
| At `a8cb8ff8e` a Material danger button in dark is a light fill with the accent's violet label, 6.64:1; Material's error label gives 6.61:1 | Computed colours painted to a canvas, WCAG 2 | Same artifact, Chromium 149; `7-material-danger-label.png` | Verified |
| The component knob at 16, 20 and 24px moves under Material a card's inset (16, 20, 24px), its band (12 by 16, 15 by 20, 18 by 24px), a cell's sides (12, 15, 18px), a notice (12 by 16 to 18 by 24px) and a popover (8 by 12 to 12 by 18px), and no row (32px), control (36px) or paragraph gap (16px) | `tmp/captures/scripts/spec7/knob-measure.cjs` | Same artifact, Chromium 149 | Verified |
| First build of this change: Plain gone; Material with 40px controls, a 24px h1, cards on the canvas without a band tone, `#f3edf7` / `#211f26` popovers without an edge, the dark danger label `#601410` | `tests/presets.spec.js`, 12 tests: 7 of them failed on the `a8cb8ff8e` build in Chromium, all 12 passed after it; the three-engine matrix of 2601 tests passed | `dist/` of the working tree, 2026-12-20 (`dist/presets/material.min.css` `3ab3cb0c…a1bc0473`); Chromium 149, Firefox 151, WebKit 26.5 | Verified for that build; revised after the reviews (rows below) |
| Material's button labels on their fills, first build | Primary 6.44 and 7.71:1, danger 7.77 and 6.61:1 (light, dark) at rest; under `prefers-contrast: more` 13.15, 18.48, 14.43 and 10.19:1 | `tmp/captures/scripts/spec7/danger-more.cjs`; three engines, identical | Verified at rest; the pressed state below |
| The dark danger label `#601410` holds 4.5:1 in every state | Pressed, under the core's wash, the painted fill `rgb(203 133 127)` gives 4.49:1 in Firefox 151 and 4.52:1 in Chromium 149 and WebKit 26.5 | `tmp/captures/scripts/spec7/states-contrast.cjs`, the fill read from the painted pixels | Invalid; the label is `#410e0b` since |
| After the review fixes, every label of Material's primary and danger buttons holds 4.5:1 at rest, hovered, focused and pressed | Lowest: primary hovered in light 5.36:1; danger pressed in dark 5.57:1 (`#410e0b`); under `prefers-contrast: more` at least 8.65:1 | Same script, `dist/` of the working tree after the fixes; Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| Material before and after on the application screen (1440 and 390px), its dialog and popover, and under the editorial layer, light and dark | `tmp/captures/2026-12-20/spec7/8-material-before-after-1440.png` to `11-material-before-after-390-editorial.png` | `a8cb8ff8e` against the working tree, Chromium 149 | Verified (Chromium only) |
| A popover in Material's container tone on a card at the raised level has no visible edge in dark | First implementation of this change: `#211f26` over a card at `oklch(from canvas l + 0.06)`, no border; the card on the canvas, as outlined cards are, restores the step | Same run, before the card moved to the canvas | Verified that it had none |
| The card on the canvas restores the dark menu's step | The step it restored is 1.14:1 (`#211f26` on `#141218`), under the 1.15:1 of [depth and light](depth-and-light.md); over a dialog's panel the menu is darker than the panel | Computed from the values by the CSS and accessibility reviews, 2026-12-20; not painted | Invalid; the container tones are withdrawn |
| A tinted menu and a card on the canvas leave the rest of the core intact | The picker's hovered option paints the card band's tone, so it was lighter than the menu in light (`#fef7ff` on `#f3edf7`) and darker in dark; a neutral notice paints the card's level, so it took the page's colour | Read in `src/forms/_basics.scss` and `src/components/_notice.scss` by the CSS and accessibility reviews, 2026-12-20; computed, not painted | Invalid; withdrawn with the container tones |
| Under `prefers-contrast: more` Material's popovers and pickers keep the edge the core restores | The first build declared the popover's edge transparent in every mode, after the core's more-contrast pass: no edge. Fixed: the edge is the card's again under more contrast, `#49454f` / `#cac4d0`, at least 3:1 on the page | Reviews of 2026-12-20; `tests/presets.spec.js` (fails on the first build), `13-material-more-contrast-popover.png`; three engines | Verified; fixed |
| A neutral button reads as a button in Material's light scheme | It was the raised level with no edge and no ring, about 1.05:1 on the page and 1:1 on a dialog's panel (UX review): Export, Filter, Discard and Cancel read as text, at `a8cb8ff8e` already. A faint ring of the on-surface colour at rest, in light only, makes them buttons | `9-material-before-after-detail.png`, `8-…-1440.png`; Chromium 149 | Verified (Chromium only) |
| Under a coarse pointer a Material control is never shorter than with a mouse | On 16px text the coarse formula gave 44px against the mouse's 46.6px (UX review, from the source); the coarse value is now the larger of the two | `tests/presets.spec.js`, editorial page under touch emulation, in the engines that report `any-pointer: coarse` | Verified |
| The dialog's close button keeps its whole focus ring | Its target reaches into the panel's padding and the panel scrolls, so a ring drawn outside it was clipped from 40px controls (Material) and 44px ones (any coarse pointer, in the core too). The ring is drawn inside the target since (core) | `tests/modal.spec.js`: 4 of its 6 new cases (40 and 44px, left to right and right to left) fail on the `a8cb8ff8e` build and pass after; `14-close-focus-ring.png` | Verified; fixed |
| Metro's compiled output is unchanged | `dist/presets/metro.min.css` `936d02b7…2d6f347a` before and after; the source changed in comments only; `12-metro-before-after.png` | Same builds | Verified |
| Two suites held every preset to a value the core derives: a nav control at most the core's 36px (`framework-specimen`), a checkbox at exactly `min(control, sm)` (`radius-relations`) | Each failed on Material's 40px controls and 2px checkbox; each now states the relation it guards: a nav control as tall as the preset's own controls (equal, as `components/_nav.scss` says; a first amendment allowed shorter, CSS review); a checkbox at most the derived corner, exactly it in the default and Metro. The exemption first written in `surface-depth` for a flat band left with the flat band | Chromium 149 | Verified; the tests amended, [radius relations](radius-relations.md) amended |
| In dark, a Material popover or select picker inside a dialog has an edge | After the container tones were withdrawn the popover had the panel's level (1:1) and no edge, the black shadow unseen (verification round, accessibility and UX). The cards' edge in dark since; light keeps none, where the shadow reads | `tests/presets.spec.js` (dark: the popover's edge is the card's); `16-material-after-forced-picker-dialog.png`, the picker and a popover in the dialog; Chromium 149, Firefox 151, WebKit 26.5 | Verified; fixed |
| The touch capture shows the fine-pointer layout | Read by the accessibility verification from the image's scale. The state logged during the capture: `any-pointer: coarse` true, button 44px, field 45.4px, table row 45.1px, option 44.1px | `tmp/captures/scripts/spec7/after-extra.cjs`, Chromium 149 | Invalid: the capture is the coarse layout |
| On the dialog's close button the panel still clips the 20% halo | The ring is inside the target; the halo, drawn outside, meets the panel's edge at 40px controls (`14-close-focus-ring.png`) | CSS and UX verification, 2026-12-20 | Verified; accepted as decorative |
| A stale `dist/presets/plain.css` could resolve through `./presets/*` | `scripts/smoke-consumer.js` now lists `./presets/plain` and `./presets/plain.css` among the paths that must not resolve (CSS review) | `npm run check:consumer` | Verified |
| Full check and behavior suite on the final phase-3 working tree | `lint`, `build`, `check:dist`, `check:tokens`, `check:prefix`, `check:exclusion` (31 partials), `check:package`, `check:consumer`, `docs:build` with link check, `check:tooling`, and full `check:behavior` (4395 passed, 67 skipped, 0 failed in 15.2m) | Isolated copy of the working tree, 2026-12-23 (`dist/cirth.min.css` `9808b6bc…ae36267`, `dist/presets/material.min.css` `6b1ce5cb…835b3381`, `dist/presets/metro.min.css` `936d02b7…9f6d347a`); Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| The only known users of the presets load Plain | Maintainer, 2026-09-29 ([material preset](material-preset.md)) | Not reproduced | Reported |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Plain removed | Maintainer, 2026-12-01 | Recorded without a rationale |
| Material and Metro retuned through tokens | Design | Keeps the preset invariant |
| A canvas is a value in every preset | Measurement | A derived canvas is circular |
| The editorial presentation is one class, orthogonal to the presets; no editorial preset | Maintainer, 2026-12-18 ([editorial layer](editorial-layer.md)) | It holds a region and combines with any identity |
| Metro leaves the space inside components to the core and opens the rhythm to 20px | Maintainer, 2026-12-20 ([base size](base-size.md)) | Metro's grid is a rhythm between blocks, not a padding |
| Material follows its own design language as closely as the existing tokens allow, density included; the knob, or any token, may serve | Maintainer, 2026-12-20 | Answer to the density question: identity over a shared density for this preset |
| Material leaves `--cirth-component-spacing` to the core | Design, 2026-12-20, under the maintainer's criterion | Its cards are 16px, the core's inset; the knob moves no control, while its 40px controls are its density |
| Material's dark danger label is its error label, `#601410`. Superseded the same day by `#410e0b` (below) | Maintainer, 2026-12-20 | The violet accent label on a red fill read as a different family; one declaration in the preset, the core unchanged |
| No new token for pills, a tonal neutral button, a dialog's own radius and inset, or a navigation indicator | Maintainer, 2026-12-20 ("the tokens at hand") | Each needs its own scope review; recorded as not promised |
| Material keeps Cirth's surface levels and outlines its cards; its container tones (tinted menus, cards on the canvas, cards without a band tone) are withdrawn | Design, 2026-12-20, after the CSS, accessibility and UX reviews | The picker's hover and the notice read those tokens: a tinted menu inverted the hover, a card on the canvas flattened the notice, and the dark menu stood at 1.14:1 |
| The menu's edge returns under `prefers-contrast: more`, and stays in dark | Design, 2026-12-20 (reviews and their verification) | The core restores it under more contrast so that reading does not rest on a shadow; in dark a black shadow does not read, and a popover in a dialog has the panel's level (1:1 without an edge) |
| A faint on-surface ring at rest on buttons, in light only | Design, 2026-12-20 (UX review) | A neutral button on a card read as text; the ring is the least that makes it a button, and none in dark, where its level does it |
| h1 28px (headline-medium). Rejected: 24px (headline-small), 1.09 times h2 | Design, 2026-12-20 (UX review) | A page title has to lead the card titles at 1440 and at 390px |
| The coarse density is the larger of Material's and the core's 44px | Design, 2026-12-20 (UX review) | A floor, not a ceiling: on 16px text the mouse's 46.6px holds |
| The dark danger label is `#410e0b`, one tone deeper than the `#601410` the maintainer chose | Design, 2026-12-20, measured; confirmed by maintainer, 2026-12-23 | `#601410` fell to 4.49:1 pressed; the deeper red keeps the family and 5.6:1 |
| Official design-language links stay in `docs/src/pages/presets.md`, separate from core specs and source | Maintainer, 2026-12-23 | The presets explicitly document those styles; core specs and source keep their own formulas without external citations |
| Dedicated follow-up fidelity specs for `material` and `metro`, evaluating new core tokens only where they improve general customization or cross-theme behavior | Maintainer, 2026-12-23 | Keeps core token growth disciplined while allowing each preset its own fidelity pass |
| The dialog's close button draws its focus ring inside its target | Accessibility review, 2026-12-20; a bug fix of the core | The panel clipped a ring drawn outside from 40px controls on, and under any coarse pointer in the core |

## Acceptance

- [x] The scope outcome follows good native defaults, few composition primitives and application recipes; no core API is added.
- [x] Material and Metro on the application screen, light and dark, 1440 and 390px, and with the editorial layer, captured before and after and reviewed; with 320px, touch, more contrast, emulated forced colours, the open picker and overlays in a dialog (`tmp/captures/2026-12-20/spec7/`, sheets 8 to 16); three reviews and a verification round.
- [x] Material's contract above holds in three engines: 40px controls (44px under a coarse pointer), its heading ladder at the base and following it, its surfaces, depth, motion tokens and the dark danger label (`tests/presets.spec.js`).
- [x] Plain gone from the source, exports, dist, manifest, checks, tests, specimen pages and the docs picker; Upgrading lists its declarations (`dist/` of the working tree, 2026-12-20; `npm run check:consumer` holds both removed subpaths sealed).
- [x] `check:dist`, `check:package`, `check:consumer`, `check:prefix`, `check:tokens` green, with `lint`, `check:exclusion`, `check:tooling`, `docs:build` with its link check and the full `check:behavior` suite (4395 passed, 67 skipped, 0 failed; isolated copy of the working tree, 2026-12-23; `dist/cirth.min.css` `9808b6bc…ae36267`, `dist/presets/material.min.css` `6b1ce5cb…835b3381`, `dist/presets/metro.min.css` `936d02b7…9f6d347a`).
- [x] [Material preset](material-preset.md) and [metro preset](metro-preset.md) amended where their values changed.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Plain removed | Plain users | Copy the block below into your own stylesheet, after Cirth |
| Material: controls 40px (44px under a coarse pointer, as before); headings 28, 22, 16, 14 and 14px; a 2px checkbox corner; cards outlined in the separator edge; menus and popovers without an edge outside more contrast; a faint ring at rest in light, a shadow under the pointer and no press movement; entrances and exits on emphasized curves; a dark red label on the dark danger button | Material users | Nothing. To keep an earlier value, set its token after the preset, as in the table below |
| Metro no longer sets `--cirth-font-size-3xl` (32px in 0.17) | Metro users whose CSS reads that token | Set `--cirth-font-size-3xl: 2rem` after the preset, or read a heading token |
| Metro no longer sets `--cirth-transition`; its motion is the motion tokens above | Metro users who read `--cirth-transition` | It still resolves, from `--cirth-motion-state` and `--cirth-ease-state` |
| Both presets combine with the editorial layer | Text pages that used a preset | Load Cirth, the preset, then `cirth.editorial.css`, with `class="editorial"` on `html` or a region |

Material's earlier values, for a consumer who wants one back. Set them
after the preset; the scheme tokens on `[data-theme]` elements as well, as
the preset does:

| What | Token | Earlier value |
| --- | --- | --- |
| 36px controls with a mouse | `--cirth-form-element-spacing-vertical` | `0.5em`, inside `@media not all and (any-pointer: coarse)` so the 44px touch height stays |
| Heading sizes | `--cirth-h1-font-size` … `--cirth-h5-font-size` | `calc(var(--cirth-base-size) * 26 / 14)`, `* 22 / 14`, `* 20 / 14`, `* 18 / 14`, `* 16 / 14` |
| Checkbox corner | `--cirth-checkbox-border-radius` | `min(var(--cirth-border-radius), var(--cirth-radius-sm))` |
| Card edge | `--cirth-card-border-color` | `var(--cirth-container-border-color)` |
| Menu and popover edge | `--cirth-popover-border-color` | `var(--cirth-card-border-color)` |
| Buttons at rest and under the pointer | `--cirth-button-box-shadow`, `--cirth-button-hover-box-shadow` | `0 0 0 transparent` |
| Press movement | `--cirth-control-press-offset` | `0.5px` |
| Entrances and exits | `--cirth-ease-enter`, `--cirth-ease-exit`, `--cirth-motion-small-in`, `-small-out`, `-large-in`, `-large-out`, `-travel`, `-glide` | `cubic-bezier(0.16, 1, 0.3, 1)`, `cubic-bezier(0.5, 0, 0.75, 0)`, 220, 140, 320, 200, 420 and 280ms |
| Dark danger label | `--cirth-danger-on-surface` | `var(--cirth-primary-on-surface)` |

Plain, as a consumer's own declarations, with the selector Plain used in
every build:

```css
@layer cirth {
  :root, :host, .cirth {
    --cirth-primary: light-dark(oklch(52% 0.17 258deg), oklch(72% 0.13 258deg));
    --cirth-canvas: light-dark(oklch(97.8% 0 0deg), oklch(16.5% 0.006 264deg));
    --cirth-font-family-display: var(--cirth-font-family);
    --cirth-border-radius: var(--cirth-radius-xs);
    --cirth-motion-state: var(--cirth-duration-fast);
  }

  @media (prefers-contrast: more) {
    :root, :host, .cirth {
      --cirth-primary: light-dark(oklch(41% 0.17 258deg), oklch(86% 0.09 258deg));
      --cirth-primary-surface: light-dark(oklch(41% 0.17 258deg), oklch(42% 0.14 258deg));
      --cirth-primary-surface-active: light-dark(oklch(34% 0.15 258deg), oklch(35% 0.13 258deg));
      --cirth-link-visited-color: light-dark(oklch(38% 0.02 258deg), oklch(80% 0.02 258deg));
    }
  }
}
```

Inside `@layer cirth` and loaded after Cirth, as Plain was, so source order
gives it the win and an unlayered rule of yours still beats it.

## Open questions

1. ~~**Metro, the same pass?**~~ Closed 2026-12-23 (maintainer): Material
   and Metro each get a dedicated follow-up fidelity spec before a
   correction pass (`specs/material-fidelity.md` and
   `specs/metro-fidelity.md`).
2. ~~**Tokens for what Material cannot carry.**~~ Closed 2026-12-23
   (maintainer): new core tokens may be evaluated in those specs where
   they improve general customization or cross-theme behavior across all
   themes, each with its own scope review.
