---
layout: docs.njk
tokenTools: true
description: Cirth's depth and motion foundations, elevation levels, rim light, translucent overlays, stacking and named motion patterns.
---

{% from "foundation-specimens.njk" import specimens %}

# Depth and motion

Cirth models depth with three elevation levels (`--cirth-elevation-1`,
`--cirth-elevation-3` and `--cirth-elevation-4`), a top-edge highlight (`--cirth-rim`) composed onto
floating untinted surfaces, and translucent overlays
(`--cirth-floating-background-mix` and `--cirth-floating-backdrop-filter`)
for neutral popovers and select pickers. Cards float on level 1 over a
canvas one step below them without a visible border; buttons keep a flat
fill on a ring and a 2px shadow (3px under the pointer) so controls sit in
their form instead of floating above it. In the dark scheme each level's
ring is lighter than the surface it outlines, and overlays sit on a lighter
surface level.

Motion is split by size and direction rather than one shared duration:
state changes (`--cirth-motion-state`, 150ms), button presses
(`--cirth-motion-press`, 90ms), small overlays (`-small-in` 220ms,
`-small-out` 140ms), large overlays (`-large-in` 320ms, `-large-out`
200ms), overlay travel (`--cirth-motion-travel` on `--cirth-ease-spring`)
and indicator glides (`--cirth-motion-glide`). Under
`prefers-reduced-motion: reduce`, movement stops and overlays switch to a
short fade instead of flashing.

## Elevation, materials, stacking and motion

{{ specimens(foundations.depth, "Depth and motion tokens: sample, token and role, value") }}

A modal dialog opened with `showModal()` and an open popover live in the
browser's top layer, above every `z-index`; `--cirth-z-index-fixed` and
`--cirth-z-index-modal` cover fixed headers and modal fallbacks. Under `prefers-contrast: more`, `forced-colors: active`
and (where supported) `prefers-reduced-transparency: reduce`, floating
panels become opaque without blur and recover visible borders. Print drops
shadows, gradients and backdrop filters. Every
[motion and depth token](/tokens#motion-depth-and-layering) is in the
reference.

## Override

For flat, opaque surfaces with visible card edges (as `metro` does), set
shadow tokens to `0 0 0 transparent` rather than `none`. A `none` value
invalidates any shadow list composed from the token, including a control's
focus halo. Restate scheme-level tokens on `[data-theme]` subtrees if your
page mixes light and dark regions.

```css
:root,
[data-theme] {
  --cirth-elevation-1: 0 0 0 transparent;
  --cirth-elevation-3: 0 0 0 transparent;
  --cirth-elevation-4: 0 0 0 transparent;
  --cirth-rim: 0 0 0 transparent;
  --cirth-button-box-shadow: 0 0 0 transparent;
  --cirth-button-hover-box-shadow: 0 0 0 transparent;
  --cirth-floating-backdrop-filter: none;
  --cirth-floating-background-mix: 100%;
  --cirth-card-border-color: var(--cirth-container-border-color);
}
```

Because `--cirth-modal-box-shadow` composes `--cirth-elevation-4`
directly, overriding `--cirth-box-shadow` alone no longer removes a
dialog's shadow: set the elevation levels or set `--cirth-modal-box-shadow`
too.

For quicker state transitions and no overshoot on overlays:

```css
:root {
  --cirth-motion-state: 100ms;
  --cirth-ease-spring: var(--cirth-ease-enter);
  --cirth-control-press-offset: 0px;
}
```

`--cirth-transition` derives from `--cirth-motion-state` and
`--cirth-ease-state`, so changing the state tokens updates every control
transition built on it. Under `prefers-reduced-motion: reduce`, Cirth
removes movement, zeroes control transitions and keeps a short opacity fade
on dialogs and popovers. A busy spinner pauses its rotation and stays visible
as a static indicator; a `.skeleton` placeholder stops shimmering. Reduce
your own animations yourself.

## Related pages

- [Colors: elevation](/colors#elevation)
- [Customization: motion](/customization#motion)
- [Accessibility and user preferences](/guides/accessibility)
- [Token reference: motion, depth and layering](/tokens#motion-depth-and-layering)
