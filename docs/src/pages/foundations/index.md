---
layout: docs.njk
description: The visual foundations of Cirth, colour and surfaces, typography, spacing and layout, borders and radii, depth and motion, each shown with its tokens and values.
---

# Foundations

Every component in Cirth is drawn from a small set of decisions: an accent
and a canvas, a type scale, a spacing knob, a radius knob, two shadows and
one transition. These pages show each decision with a sample, what it
means, the variable that holds it and its value, so you can find the token
behind what you see before you change it.

<ul class="docs-foundation-index">
  <li><a href="/colors"><div class="card docs-foundation-tile"><span class="docs-foundation-preview docs-foundation-preview-color" aria-hidden="true"><span></span><span></span><span></span><span></span></span><strong>Color and surfaces</strong><span>The accent, the four surface levels, edges, inks and status families.</span></div></a></li>
  <li><a href="/foundations/typography"><div class="card docs-foundation-tile"><span class="docs-foundation-preview docs-foundation-preview-type" aria-hidden="true">Ag</span><strong>Typography</strong><span>Font stacks, the size ladder, roles such as label and meta, weights and leading.</span></div></a></li>
  <li><a href="/foundations/spacing"><div class="card docs-foundation-tile"><span class="docs-foundation-preview docs-foundation-preview-space" aria-hidden="true"><span></span><span></span><span></span></span><strong>Spacing and layout</strong><span>The flow knob and its five steps, container padding, gutters and the grid.</span></div></a></li>
  <li><a href="/foundations/borders"><div class="card docs-foundation-tile"><span class="docs-foundation-preview docs-foundation-preview-radius" aria-hidden="true"><span></span><span></span></span><strong>Borders and radii</strong><span>The radius knob, the resting edge and the focus ring.</span></div></a></li>
  <li><a href="/foundations/depth-and-motion"><div class="card docs-foundation-tile"><span class="docs-foundation-preview docs-foundation-preview-depth" aria-hidden="true"><span></span></span><strong>Depth and motion</strong><span>Shadows, the stacking scale and transition timing.</span></div></a></li>
</ul>

## Which tokens to set

Cirth has more than 250 custom properties, and most of them are not meant
to be set. Each one has a kind, and the kind says what to do with it:

| Kind | What it is | Set it when |
| --- | --- | --- |
| input | A value the rest derives from, such as the accent or the canvas | You are making a theme. Start here |
| derived | Computed from an input, such as a hover fill | Only to break the derivation for one role |
| role | A named job, such as the meta text size or the control radius | You want that job done differently everywhere |
| scale | A step on a ladder, such as `--cirth-space-4` | Rarely: roles point at steps, so moving a step moves every role on it |
| slot | A variable a component paints through, rebound as it draws | Never on `:root`: the component replaces it |

A value on these pages is a default of the shipped theme. A component can
rebind a slot inside itself, so the same name can hold a different value
in a card or a dialog: the sample shows what the token paints where the
sample is.

## Where the values come from

The defaults are read from the build this site loads, through the
[JSON export](/tokens#tokens-outside-css), so they cannot drift from the
CSS. With JavaScript, each page also shows the value the browser computes
now, in the scheme and preset chosen in the header. The export describes
the default theme only, and it resolves derived colours to values: the
relationship stays in the CSS, which is why changing an input is better
than copying a derived value.

## Related pages

- [Customization](/customization): where to put an override and how the
  cascade layer works.
- [Token reference](/tokens): every token, filterable by name, component
  and goal.
- [Themes](/themes) and [Presets](/presets): complete alternative looks.
