---
layout: docs.njk
tokenTools: true
description: Cirth's border foundations, the radius knob, the resting edge and the focus ring, with their tokens, values and an override.
---

{% from "foundation-specimens.njk" import specimens %}

# Borders and radii

One radius and one stroke shape every edge. `--cirth-border-radius` is
the controls' corner; a container is one step softer than the controls
inside it, and small inline marks (a checkbox, inline code) are capped so
they never read as circles. `--cirth-border-width` is the resting edge on
all four sides; markers such as the current entry of a stacked nav use the
stroke scale directly. Edge **colours** are roles of their own, described
under [Edges](/colors#edges).

## Corners, strokes and the focus ring

{{ specimens(foundations.borders, "Border and radius tokens: sample, token and role, value") }}

The radius scale runs from `--cirth-radius-none` to `--cirth-radius-pill`
and the stroke scale from `--cirth-border-width-0` to
`--cirth-border-width-4`. Every
[border token](/tokens#borders-radii-and-outlines) is in the reference.

## Override

Square every corner with one declaration: containers, checkboxes and code
derive from the knob, so they follow. Radios and switches keep the shapes
that tell what they are.

```css
:root {
  --cirth-border-radius: 0;
}
```

Keep the focus ring at least 2px. A thinner ring, or one in a colour you
chose for its look, can fall under the 3:1 a focus indicator needs; the
default ring is the accent's text role, which holds it on every level.

## Related pages

- [Customization: borders and radius](/customization#borders-and-radius)
- [Colors: edges](/colors#edges)
- [Token reference: borders, radii and outlines](/tokens#borders-radii-and-outlines)
