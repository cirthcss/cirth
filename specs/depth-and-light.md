# Depth and light

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 3; visual target variant C, chosen 2026-12-04 |
| Status | Implemented in the working tree, 2026-12-10 (phase 3, uncommitted, on top of specs 1 and 2); reviewed (CSS, accessibility, UX) and corrected; **amended 2026-12-10**: buttons leave the levels and the volume; **2026-12-11**: checked marks hold 3:1 by their fill alone, and the radio's dot is centred (Amendments, below); **2026-12-17**: the light canvas is 0.96; striped rows open; Foundations and Upgrading wait for phase 4; Draft of 2026-12-06 below |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes: the canvas, card, button, field, switch, badge and overlay presentation change; the shadow tokens change value and stop resetting buttons and switch thumbs to no shadow; `--cirth-box-shadow` no longer turns the dialog's shadow off; nine tokens are added |
| Related / supersedes | Revises the tuning of [surface and edge model](surface-and-edge-model.md) and [surface depth](surface-depth.md), [dark elevation shadow](dark-elevation-shadow.md), [control emphasis](control-emphasis.md) and the canvas of [default palette](default-palette.md); branch †: the fills of [passive badges](passive-badges.md) (and its clause "the same chip on every surface") and the surfaces of [page notices](page-notices.md) |

Cirth gets materials: one light from above, a canvas one step below the
cards, cards that float on soft layered shadows without a visible edge,
buttons with flat fills on a ring and a 2px shadow, translucent menus and
popovers, and a focus ring with a halo. Today the library is flat on purpose: buttons, hovers and
switch thumbs reset their shadow to none, and cards carry a 6% contact
line. If you override the shadow tokens, read the new levels; if you want a
flat look, a preset turns the materials off with tokens, as Metro does.

## Scope and API review

Outcome: **Native default**, with a **justified core extension** of nine
tokens (nine in the draft; the container edge added after the review of
2026-12-10, see Decisions; the volume removed by the amendment of the same
day).

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| New values for the existing shadow tokens only | Covers cards, buttons, switch thumbs and overlays, but leaves no level for an application's own raised surface (a sidebar, a sticky bar) and no way to turn the volume, the rim or the translucency off | Partly chosen |
| Elevation levels as tokens | Application surfaces need the same levels; Metro turns them off in one place | **Chosen**: `--cirth-elevation-1` to `-4` |
| The top-edge highlight inside the levels | Buttons sit on level 1 and would gain a white line on their top edge, the bevel the maintainer rejected with variant A; variant C keeps it apart | Rejected: **`--cirth-rim`**, composed only into the surfaces that carry it |
| Volume and translucency as tokens | The materials a flat preset removes | **Chosen**: `--cirth-floating-backdrop-filter`, `--cirth-floating-background-mix`; `--cirth-button-background-image`, the volume, removed by the amendment |
| A base surface beneath state tints | A badge on a selected row needs the untinted level; without a token it would need a private one | **Chosen**: `--cirth-surface-base` |
| An `.elevated` or `.glass` class | Duplicates the levels and the components' defaults | Rejected |

API cost: nine tokens, the eight above and `--cirth-container-border-color`. The existing `--cirth-box-shadow` (menus,
popovers), `--cirth-card-box-shadow`, `--cirth-modal-box-shadow`,
`--cirth-button-box-shadow`, `--cirth-button-hover-box-shadow` and
`--cirth-switch-thumb-box-shadow` keep their names and compose the levels
and the rim. `--cirth-floating-backdrop-filter` is not
`--cirth-modal-overlay-backdrop-filter`, which keeps blurring the dialog's
backdrop. Design tokens (DTCG) export: shadows are typed `shadow` today
(`scripts/lib/tokens.js`), and the levels keep that type as long as their
colors are ones the exporter resolves (`oklch()`, `oklch(from …)`,
`light-dark()` pairs); the filter and the percentage are
`unrepresented`. `check:tokens` records the change.

## Contract

