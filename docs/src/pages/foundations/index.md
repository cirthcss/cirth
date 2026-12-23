---
layout: docs.njk
description: The visual foundations of Cirth, colour and surfaces, typography, spacing and layout, borders and radii, depth and motion, each shown with its tokens and values.
---

# Foundations

Every component in Cirth is drawn from a small set of decisions: an accent
colour and a page background, one base text size, two spacing knobs, one
base radius, four elevation levels and named motion patterns. These pages show each decision with
a sample, what it means, the custom property that holds it and its value,
so you can find the token behind what you see before you change it.

<ul class="docs-foundation-index">
  <li><a href="/colors"><div class="card docs-foundation-tile"><span class="docs-foundation-preview docs-foundation-preview-color" aria-hidden="true"><span></span><span></span><span></span><span></span></span><strong>Color and surfaces</strong><span>The accent, the four surface levels, edges, inks and status families.</span></div></a></li>
  <li><a href="/foundations/typography"><div class="card docs-foundation-tile"><span class="docs-foundation-preview docs-foundation-preview-type" aria-hidden="true">Ag</span><strong>Type system</strong><span>The base size, font stacks, heading ladder, roles, weights and leading.</span></div></a></li>
  <li><a href="/foundations/spacing"><div class="card docs-foundation-tile"><span class="docs-foundation-preview docs-foundation-preview-space" aria-hidden="true"><span></span><span></span><span></span></span><strong>Spacing and layout</strong><span>The rhythm and component knobs, the five flow steps, gutters and the grid.</span></div></a></li>
  <li><a href="/foundations/borders"><div class="card docs-foundation-tile"><span class="docs-foundation-preview docs-foundation-preview-radius" aria-hidden="true"><span></span><span></span></span><strong>Borders and radii</strong><span>The base radius, nested corners, borders at rest and the focus ring.</span></div></a></li>
  <li><a href="/foundations/depth-and-motion"><div class="card docs-foundation-tile"><span class="docs-foundation-preview docs-foundation-preview-depth" aria-hidden="true"><span></span></span><strong>Depth and motion</strong><span>Elevation levels, rim light, translucency, stacking and motion patterns.</span></div></a></li>
</ul>

## Which tokens to set

Cirth has more than 250 custom properties, and most of them are not meant
to be set. Each has a kind: an **input** that other values derive from, a
**derived** value, a **role**, a **scale** step or a **slot** that a
component sets for itself. [How the token system works](/customization#how-the-token-system-works)
explains what each kind means for an override, and the
[Token reference](/tokens#complete-property-inventory) gives every token
its kind. Start from the inputs.

A value on these pages is a default of the shipped theme. A component can
give a slot its own value, so the same name can have a different value in a
card or a dialog: the sample shows the token's value where the sample is.

## Where the values come from

The defaults are read from the build that this site loads, through the
[JSON export](/tokens#tokens-outside-css), so they always match the CSS.
With JavaScript, each page also shows the value that the browser computes
now, in the site's scheme and preset (Site appearance, in the header). The
export describes only the default theme, and it gives derived colours as
final values: the relation to the input exists only in the CSS. That is why
changing an input is better than copying a derived value.

## Related pages

- [Customization](/customization): where to put an override and how the
  cascade layer works.
- [Token reference](/tokens): every token, filterable by name, component
  and goal.
- [Colour schemes and themes](/themes) and [Presets](/presets): complete alternative looks.
