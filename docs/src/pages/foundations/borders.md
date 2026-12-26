---
layout: docs.njk
tokenTools: true
description: Cirth's border foundations, the base radius, the border at rest and the focus ring, with their tokens, values and an override.
---

{% from "foundation-specimens.njk" import specimens %}

# Borders and radii

One radius and one border width shape every edge. `--cirth-border-radius`
is the radius of controls; a container's radius is 1.5 times that, so it is
rounder than the controls inside it, and small inline marks (a checkbox, inline code) have a maximum
radius so they never look like circles. `--cirth-border-width` is the width
of structural borders at rest; interactive controls read
`--cirth-form-element-border-width` (which defaults to
`--cirth-border-width` so themes can thicken control edges independently),
and markers such as the current entry of a stacked nav use the border-width
scale directly. Border **colours** are
roles of their own, described under [Edges](/colors#edges).

## Corners, strokes and the focus ring

{{ specimens(foundations.borders, "Border and radius tokens: sample, token and role, value") }}

The radius scale runs from `--cirth-radius-none` to `--cirth-radius-pill`
and the border-width scale from `--cirth-border-width-0` to
`--cirth-border-width-4`. Every
[border token](/tokens#borders-radii-and-outlines) is in the reference.

## Override

Make every corner square with one declaration: containers, checkboxes and
code derive their radius from this token, so they change too. Radios and
switches keep the shapes that show what they are.

```css
:root {
  --cirth-border-radius: 0px;
}
```

Write `0px` (with a unit) so derived `calc()` and `min()` corner formulas
stay valid. Keep the focus ring at least 2px wide. A thinner ring, or a ring in a colour
chosen only for its look, can have less than the 3:1 contrast that a focus
indicator needs. The default ring uses the accent's text role, which keeps
that contrast on every surface level.

## Related pages

- [Customization: borders and radius](/customization#borders-and-radius)
- [Colors: edges](/colors#edges)
- [Token reference: borders, radii and outlines](/tokens#borders-radii-and-outlines)