Values from variant C (layered, recorded in
[application-first direction](application-first-direction.md#target)),
light / dark. The **rim** is a highlight on the top edge
(`inset 0 1px 0`); a **ring** is a 1px outline drawn as a spread shadow.
Shadow colors take the canvas hue (`oklch(0.2 0.02 132)` in the default
theme).

### Levels and materials

| Token | Meaning | Light | Dark |
| --- | --- | --- | --- |
| `--cirth-elevation-1` | Raised: cards, raised controls, the segmented choice | ring 5%; `0 1px 2px` 6%; `0 6px 16px -6px` 16% | ring white 12%; `0 2px 6px` black 40% |
| `--cirth-elevation-2` | A hovered raised control | ring 6%; `0 2px 4px` 8%; `0 8px 20px -6px` 16% | ring white 14%; `0 4px 12px` black 50% |
| `--cirth-elevation-3` | Menus and popovers | ring 6%; `0 4px 8px -2px` 8%; `0 16px 32px -8px` 18% | ring white 17%; `0 16px 32px -8px` black 60% |
| `--cirth-elevation-4` | Dialogs | ring 6%; `0 8px 16px -4px` 10%; `0 32px 64px -16px` 32% | ring white 17%; `0 32px 64px -16px` black 80% |
| `--cirth-rim` | The lit top edge of a floating surface | `inset 0 1px 0` white 60% | `inset 0 1px 0` white 6% |
| `--cirth-floating-backdrop-filter` | The blur behind menus and popovers | `blur(20px) saturate(1.6)` | same |
| `--cirth-floating-background-mix` | How much of the panel's color covers what is beneath | 88% (82% in the draft; raised by measurement) | 100% (opaque; amended from 96% so accent text clears 4.5:1) |
| `--cirth-surface-base` | The surface beneath a state tint | set by the tint (see Badges) | same |

The levels carry no rim. The rim is composed into the untinted surfaces
that float: cards (rim and level 1), the current navigation item (rim and
level 1, [navigation and links](navigation-and-links.md)), menus and
popovers (rim and level 3), dialogs (rim and level 4). A popover tinted by
a status family takes level 3 without the rim.

In the dark scheme a level's ring is lighter than the surface it outlines:
variant C's rings (white at 5% to 8%) composite darker than the card
beside them, so the card has no readable edge (D13); the values above
raise them.

### Surfaces

- The canvas is one step below the cards: `oklch(0.96 0.006 132)` light
  (amended 2026-12-17 from `0.948`: the maintainer asked for a softer step
  to the cards), `oklch(0.165 0.006 132)` dark, given as values (deriving
  it from the raised level would be circular).
- Cards and dialog panels draw no visible edge (`--cirth-card-border-color:
  transparent`; forced colors still draw it).
- A card's or a dialog's header and footer bands are one fixed step below
  the panel's own surface, so a band reads against its body the same way in
  a card and in a dialog (D14: in variant C's dark scheme the dialog's
  bands derive from the canvas and stand 1.23:1 from the body, against
  1.07:1 in cards).
- Fields keep the control edge (≥ 3:1 on their surface) on the surface
  they sit on, with a faint inner shade at the top (`inset 0 1px 1px`,
  5%). Checkbox and radio edges are drawn as an inset ring. **Amended
  2026-12-24** (maintainer, Proposal C): in the default theme, fields
  (`input`, `select`, `textarea`) and unchecked checkboxes and radios take
  their own well surface (`--cirth-form-element-background-color`:
  `--cirth-surface-raised` in light, `--cirth-surface-recessed` in dark)
  and a refined top inner shadow token (`--cirth-form-element-box-shadow`:
  `inset 0 1.5px 2px` at 9% in the canvas hue in light; `inset 0 1.5px 3px`
  black at 42% in dark; `0 0 0 transparent` in print and flat presets).
  `[type="range"]` pairs a recessed groove track (`--cirth-surface-recessed`
  with `--cirth-form-element-box-shadow` and an inset container edge) with
  an elevated tactile thumb (`--cirth-surface-raised` with control-edge
  border in light, `--cirth-ink-strong` with raised border in dark, and
  `--cirth-switch-thumb-box-shadow`). Presets that stay flat (Material and
  Metro) reset `--cirth-form-element-box-shadow` to `0 0 0 transparent` and
  bind `--cirth-form-element-background-color` and range tokens per their
  own specs.
- **Floating panels.** `--cirth-dropdown-background-color` and
  `--cirth-popover-background-color` stay opaque and keep today's value
  (the overlay level: the raised level in the light scheme, 0.11 above the
  canvas in the dark), and they are what a panel's children read as
  `--cirth-surface`. The panel paints that color mixed with transparency at
  `--cirth-floating-background-mix` and blurs what is beneath with
  `--cirth-floating-backdrop-filter`. Variant C mixed the raised level
  instead, which in the dark scheme gives a menu the card's own tone.
- Menus and popovers draw one edge, the level's ring;
  their own border is transparent outside forced colors, where it returns
  (variant C draws both, a double line).
- `--cirth-surface` stays the opaque color a child reads: for a surface
  with a gradient, its fill before the gradient; for a floating panel, its
  background token. Surfaces that paint without republishing it today
  republish it: striped rows, the hovered dropdown row, the segmented track
  and code blocks.

### Controls

- A button paints a flat fill on its own depth, not a level: a ring and
  a 2px shadow (`--cirth-button-box-shadow`: ring 6%, `0 1px 2px` 8% in
  the light scheme; white ring 6%, `0 1px 2px` black 40% in the dark);
  hovered, a 3px one (`--cirth-button-hover-box-shadow`: ring 8%,
  `0 1px 3px` 12%; white ring 8%, `0 1px 3px` black 50%); pressed, a flat
  10% shade and back on its resting shadow (movement belongs to
  [motion](motion-system.md)); a disabled button is flat. No rim. This
  amends the draft's volume and levels (Amendment, below).
- **Exceptions.** The dialog's close button (`.close`) and the buttons of
  a `.group` take no shadow and no movement. In a group the
  neutral button takes the field's edge and overlaps the field's edge by
  one border width, so the joint is one line. Buttons in dropdown rows
  follow [dropdown command rows](dropdown-command-rows.md).
- The neutral button (`.secondary`, reset) is the raised level in light
  and one step lighter than the raised level in dark (lightness + 0.06), so
  it separates from a card. **Amended 2026-12-26** (`A1-29`): neutral
  buttons carry `--cirth-form-element-border-color` at rest in the default
  theme and under `prefers-contrast: more` so they keep a visible boundary
  on cards and dialogs. The danger button takes the brand fill's chroma at
  the error hue (`oklch(from var(--cirth-primary-surface) calc(l - 0.04) c 25)`),
  `calc(l - 0.09)` on hover.
- A button's label holds 4.5:1 at the worst painted pixel of its text box.
- A mark or a switch thumb holds 3:1 against the fill it sits on, in every
  state (default, valid, invalid) and both schemes: in the dark scheme,
  where the valid and invalid fills are light, it takes the canvas (D12: in
  variant C's dark scheme a white mark on the invalid fill reads 1.97:1, on
  the valid fill 2.98:1).
- A selected control holds **3:1 against the surface it sits on, by its
  fill**, which is also its edge: a checked or indeterminate mark that is
  neither disabled nor carries `aria-invalid`, at rest and under the
  pointer, and a checked switch's track. In the light scheme the fill is
  the accent's surface; in the dark one the accent itself, its luminance
  held between 0.17 and 0.28, so it stands 3:1 on the lightest surface a
  mark sits on (a menu or a dialog) and keeps a white mark or thumb at 3:1
  (fixes D1; amended 2026-12-11, below). The
  segmented choice keeps the control edge and floats on level 1 (in the
  dark scheme lightness + 0.07 over the raised level).
- The switch thumb takes a shadow (`0 1px 3px`, 25%).

### Focus

The ring stays the library's outline (2px, 2px away) and arrives at once;
a halo of the accent at 20% reaches 6px from the edge. **Amended
2026-12-26** (`A1-12`): inside a `.group`, each focused child raises to
`z-index: 3` and draws its own semantic focus ring (including `.danger` and
`:user-invalid`) so keyboard Tab order remains unambiguous (WCAG 2.4.7).

### Badges

A badge fill is the status color at 13% mixed into its base, its edge the
status color at 38%, its text the status text role (≥ 4.5:1). The base is
`var(--cirth-surface-base, var(--cirth-surface))`.

`--cirth-surface-base` is set only by a state tint, on the element that
carries it, to the `--cirth-surface` that element inherits. A selected row
sets it on the `tr`, whose cells then rebind `--cirth-surface` to the tint
(as `src/content/_table.scss` does today), so a badge in the row keeps its
hue (green mixed into the accent tint turns grey). **Amended 2026-12-26**
(`A1-22`): every container that republishes `--cirth-surface` (cards,
bands, modals, popovers, notices, segmented tracks, code blocks, select
pickers, stacked-nav current links) resets `--cirth-surface-base: initial`,
so nested surfaces never inherit an outer row's tint base; `dialog >
.card / article` applies modal surface and shadow directly without
rebinding `--cirth-card-*` tokens onto nested cards. Measured for all five
families on every surface that republishes `--cirth-surface`.

### Opting out, forced colors, contrast, print

- A preset turns the materials off with tokens: Metro sets the four
  levels, `--cirth-rim`, the shadow tokens and the switch thumb's shadow to
  a zero transparent shadow (`0 0 0 transparent`, never `none`, which
  invalidates a list composed with it, a focus halo included),
  `--cirth-floating-backdrop-filter` to `none`,
  `--cirth-floating-background-mix` to 100%, `--cirth-form-element-box-shadow`
  to `0 0 0 transparent` and the card edge to
  `--cirth-container-border-color`; it restates them per scheme, so a
  forced-scheme subtree keeps them. Setting
  `--cirth-form-element-background-color: initial` restores fields that paint
  their inherited `--cirth-surface` dynamically inside cards and dialogs.
- **Translucency floor.** The default mix holds ink, muted and accent text
  at 4.5:1 over fully black and fully white content: 88% in the light
  scheme; in the dark scheme the panels are opaque (100%), because an
  accent text at the dark floor needs 99%. Disabled text is exempt from the
  floor and is not promised its opaque contrast over black content.
- Forced colors: every border stays; shadows, the rim and the halo
  disappear; floating panels paint `Canvas` with no filter.
- `prefers-contrast: more` and, where the engine supports it (Chromium
  only), `prefers-reduced-transparency: reduce`: the mix is 100% and the
  filter `none`.
- Print drops shadows, gradients and backdrop filters.

### Amendment, 2026-12-11: checked marks

As first implemented, D1 kept the dark scheme's darkened accent as the
fill (2.18:1 on a card) and gave checked marks and switches an edge in the
accent's text role (6.14:1), 3px wide on a switch's track. The maintainer
judged the light edge around a dark fill a glow. The fill now holds 3:1 by
itself and is its own edge, as in the light scheme: in the dark scheme the
accent, held in a luminance band so that a preset's or an author's lighter
or darker accent stays within both contrasts. The public
`--cirth-switch-checked-background-color` takes that value in the dark
scheme; no token is added.

A checked radio's dot is a circle masked out of a layer as large as the
mark, instead of a box of its own of 0.5em: the box was rounded to the
pixel grid apart from the disk and stood up to a device pixel off its
centre, in every engine, by where the line placed the radio.

### Amendment, 2026-12-10: buttons

The maintainer judged the filled buttons out of place beside the rest of
the system: a card's level 1, a gradient that shades the fill's lower half
and the hover lift made a 36px control float above its form, while fields,
the segmented track, tables and the quiet variants are flat. Of four
directions rendered on one screen (today; a lighter depth; the lighter
depth with the neutrals on one material; the same with a deeper primary)
the maintainer chose the lighter depth alone, and dropped the lift
([motion](motion-system.md)). Buttons take no level and no volume: a ring
and a 2px shadow at rest, 3px under the pointer, in the levels' colour.
`--cirth-button-background-image`, added by this spec and never
published, is removed; `--cirth-button-box-shadow` and
`--cirth-button-hover-box-shadow` keep their names and take the new
values. The levels, the rim and the materials of cards, overlays and the
segmented choice are unchanged.

## Evidence ledger

Target values measured 2026-12-05 on `dist/cirth.css` built from the
`src/` of `2b04d6433` (identical at `dd2799b1f`) plus the target CSS,
Chromium 149; label contrast read on the painted pixels of the text box.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| C keeps the rim apart from level 1 and composes it into cards, the current item, overlays, dialogs and toast messages, not buttons or the segmented choice | `--target-rim` and its uses | `target/layered.css` | Verified by reading |
| C exempts `.close` and `.group > *` from volume, level and lift, and joins the group's neutral button to the field with one line | Selectors `:not(.close, …, .group > *)` and the group rules | `target/layered.css` | Verified by reading |
| Labels at the worst painted pixel: primary 5.18 / 8.16, danger 5.14 / 8.10, neutral 14.66 / 12.93 | `labels` in `measures.json`, `layered-*-1440` | Chromium 149 | Verified (Chromium only) |
| Menu text over the translucent panel, one label over the target's table: 10.97 / 10.20 | `labels.menuItem` | Chromium 149 | Verified (Chromium only), for that sample |
| Translucency keeps every text above 10:1 without `prefers-reduced-transparency` | One label over one table; muted and disabled text, light and dark backgrounds not measured | Target | Invalid as a general claim; acceptance measures the worst cases |
| Muted text at 82% over fully black content falls near 3.5:1 | Estimate by hand in the accessibility review, 2026-12-06 | None | Reported |
| `backdrop-filter: none` alone makes a panel opaque in forced colors and with more contrast | The first draft of this spec; the 18% of transparency remains | Review, 2026-12-06 | Invalid; the contract now sets the mix and `Canvas` |
| Edges: field 4.28 / 4.06, checked mark 6.21 / 6.14, segmented choice 3.29 / 4.79, focus ring 6.21 / 6.14 | `contrast` in `measures.json` | Chromium 149 | Verified (Chromium only) |
| D1: a checked mark in the dark scheme is 2.17:1 by fill and by edge today | `current-dark-1440` | Chromium 149 | Verified (Chromium only) |
| Badge text ≥ 6.23 on cards; a badge on a selected row keeps its hue when mixed into the container | `badgeText`; fills equal in selected and unselected rows | Chromium 149 | Verified (Chromium only) |
| A selected row rebinds `--cirth-surface` on its cells, not on the `tr` | `src/content/_table.scss` | Source | Verified by reading |
| Shadow tokens are `unrepresented` in the DTCG export today | `scripts/lib/tokens.js` types them `shadow` | Source | Invalid: first written in an earlier draft |
| Levels with `light-dark()` or relative colors become `unrepresented` | `pickScheme` splits nested `light-dark()` per scheme and `evaluateColor` resolves `oklch(from …)` | `scripts/lib/tokens.js` | Invalid: written in the second draft |
| `--cirth-box-shadow` turns every overlay shadow off today | `--cirth-modal-box-shadow: var(--cirth-box-shadow)` | `src/theme/_styles.scss` | Verified by reading |
| Buttons, hovers and switch thumbs reset their shadow today | `src/theme/_light.scss`, `_dark.scss` | Source | Verified by reading |
| A light sheen over the top half of a coloured button drops a white label to 3.95:1 | Variant A before its correction, observed 2026-12-04; the capture was not kept | Chromium 149 | Reported |
| Dark scheme of C: a menu over a card 1.00:1 (glass built from the raised level); card ring darker than the card (canvas 12, ring 22, card 27); dialog bands 1.23:1 from the body against 1.07:1 in cards; white mark on the invalid fill 1.97:1, on the valid fill 2.98:1; overlays and toast messages with ring and border | Pixels of `captures/screens/layered-dark-1440-*.png` and `captures/states/layered-dark.png`, read by the visual audit of 2026-12-06 | Chromium 149 captures | Reported (measured by the audit, not reproduced) |
| Muted text needs a mix of about 86% (light) and 93% (dark, overlay level) to hold 4.5:1; disabled text stays at 2.69 / 3.53 even opaque | Calculation by the visual audit, 2026-12-06 | None | Reported |
| The disabled color is the ink at 50% alpha | `src/theme/_dual.scss` | Source | Verified by reading |
| The panels' background tokens are the overlay level, 0.11 above the canvas in the dark scheme | `src/theme/_light.scss`, `_dark.scss` | Source | Verified by reading |
| `backdrop-filter` at the floor (Safari 18); `prefers-reduced-transparency` Chromium only | `@mdn/browser-compat-data` 8.1.12 | Compatibility data | Verified against the data |
| A relative color whose origin is a `light-dark()` pair resolves at the floor | Not run in floor engines | None | Reported |
| Whether forced colors keep the author's alpha on a panel background | Not run | None | Reported |
| Text under the translucent top bar at the worst scroll position | One point at 4.75:1 | Target | Reported |
| Badges on notices, five families | Not measured | None | Reported |
| Behavior suite on the final state: 4,026 passed and 42 skipped across Chromium, Firefox and WebKit, none failed (4,008 in the full run, and the 18 left by two flat-preset expectations passing after they accepted the zero transparent shadow); lint, `check:dist`, `check:prefix`, `check:exclusion` and `check:tokens` (227 and 228 tokens) pass | `npx playwright test --config=playwright.behavior.config.js` on an isolated copy of the working tree after `docs:build`, 2026-12-10 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| UX review on captures of the final state: at rest the screens reach variant C's intent in both schemes, with the recorded deviations visible (dark rings lighter than their surface, dark dialog bands close to the body, one edge on the popover, a darker danger); no blocking defect of this spec; the states sheet (marks, switches, segmented, light, dark, forced) reads each state apart | `cirth-ux-reviewer` on `captures/screens`, then `captures/states` and `captures/forced` of the final state, 2026-12-10 | Chromium 149 captures | Reported (read from downscaled captures) |
| The menu's blur is drawn: with its background at 10% the text and the button beneath turn to soft blobs, and at 88% the text beneath is erased except about 40px along the panel's edge, where Chromium samples less and a faint ghost of a word stays readable; a 4x capture draws no blur at all, a capture artefact; Playwright's WebKit draws `backdrop-filter` in no screenshot, even a bare one | Crops of a menu over text, a button and a notice at 2x and 4x, and a bare `backdrop-filter` page, 2026-12-10 | Chromium 149; WebKit 26.5 | Verified (Chromium at 2x); Reported for Safari |
| Notices of the three families, on the canvas and in a card, light and dark: each family reads apart by its fill and its edge; the light success fill is the closest to the canvas, whose hue is near green, and reads as a pale mint | Crops, 2026-12-10 | Chromium 149 | Verified by sight |
| The extended `tests/depth.spec.js`: the halo on a focused filled button in all four themes and both schemes, the ring at 3:1 or more against its halo, a pressed button back on its resting level, a group's member flat and still when pressed, a hovered, an indeterminate and a checked switch's edge at 3:1 on card and canvas (D1), a dark menu at 1.15:1 or more against the card, a forced dark subtree keeping the presets' materials and the popover's shadow, more contrast restoring the card and panel edges | Same run | Same engines (contrast emulation in Chromium) | Verified |
| Implementation, light and dark: the primary, neutral and danger labels hold 4.5:1 at the darkest pixel of their volume; a field's edge, a checked mark's edge (D1) and the chosen segment's edge hold 3:1 on the card and the canvas; checked, valid and invalid marks and an invalid switch's thumb hold 3:1 on their fill (D12); five badge families hold 4.5:1 on a card, on the canvas and on a selected row, where the fill is the card's; ink, muted and accent text hold 4.5:1 over a translucent menu on black and on white content; a band reads within 0.02 alike in a card and a dialog (D14); in the dark scheme the rings of a card, a menu and a dialog are lighter than their surfaces (D13); cards edgeless, filled buttons on level 1, outline, group and close buttons flat; Metro flat with a card edge; more contrast makes panels opaque without blur | `tests/depth.spec.js` on `dist/cirth.css` built from the working tree, 2026-12-09; it fails on the spec 2 build (D1, the glass, Metro) | Chromium 149, Firefox 151, WebKit 26.5 (the contrast emulation in Chromium) | Verified |
| At 82% the translucent panel lets muted and accent text fall to 4.15 and 4.07:1 over black content (light) and 3.12 and 2.98:1 over white content (dark); the least mixes that hold are 86% and 96% | Composite of the panel token over black and white, computed from painted colours, 2026-12-09 | Chromium 149 | Verified; the mix is 88% and 96% |
| The dark rings of the draft (white at 10% and 12%) leave a card's ring a hair darker than the card; over the dark canvas the least white alphas that clear the surface are 11% for a card, 15.5% for the overlay level and 17% for a neutral button | Same computation, 2026-12-09 | Chromium 149 | Verified; the rings are 12%, 14%, 17% and 17%; a neutral button directly on the canvas keeps a ring under its fill, which stands apart by itself |
| Amendment: primary, neutral and danger buttons have no volume, a 1px ring first and a 2px shadow at rest, 3px under the pointer, in both schemes | `tests/depth.spec.js`, failing on the build before, 2026-12-10 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| The four button directions on one screen, light and dark, and the amended build against the chosen one: light matches; the dark ring first drawn at 10% outlined the filled buttons, which the chosen sheet did not, and is 6% | Captures at 2x, 2026-12-10 (scratchpad, volatile) | Chromium 149 | Verified (Chromium only) |
| Amendment of 2026-12-11: in both schemes a checked switch, checkbox and radio draw no edge of another colour, their fill holds 3:1 on the canvas, a card and a menu's surface, and the white mark or thumb 3:1 on the fill; in the dark scheme the default accent's fill is 4.0:1 on a card, 3.4:1 on a menu, its white mark 4.3:1 | `tests/depth.spec.js`, failing on the build before (the edge, and 2.18:1 on a card), 2026-12-11 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| A checked radio's dot against its disk, by the centroid of their pixels, the radio placed at four fractions of a pixel: before, up to 0.82 device pixels off in Chromium, 1.3 in Firefox, 0.47 in WebKit; masked, 0 in Chromium and WebKit, and in Firefox under 0.4, which also stays when the dot is a second background of the radio itself, so it is Firefox drawing the disk clipped by its radius apart from anything inside it | `tests/choice-marks.spec.js` and the probe behind it, 2026-12-11 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| `tests/depth.spec.js` compared marks with the canvas read from `body`, which is transparent, so with black; it now reads the root element, which carries the canvas | The Metro hover case at 2.81:1 against black, about 7:1 against the canvas, 2026-12-11 | Chromium 149 | Verified; the check had passed by chance before |
| Amendment of 2026-12-17: the light canvas at 0.96. The cards stand apart by their shadow at 0.956 and 0.964 alike, the step softer; every contrast floor of this spec and of surface depth holds (accent text on the recessed level, control edges, notice fills, marks on their fills) | The shell example at 0.948, 0.956 and 0.964 (`tmp/captures/2026-12-17/canvas-compare.png`); `tests/depth.spec.js`, `surface-depth.spec.js`, `control-text-contrast.spec.js` and `surface-derivation.spec.js` on `dist/cirth.css` of 2026-12-17 | Chromium 149, Firefox 151, WebKit 26.5 (captures in Chromium) | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| The light canvas moves from 0.948 to 0.96; the dark canvas is unchanged. Rejected: 0.956, where the change barely shows | Maintainer, 2026-12-17 | The step to the cards stays visible by their shadow and lift, less marked |
| `--cirth-container-border-color` is added, the container edge a code block, a table's head, the range's active groove and an application's panels keep (a split view's divider, an inspector or a sidebar bounded as a panel, which the shell of [application layout](application-layout.md) will show; the fixture's shell still uses the separator); `--cirth-card-border-color` becomes transparent, and with it the borders of menus and popovers that alias it; a flat preset and more contrast set it back to the container edge. Rejected: a private Sass value, the first implementation | CSS review, 2026-12-10: about twenty uses of the card edge in the documentation's own panels, plus code and tables, show the role is a general need, the same reason the levels are tokens | One edge role keeps its name and its relation; cards alone lose theirs by default |
| Volume and level on filled buttons only: outline and ghost stay flat at rest and under the pointer, and keep the pressed wash | Implementation, 2026-12-09 | They have no fill to shade and sit on the surface they paint; the spec speaks of a button's fill |
| Material keeps its published materials until [spec 7](application-presets.md): buttons without volume or a resting level, opaque menus, cards outlined by the container edge | Implementation, 2026-12-09 | Not retuning a preset in an unrelated spec; Metro turns everything off as the contract says |
| A field's halo takes the field's focus colour (the accent, or a validity state's); a button's is always the accent, whatever its variant's ring | Implementation, 2026-12-09 | A field's halo agrees with its state; a button's marks focus in the brand; the ring holds 3:1 against the halo (measured in `tests/depth.spec.js`) |
| The floating mix 88% in the light scheme and 96% in the dark, one token per scheme. Rejected: 82% for both | Measurement, 2026-12-09: at 82% muted and accent text fall to 4.15 and 4.07:1 over black content in light, 3.12 and 2.98:1 over white in dark; the least passing mixes are 86% and 96% | The contract's rule: the mix rises until the text holds, before anything else changes |
| The band in the light scheme stays halfway from the canvas to white, where a dialog's panel is the card's level; in the dark scheme it is 0.03 below a card's surface, and the dialog recomputes it 0.028 below its panel. Rejected: a fixed step below the panel in the light scheme too | Implementation and measurement, 2026-12-09: with 0.03 on both dark panels the band read 0.021 apart; a light band at the card's level minus 0.02 fell below the canvas of Material and Plain, whose canvases are near white | D14 is a dark-scheme defect; the light band keeps its place between page and card on any canvas |
| A pressed raised button returns to level 1, from hover's level 2. Rejected: the ring alone of the draft, a fixed colour that dropped the dark scheme's lighter ring (D13 when pressed) and showed in the flat presets | CSS review, 2026-12-10 | The press settles one level and keeps the level's own ring in every scheme and preset; since the amendment it settles on the button's resting shadow, through the same token |
| Buttons leave the levels and the volume: a flat fill on a ring and a 2px shadow, 3px under the pointer. Rejected: today's level 1 with the gradient; the neutrals on one material with a hairline edge; a deeper primary | Maintainer, 2026-12-10, from a sheet of the four directions on one screen, light and dark | A control sits in its form: a card's level and a shaded fill made the buttons the one floating object among flat fields, tracks and tables |
| A member of a group, `[role="search"]` included, and the quiet variants stay flat and still when pressed: the exemptions name `:active` too | CSS review, 2026-12-10 | The pressed rule outweighed them; the group's outline stays one line |
| A shadow is turned off with a zero transparent shadow, never `none`, in the presets, the fields and the documentation | CSS and accessibility reviews, 2026-12-10: `none` invalidated the halo composed onto it (Metro's and Material's buttons, a colour field) and the card's level when only the rim was turned off | `none` is not a layer; a list containing it is invalid |
| A flat preset's material tokens and the popover's shadow alias are restated per scheme | CSS review, 2026-12-10: in a forced dark subtree Metro's and Material's cards lost their edge and a popover kept the light shadow | Every token the scheme blocks declare must be overridden where they are declared |
| The floating blur is a scheme token beside the mix | Suite, 2026-12-10: under more contrast a forced light subtree in a dark page kept the blur while its mix turned opaque | The two move together |
| Not done here, recorded: the switch and the dropdown trigger drawn as a field take no halo and no inner shade; striped rows republish nothing; the current navigation item's rim belongs to [navigation and links](navigation-and-links.md) | Reviews, 2026-12-10 | Small or owned by another spec |
| The composed shadows (`var(--cirth-rim), var(--cirth-elevation-N)`) are `unrepresented` in the DTCG export, beside the gradient, the filter and the percentage | CSS review, 2026-12-10 | A layer made of a bare `var()` has no lengths the exporter can type |
| The accent text role's luminance cap falls from 0.1409 to 0.1234, which gives back 4.6:1 on the recessed level of the lower canvas (luminance 0.7476); the default accent sits under it and does not move | Measurement, 2026-12-09: a teal and a bright green accent read 4.40 and 4.44:1 on the recessed level | The invariant of specs/accent-text-contrast.md, kept on the new canvas |
| A notice is a state tint: it records the level its tint is mixed from in `--cirth-surface-base`, so its badges blend into that level (open question 1) | Measurement, 2026-12-09: on notices of their family, badges read 4.20 (Material, secondary on success) and 4.40:1 (Metro, primary on error) when mixed into the tint | A badge keeps 4.5:1 and its hue on every notice |
| In the light scheme a family notice's fill is its surface mixed half into the canvas, 0.012 darker, and its edge 55% of the family's border. Rejected: 75% into a card's level, which met the lower canvas (1.008:1); a fixed lightness, which left an inner field's control edge at 2.97:1 on Plain's lighter canvas | Measurement across the four themes, 2026-12-09 | The fill follows the canvas as the control edge does, so it reads against the page and a card at 1.04:1 or more and a field inside keeps 3:1 on every canvas; the edge stays under half the invalid field's |
| The danger fill is the accent fill's chroma at the error hue, 0.04 darker than the accent (0.09 under the pointer), and its label the accent's label (`--cirth-danger-on-surface` aliases `--cirth-primary-on-surface`) | Measurement, 2026-12-09: at the accent's lightness the label read 4.10:1 under a deuteranopia simulation, and white on Material's light dark-scheme accent 1.73:1 | Weighted like the brand, legible for every reader and every preset |
| The neutral button also takes a tonal step under the pointer (6% of the ink), not only the level | Implementation, 2026-12-09; the specimen's distinct-states contract | A flat preset turns the levels off, and the hover must still show |
| The secondary badge stays the quietest: the ink at 6% and the separator edge, blended into the surface beneath; the 13% and 38% of the contract are the status families' | Implementation, 2026-12-09; the passive-badges contract that secondary is quieter than the rest | Secondary is metadata, not a status |
| On the dark canvas a floating panel's shadow darkens the canvas by about 0.027 of lightness, a third of the light step; its edge is the ring, lighter than the panel. The published floor of specs/dark-elevation-shadow.md (the dark step at least three quarters of the light one) is revised to twice its old minimum | Measurement, 2026-12-09 | A near-black canvas has little room to darken; the lighter ring carries the edge (D13) |
| Striped rows do not republish `--cirth-surface` yet: a cell cannot derive it from its own inherited value, and the row-level slot is the selection tint's | Implementation, 2026-12-09 | Closed 2026-12-18 (maintainer, alternative b): the cells of a striped row, unless the row is selected, record the stripe over their surface as `--cirth-surface-base`, the stripe's colour at its default 3.75%, so a badge mixes into the stripe (`tests/badge.spec.js`). Before: a badge on a striped row mixed into the row's surface without the stripe. Evaluated 2026-12-17 at the maintainer's request: badges of four families on striped rows, today and with the stripe composited into the surface the badge mixes into, light and dark (`tmp/captures/2026-12-17/decisions/decision-striped-rows.png`); the stripe is a neutral at 3.75% and a badge takes 13% of its family, so the two read the same at 2x |
| Variant C's materials | Maintainer, 2026-12-04 | Elevation and translucency over a lower canvas |
| The rim apart from the levels | UX review, 2026-12-06, reading variant C | Buttons keep the flat fill C gives them |
| Ten tokens. Rejected: classes per surface; an undocumented custom property for the badge base | Design; AGENTS.md (a new public token solves a demonstrated general need, recorded here) | One public place to tune and to turn off |
| Dark rings lighter than the surface, one edge per floating surface, bands a fixed step from their own panel, marks at 3:1 on their fill. Rejected: variant C's values for these | Visual audit, 2026-12-06 (D12 to D14) | Defects of the target, fixed while adopting it |
| Volume by shading the bottom. Rejected: a light top half | Measurement | A light top cost the label 4.5:1 |
| Opaque background tokens, translucency as a mix of them. Rejected: translucent background tokens | CSS review, 2026-12-06 | Children read an opaque surface; a preset turns the glass off with two tokens |
| Badges on state tints mix into the base the tint records | Maintainer decision on badges, 2026-12-04, with the hue measured | A badge keeps its meaning on a selected row |
| Opaque floating surfaces in forced colors and with more contrast | Accessibility review | Readability does not depend on the backdrop there |
| A checked mark's fill is its own edge and holds 3:1 by itself; in the dark scheme the accent held between luminances 0.17 and 0.28. Rejected: the accent text role as a lighter edge around the darkened fill | Maintainer, 2026-12-11, from a sheet of both on the canvas, a card and a menu | A light edge around a dark fill read as a glow; the fill alone meets the same 3:1 |

## Acceptance

- [ ] Levels, rim, materials and surfaces match variant C in light and dark, three engines (`tests/depth.spec.js`, new; visual baselines on request).
- [ ] Primary, danger, neutral, grouped and close buttons compared with C at rest, hovered and pressed, light and dark: no rim on buttons, no level or movement on `.close` and in a `.group`, one line at the group's joint. The menu's rows are judged after [dropdown command rows](dropdown-command-rows.md) (X1): today they are filled buttons, which C excludes from volume and level.
- [ ] Every label ≥ 4.5:1 at the worst painted pixel; every control edge ≥ 3:1; every selected control ≥ 3:1 by fill or edge on canvas, card, notices and dialog (D1 fixed).
- [ ] Primary and muted text in menus and popovers ≥ 4.5:1 over fully black and fully white content, light and dark, the mix raised if needed; disabled text no worse than on the opaque panel; a dark menu ≥ 1.15:1 against the card beneath.
- [ ] Dark scheme: each ring lighter than the surface it outlines; one 1px transition on every overlay edge; band to body contrast equal within 0.02 in cards and dialogs; marks and thumbs ≥ 3:1 on their fill in default, valid and invalid states (D12, D13, D14).
- [ ] Badges, five families, on every republishing surface and on selected rows.
- [ ] Forced colors keep borders and paint panels `Canvas`; more contrast makes them opaque; print drops shadows, gradients and filters; Metro turns everything off with tokens.
- [x] Foundations (depth and light), Presets and Upgrading updated; the DTCG changes listed (2026-12-23, Phase 4: `docs/src/pages/foundations/depth-and-motion.md`, `docs/src/pages/colors.md`, `docs/src/_data/foundations.js`, `docs/src/pages/presets.md` and `docs/src/pages/upgrading.md`).

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Shadow tokens compose the levels and the rim; buttons and switch thumbs gain shadows | Authors who override shadow tokens | Set the level tokens, or the component tokens as before |
| `--cirth-box-shadow: none` no longer removes the dialog's shadow | Authors who used it to flatten every overlay | Also set `--cirth-modal-box-shadow`, or the level tokens |
| Canvas one step lower; cards without a visible edge | Everyone, visually | A preset or `--cirth-card-border-color` restores an edge |
| Neutral button white instead of grey in the light scheme, one step above the raised level in the dark; danger weighted like the brand | Everyone, visually | Nothing |
| Menus and popovers translucent | Everyone, visually | `--cirth-floating-background-mix: 100%` and `--cirth-floating-backdrop-filter: none` |
| `--cirth-card-border-color` is transparent; the container edge has its own token | Authors who drew other edges with the card's token | Read `--cirth-container-border-color` |
| A shadow token set to `none` invalidates what composes it, a focus halo included | Authors who turn shadows off | Set `0 0 0 transparent` |

## Open questions

1. **Notices and badges.** Resolved by measurement on 2026-12-09: a
   notice counts as a state tint (Decisions).
