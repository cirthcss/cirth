# Depth and light

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 3; visual target variant C, chosen 2026-12-04 |
| Status | Draft, 2026-12-06 |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes: the canvas, card, button, field, switch, badge and overlay presentation change; the shadow tokens change value and stop resetting buttons and switch thumbs to no shadow; `--cirth-box-shadow` no longer turns the dialog's shadow off; nine tokens are added |
| Related / supersedes | Revises the tuning of [surface and edge model](surface-and-edge-model.md) and [surface depth](surface-depth.md), [dark elevation shadow](dark-elevation-shadow.md), [control emphasis](control-emphasis.md) and the canvas of [default palette](default-palette.md); branch †: the fills of [passive badges](passive-badges.md) (and its clause "the same chip on every surface") and the surfaces of [page notices](page-notices.md) |

Cirth gets materials: one light from above, a canvas one step below the
cards, cards that float on soft layered shadows without a visible edge,
controls with a faint volume, translucent menus and popovers, and a focus
ring with a halo. Today the library is flat on purpose: buttons, hovers and
switch thumbs reset their shadow to none, and cards carry a 6% contact
line. If you override the shadow tokens, read the new levels; if you want a
flat look, a preset turns the materials off with tokens, as Metro does.

## Scope and API review

Outcome: **Native default**, with a **justified core extension** of nine
tokens.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| New values for the existing shadow tokens only | Covers cards, buttons, switch thumbs and overlays, but leaves no level for an application's own raised surface (a sidebar, a sticky bar) and no way to turn the volume, the rim or the translucency off | Partly chosen |
| Elevation levels as tokens | Application surfaces need the same levels; Metro turns them off in one place | **Chosen**: `--cirth-elevation-1` to `-4` |
| The top-edge highlight inside the levels | Buttons sit on level 1 and would gain a white line on their top edge, the bevel the maintainer rejected with variant A; variant C keeps it apart | Rejected: **`--cirth-rim`**, composed only into the surfaces that carry it |
| Volume and translucency as tokens | The materials a flat preset removes | **Chosen**: `--cirth-button-background-image`, `--cirth-floating-backdrop-filter`, `--cirth-floating-background-mix` |
| A base surface beneath state tints | A badge on a selected row needs the untinted level; without a token it would need a private one | **Chosen**: `--cirth-surface-base` |
| An `.elevated` or `.glass` class | Duplicates the levels and the components' defaults | Rejected |

API cost: nine tokens. The existing `--cirth-box-shadow` (menus,
popovers), `--cirth-card-box-shadow`, `--cirth-modal-box-shadow`,
`--cirth-button-box-shadow`, `--cirth-button-hover-box-shadow` and
`--cirth-switch-thumb-box-shadow` keep their names and compose the levels
and the rim. `--cirth-floating-backdrop-filter` is not
`--cirth-modal-overlay-backdrop-filter`, which keeps blurring the dialog's
backdrop. Design tokens (DTCG) export: shadows are typed `shadow` today
(`scripts/lib/tokens.js`), and the levels keep that type as long as their
colors are ones the exporter resolves (`oklch()`, `oklch(from …)`,
`light-dark()` pairs); the gradient, the filter and the percentage are
`unrepresented`. `check:tokens` records the change.

## Contract

Values from variant C (`docs/audits/2026-12-04-visual-target/target/layered.css`),
light / dark. The **rim** is a highlight on the top edge
(`inset 0 1px 0`); a **ring** is a 1px outline drawn as a spread shadow.
Shadow colors take the canvas hue (`oklch(0.2 0.02 132)` in the default
theme).

### Levels and materials

| Token | Meaning | Light | Dark |
| --- | --- | --- | --- |
| `--cirth-elevation-1` | Raised: cards, raised controls, the segmented choice | ring 5%; `0 1px 2px` 6%; `0 6px 16px -6px` 16% | ring white 10%; `0 2px 6px` black 40% |
| `--cirth-elevation-2` | A hovered raised control | ring 6%; `0 2px 4px` 8%; `0 8px 20px -6px` 16% | ring white 12%; `0 4px 12px` black 50% |
| `--cirth-elevation-3` | Menus and popovers | ring 6%; `0 4px 8px -2px` 8%; `0 16px 32px -8px` 18% | ring white 12%; `0 16px 32px -8px` black 60% |
| `--cirth-elevation-4` | Dialogs | ring 6%; `0 8px 16px -4px` 10%; `0 32px 64px -16px` 32% | ring white 12%; `0 32px 64px -16px` black 80% |
| `--cirth-rim` | The lit top edge of a floating surface | `inset 0 1px 0` white 60% | `inset 0 1px 0` white 6% |
| `--cirth-button-background-image` | Volume: the fill at the top, shaded below | `linear-gradient(transparent, black 8%)` | `linear-gradient(transparent, black 14%)` |
| `--cirth-floating-backdrop-filter` | The blur behind menus and popovers | `blur(20px) saturate(1.6)` | same |
| `--cirth-floating-background-mix` | How much of the panel's color covers what is beneath | 82% | same |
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

