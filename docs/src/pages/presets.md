---
layout: docs.njk
description: The material and metro presets, what each is for, which tokens it moves, how it behaves in light, dark and increased contrast, and how to give it its fonts.
searchTerms: preset presets theme material metro
---

# Presets

A preset is a stylesheet that gives new values to some of the default
theme's `--cirth-*` tokens and does nothing else: no component styles, no
reset rules, no scheme logic. It works with any of the four builds, loads
after the build and uses the same [cascade layer](/customization#cascade-layers),
so a token that you set yourself wins over both, wherever you load it. Try
each preset on the whole site with **Site preset** in the header, or on one
example with the **Preset** menu above it, which leaves the rest of the
page unchanged. An example's code is the same in every preset: the preset
is the stylesheet you load. For larger text and a looser rhythm on pages
that people read, the [editorial layer](/editorial) combines with any
preset.

| Preset | For | Moves |
| --- | --- | --- |
| `material` | An interface that should read as Material Design 3 | Colour roles, face, weights, heading sizes, radius, control height, focus ring, surfaces, elevation, motion, and derived tokens |
| `metro` | An interface in the manner of Windows Phone and Windows 8 | Accent, canvas, neutrals, face, weights, display size, radius, flow, shadows, motion |

## Loading a preset

```html
<link rel="stylesheet" href="dist/cirth.min.css">
<link rel="stylesheet" href="dist/presets/material.min.css">
```

```css
@import "@cirthcss/cirth";
@import "@cirthcss/cirth/presets/material";
```

Replace `material` with `metro`. Load one preset at a time: they
set some of the same tokens, the later one wins on those, and you get a mix
of both.

The preset sets tokens that the build declares, so it must come after the
build. With any preset, the build's print rules still print black text on
white.

Every preset sets both colour schemes and its own values for increased
contrast, so `data-theme` and `prefers-contrast: more` keep working with
it.

### From a CDN or a download

[CDN files](/delivery#cdn-files) has a version-pinned jsDelivr snippet, with
its integrity hash, for each preset. Without a package manager or a CDN,
download `cirth-dist-<version>.tar.gz` from
[GitHub Releases](https://github.com/cirthcss/cirth/releases): the presets
are in its `dist/presets/` folder, next to the builds.

### Starting from a preset

A preset is a starting point, not a lock. Load it, then set the few tokens
you want to change in your own stylesheet:

```html
<link rel="stylesheet" href="dist/cirth.min.css">
<link rel="stylesheet" href="dist/presets/material.min.css">
<link rel="stylesheet" href="theme.css">
```

```css
/* theme.css */
:root {
  --cirth-primary: light-dark(#006a6a, #4cdada);
  --cirth-border-radius: var(--cirth-radius-sm);
}
```

Your rules are outside Cirth's cascade layer, so they win over the preset
wherever they load, and every role derived from the accent follows the new
one: links, the primary button, focus rings, the selected state.

A preset makes no network request. It names its font and lets the operating
system provide it, so the font appears only where it is installed: see
[Fonts](#fonts) for how to load one yourself.

## material

Cirth styled as [Material Design 3](https://m3.material.io/): M3's
baseline colour scheme, a Roboto stack, its corners, state layer, focus
ring, elevation and easing, as far as Cirth's tokens carry them. Every
colour is one of M3's own values, from the tokens Google publishes.

It overrides broadly, *derived* tokens included, where M3 derives a state
differently from Cirth, and it takes M3's density where Cirth's tokens can
carry it.

| Area | What it sets | M3 source |
| --- | --- | --- |
| Colour | Accent `#6750a4` / `#d0bcff`; canvas `#fef7ff` / `#141218`; ink, muted and secondary text and the contrast surface from M3's roles; the error from M3's medium-contrast scheme in light, where the baseline red sat too close to Cirth's warning, and from its baseline in dark | [Color roles](https://m3.material.io/styles/color/roles) |
| Typography | Roboto, then Roboto Flex, then the system stack; headings 28, 22, 16, 14 and 14px (headline-medium, title-large, title-medium, title-small), h1 and h2 at 400, h3 to h6 at 500; display from 36 to 57px | [Type scale](https://m3.material.io/styles/typography/type-scale-tokens) |
| Radius | 4px fields and menus (`--cirth-border-radius`, `--cirth-popover-border-radius`), 8px badges (`--cirth-badge-border-radius`), 12px cards (`--cirth-card-border-radius`), pill standalone buttons and segmented groups (`--cirth-button-border-radius`; joined `.group` buttons keep 4px), 28px modal dialogs (`--cirth-modal-border-radius`) with 24px padding (`--cirth-modal-padding`), 2px checkboxes with 2px unchecked choice and switch strokes (`--cirth-choice-border-width`), pill active stacked-nav entries (`--cirth-nav-current-border-radius`) | [Corner radius scale](https://m3.material.io/styles/shape/corner-radius-scale) |
| Density | Buttons, fields, selects, segmented options and table rows 40px tall (44px wherever a coarse pointer exists, as in the core); card and page spacing stay the core's (dialogs use 24px padding) | Common buttons |
| Focus | A crisp 3px ring, 2px outside the control with no translucent halo (`--cirth-focus-halo-width: 0px`), in M3's secondary colour on general controls and primary colour on form fields (`--cirth-form-element-focus-color`) | Focus indicator tokens |
| Surfaces | M3 container hierarchy: cards on `surface-container-low` (`#f7f2fa` / `#1d1b20`) outlined in `outline-variant` with seamless bands, menus and popovers on `surface-container` (`#f3edf7` / `#211f26`), dialogs on `surface-container-high` (`#ece6f0` / `#2b2930`) with seamless bands; flat outlined fields letting their host surface show through (`--cirth-form-element-background-color: transparent`, `--cirth-form-element-box-shadow: 0 0 0 transparent`); tonal neutral buttons (`#e8def8` / `#4a4458`) framed with M3's `outline` border (`--cirth-button-secondary-border-color: var(--cirth-form-element-border-color)`) so neutral actions hold >= 3:1 edge contrast on light and dark dialogs (set `--cirth-button-secondary-border-color: transparent` if borderless tonal pills are wanted), hollow M3 switches (`#e6e0e9` / `#36343b` track with 2px outline and outline-coloured unchecked thumb), divided pill segmented buttons with secondary-container selection and primary selection stroke, primary slider handle and linear progress bar on framed secondary-container tracks, and active stacked-nav pills (`12px` inline padding, side bar and nested guide rail hidden on screen via `--cirth-nav-current-bar-width: 0px` and `--cirth-nav-rail-width: 0px`, with the active bar restored in forced colours and increased contrast); menus, popovers and select pickers opaque, without an outline in light (it returns under increased contrast) and with the cards' edge in dark | [Color roles](https://m3.material.io/styles/color/roles) |
| Elevation | Menus, popovers and select pickers at level 2, dialogs at level 3; cards flat; buttons flat at rest (`0 0 0 transparent`), rising to level 1 under the pointer | [Applying elevation](https://m3.material.io/styles/elevation/applying-elevation) |
| Motion | States in 200ms on M3's standard easing, `cubic-bezier(0.2, 0, 0, 1)`; entrances on the emphasized decelerate curve (300ms small, 500ms large and travel, 300ms glide, no spring overshoot), exits on the emphasized accelerate curve (150ms small, 200ms large); a pressed button does not move (`--cirth-control-press-offset: 0px`) | [Easing and duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs) |
| Derived tokens | The filled button is the accent in both schemes, with M3's on-primary as its label; hover is M3's state layer (the label at 8% over the fill); edges are M3's outline and outline-variant; the dialog backdrop is M3's scrim | [State layers](https://m3.material.io/foundations/interaction/states/state-layers) |

**Left to the default:** success and warning (M3 defines neither), the
flow, the padding inside cards, cells and popovers (16px in a card, as
M3's), and the icons, which are data URIs drawn in the default neutral
colours.

**What a preset cannot reproduce.** Fields share the buttons' 40px height
rather than M3's 56px, and switches keep Cirth's compact inline track size.
M3 Expressive defines physics springs without published CSS transition
curves; the preset uses the easing curves M3 documents for transitions.
Dynamic colour is computed at runtime from a source colour, and ripples and
floating labels are components; none of them is a token.

**Light and dark.** In dark, the filled button is M3's light violet with a
deep violet label, as M3 draws it. The same label marks checkboxes, radios,
the switch thumb and the selected segment. A danger button, light in dark
too, takes a red of M3's error palette as its label: white in light, a
deep red in dark (`--cirth-danger-on-surface`), dark enough to hold its
contrast when pressed. The preset also sets the derived
tokens on every element with `data-theme`, so a part of the page that
forces a scheme keeps the preset.

**Increased contrast.** Under `prefers-contrast: more` the preset switches
to M3's own high-contrast scheme: a deep violet accent in light and a near
white one in dark, black or white ink and labels, AAA muted text
(`#322f37` / `#e6e0e9`), and strong outlines.

## metro

Metro was the design language of Windows Phone 7 and 8 and of Windows 8.
In the words of its first design guide, it "uses type to echo the visual
language of airport and metro system signage": clean, light, open and fast,
with generous space and one accent on a black or white page. A Windows
Phone theme was exactly that, a background and an accent colour, and this
preset is one in Cirth's tokens. Sources: Microsoft's
[theme resources](https://learn.microsoft.com/en-us/previous-versions/windows/apps/ff769552(v=vs.105))
and [themes](https://learn.microsoft.com/en-us/previous-versions/windows/apps/ff402557(v=vs.105))
for Windows Phone, the
[Windows 8 layout grid](https://learn.microsoft.com/en-us/previous-versions/windows/apps/hh872191(v=win.10)),
and [MSDN Magazine, December 2011](https://learn.microsoft.com/en-us/archive/msdn-magazine/2011/december/windows-phone-how-to-translate-common-design-principles-to-the-windows-phone).

| Area | What it sets | Metro source |
| --- | --- | --- |
| Colour | Cobalt `#0050ef`, filled the same in both schemes (hover mixed 91.7% toward black), with a light cobalt (`oklch(72% 0.14 262.6deg)`) for text in dark; stark `#fff` light and `#000` dark canvases with explicit flat neutral surface steps and ≥ 3:1 control borders; achromatic neutrals, ink one step stronger | Windows Phone 8's accent palette; the dark and light backgrounds |
| Typography | Segoe UI Variable, Segoe UI, Selawik, Open Sans, then the system stack; headings light (300) on a signage ladder of 40, 28, 20, 16, 14 and 14px, display light (300) up to 72px | Windows Phone's Segoe WP styles: titles light, huge text light, size 72 |
| Radius and stroke | Square corners (`0px`) on every box, badge, switch, range bar and segmented group (radios stay circular so they remain distinct from checkboxes); 2px frames on interactive controls and switches (`--cirth-form-element-border-width`) while structural dividers (table rules, `hr`, card bands) stay 1px; crisp focus outline with no translucent halo (`--cirth-focus-halo-width: 0px`) | Windows Phone framed controls |
| Space | `--cirth-spacing` at 20px (`metrics.base(20px)`), so the flow steps are 10, 20, 30, 30 and 40px, and 10, 20, 40, 60 and 100px under the [editorial layer](/editorial). `--cirth-component-spacing` stays the core's (16px) so component interiors do not expand; vertical control padding adjusts to keep controls 36px on mouse (44px coarse) with the 2px stroke | The Windows 8 grid, in 20px units |
| Surfaces and depth | Flat: elevation levels 1, 3 and 4, `--cirth-rim` and all card, button, field, overlay, segmented and switch-thumb shadows set to `0 0 0 transparent`; stark `#fff`/`#000` canvas and card fills with crisp borders; high-contrast flat field fills inside `2px` frames; hollow rectangular switches with ink unchecked thumbs and cobalt checked tracks; rectangular `10px` cobalt slider bar and framed linear progress bar; square divided segmented controls with full cobalt selection; floating panels opaque (`100%`, no blur); popovers and bordered neutral buttons outlined in `--cirth-form-element-border-color` (`transparent` fill with an 8% ink wash on hover); dialogs dim the page to black (37.5% light, 75% dark) with no blur | |
| Motion | 167ms on `cubic-bezier(0.1, 0.9, 0.2, 1)` for state changes, small and large entrances, travel and glide (no spring overshoot); fast exits (120ms small, 167ms large on `cubic-bezier(0.7, 0, 1, 0.5)`); zero press movement (`--cirth-control-press-offset: 0px`) | The Windows animation library's curve and press timing |

**Left to the default:** the status colours, control heights (36px fine,
44px coarse), table rows, component spacing (`--cirth-component-spacing`),
the 1px structural dividers on tables and cards and the title weight.

**What a preset cannot reproduce.** Live tiles, panoramas, pivots and the
application bar are components and layouts. Metro's page transitions slid
and turned content, and a preset can time a transition, not move one. Metro
also put white text on cyan and teal at under 3:1; Cirth's label has to
clear 4.5:1, which is one reason the accent is cobalt.

**Light and dark.** On the phone the accent did not change with the
background, and here it does not either: the filled button is the same
cobalt on both pages. Accent text lightens in dark so that it reads on the
near black page.

**Increased contrast.** Under `prefers-contrast: more` cobalt deepens in
light and lightens as text in dark, while the dark fill stays a deep cobalt
under its white label; the muted and secondary inks and the visited link
strengthen and stay grey.

## Fonts

A preset sets a font-family stack but downloads no font. The browser uses the
first installed family in that stack and falls back to a system face.

The material preset prefers Roboto and Roboto Flex. The metro preset prefers
Segoe UI, then Selawik and Open Sans. Layout and controls still work when those
families are absent; the visual resemblance is simply less exact.

To use a webfont consistently, host licensed font files with the application
or use a provider allowed by the project's privacy and security policy. Load
the font before the preset is rendered:

```html
<link rel="stylesheet" href="/fonts/application-fonts.css">
<link rel="stylesheet" href="/assets/cirth.min.css">
<link rel="stylesheet" href="/assets/material.min.css">
```

A self-hosted font stylesheet can define the family with `@font-face`:

```css
@font-face {
  font-family: "Roboto";
  src: url("/fonts/roboto-regular.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
```

Provide every weight the preset uses. Material uses regular and medium
weights for its main roles. Metro can use light, semilight, regular and
semibold weights. A browser synthesizes a missing weight, but the result may
not match the intended design.

Roboto and Selawik are available under the SIL Open Font License from their
respective projects. Segoe UI is supplied with Windows and is not a font file
Cirth redistributes. Review a font's license before self-hosting it.

## Writing your own

A preset is the same thing as a theme of your own, packaged: see
[Themes](/themes#your-own-theme) for the shape, and for how to keep
increased contrast working when you override a colour.