- The canvas is one step below the cards: `oklch(0.948 0.006 132)` light,
  `oklch(0.165 0.006 132)` dark, given as values (deriving it from the
  raised level would be circular).
- Cards and dialog panels draw no visible edge (`--cirth-card-border-color:
  transparent`; forced colors still draw it).
- A card's or a dialog's header and footer bands are one fixed step below
  the panel's own surface, so a band reads against its body the same way in
  a card and in a dialog (D14: in variant C's dark scheme the dialog's
  bands derive from the canvas and stand 1.23:1 from the body, against
  1.07:1 in cards).
- Fields keep the control edge (≥ 3:1 on their surface) on the surface
  they sit on, with a faint inner shade at the top (`inset 0 1px 1px`,
  5%). Checkbox and radio edges are drawn as an inset ring.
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

- A button paints its fill with `--cirth-button-background-image` and
  level 1, without the rim; hovered, level 2; pressed, a flat 10% shade and
  the ring alone (movement belongs to [motion](motion-system.md)).
- **Exceptions.** The dialog's close button (`.close`) and the buttons of
  a `.group` take no volume, no level and no movement. In a group the
  neutral button takes the field's edge and overlaps the field's edge by
  one border width, so the joint is one line. Buttons in dropdown rows
  follow [dropdown command rows](dropdown-command-rows.md).
- The neutral button (`.secondary`, reset) is the raised level without an
  edge outside a group; in the dark scheme one step lighter than the
  raised level (lightness + 0.06), so it separates from a card. The danger
  button takes the brand fill's lightness and chroma at the error hue
  (`oklch(from var(--cirth-primary-surface) l c 25)`), 0.05 darker on
  hover.
- A button's label holds 4.5:1 at the worst painted pixel of its text box.
- A mark or a switch thumb holds 3:1 against the fill it sits on, in every
  state (default, valid, invalid) and both schemes: on a light fill it takes
  a dark role computed against that fill (D12: in variant C's dark scheme a
  white mark on the invalid fill reads 1.97:1, on the valid fill 2.98:1).
- A selected control holds **3:1 against the surface it sits on, by fill
  or by edge**: a checked mark that is neither disabled nor carries
  `aria-invalid` takes the accent's text role as its edge (fixes D1); the
  segmented choice keeps the control edge and floats on level 1 (in the
  dark scheme lightness + 0.07 over the raised level).
- The switch thumb takes a shadow (`0 1px 3px`, 25%).

### Focus

The ring stays the library's outline (2px, 2px away) and arrives at once;
a halo of the accent at 20% reaches 6px from the edge. Inside a `.group`
the ring is on the group and the halo is omitted.

### Badges

A badge fill is the status color at 13% mixed into its base, its edge the
status color at 38%, its text the status text role (≥ 4.5:1). The base is
`var(--cirth-surface-base, var(--cirth-surface))`.

`--cirth-surface-base` is set only by a state tint, on the element that
carries it, to the `--cirth-surface` that element inherits. A selected row
sets it on the `tr`, whose cells then rebind `--cirth-surface` to the tint
(as `src/content/_table.scss` does today), so a badge in the row keeps its
hue (green mixed into the accent tint turns grey). Containers do not set
it. Measured for all five families on every surface that republishes
`--cirth-surface`.

Not promised: a surface nested inside a tinted row (a card in a cell)
inherits the row's base.

### Opting out, forced colors, contrast, print

- A preset turns the materials off with tokens: Metro sets the four
  levels and `--cirth-rim` to `none`, `--cirth-button-background-image` and
  `--cirth-floating-backdrop-filter` to `none`,
  `--cirth-floating-background-mix` to 100%, and a visible card edge.
- **Translucency floor.** The default mix holds primary and muted text at
  4.5:1 over fully black and fully white content; disabled text keeps the
  contrast it has on the opaque panel (inactive components are exempt from
  the 4.5:1 floor, and the disabled color does not reach it even opaque).
  If the measurement fails at 82%, the default mix rises until it holds
  (the audit estimates 86% in the light scheme and 93% in the dark) before
  anything else changes.
- Forced colors: every border stays; shadows, the rim and the halo
  disappear; floating panels paint `Canvas` with no filter.
- `prefers-contrast: more` and, where the engine supports it (Chromium
  only), `prefers-reduced-transparency: reduce`: the mix is 100% and the
  filter `none`.
- Print drops shadows, gradients and backdrop filters.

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

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Variant C's materials | Maintainer, 2026-12-04 | Elevation and translucency over a lower canvas |
| The rim apart from the levels | UX review, 2026-12-06, reading variant C | Buttons keep the flat fill C gives them |
| Nine tokens. Rejected: classes per surface; an undocumented custom property for the badge base | Design; AGENTS.md (a new public token solves a demonstrated general need, recorded here) | One public place to tune and to turn off |
| Dark rings lighter than the surface, one edge per floating surface, bands a fixed step from their own panel, marks at 3:1 on their fill. Rejected: variant C's values for these | Visual audit, 2026-12-06 (D12 to D14) | Defects of the target, fixed while adopting it |
| Volume by shading the bottom. Rejected: a light top half | Measurement | A light top cost the label 4.5:1 |
| Opaque background tokens, translucency as a mix of them. Rejected: translucent background tokens | CSS review, 2026-12-06 | Children read an opaque surface; a preset turns the glass off with two tokens |
| Badges on state tints mix into the base the tint records | Maintainer decision on badges, 2026-12-04, with the hue measured | A badge keeps its meaning on a selected row |
| Opaque floating surfaces in forced colors and with more contrast | Accessibility review | Readability does not depend on the backdrop there |

## Acceptance

- [ ] Levels, rim, materials and surfaces match variant C in light and dark, three engines (`tests/depth.spec.js`, new; visual baselines on request).
- [ ] Primary, danger, neutral, grouped and close buttons compared with C at rest, hovered and pressed, light and dark: no rim on buttons, no level or movement on `.close` and in a `.group`, one line at the group's joint.
- [ ] Every label ≥ 4.5:1 at the worst painted pixel; every control edge ≥ 3:1; every selected control ≥ 3:1 by fill or edge on canvas, card, notices and dialog (D1 fixed).
- [ ] Primary and muted text in menus and popovers ≥ 4.5:1 over fully black and fully white content, light and dark, the mix raised if needed; disabled text no worse than on the opaque panel; a dark menu ≥ 1.15:1 against the card beneath.
- [ ] Dark scheme: each ring lighter than the surface it outlines; one 1px transition on every overlay edge; band to body contrast equal within 0.02 in cards and dialogs; marks and thumbs ≥ 3:1 on their fill in default, valid and invalid states (D12, D13, D14).
- [ ] Badges, five families, on every republishing surface and on selected rows.
- [ ] Forced colors keep borders and paint panels `Canvas`; more contrast makes them opaque; print drops shadows, gradients and filters; Metro turns everything off with tokens.
- [ ] Foundations (depth and light), Presets and Upgrading updated; the DTCG changes listed.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Shadow tokens compose the levels and the rim; buttons and switch thumbs gain shadows | Authors who override shadow tokens | Set the level tokens, or the component tokens as before |
| `--cirth-box-shadow: none` no longer removes the dialog's shadow | Authors who used it to flatten every overlay | Also set `--cirth-modal-box-shadow`, or the level tokens |
| Canvas one step lower; cards without a visible edge | Everyone, visually | A preset or `--cirth-card-border-color` restores an edge |
| Neutral button white instead of grey in the light scheme, one step above the raised level in the dark; danger weighted like the brand | Everyone, visually | Nothing |
| Menus and popovers translucent | Everyone, visually | `--cirth-floating-background-mix: 100%` and `--cirth-floating-backdrop-filter: none` |

## Open questions

1. **Notices and badges.** A badge on a notice of the same family may
   nearly vanish; the measurement decides whether a notice counts as a
   state tint.
