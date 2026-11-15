---
layout: docs.njk
tokenTools: true
description: Cirth's spacing foundations, the base spacing and its five steps, container padding, gutters and the grid, with their tokens, values and an override.
---

{% from "foundation-specimens.njk" import specimens %}

# Spacing and layout

Cirth sets space in two ways. **Flow** is the space between siblings: no
element has an outer margin of its own, and the second of two siblings gets
one step of the flow scale above it, chosen by the relation between the
two. **Containers** set the space inside them: a card with its padding, a
`.grid` and a `.row` with their gap, the page with its gutter. One value,
`--cirth-spacing`, sets the flow. Control padding is separate, so more space
between elements never makes a target smaller.

## The base value, the steps and the containers

{{ specimens(foundations.spacing, "Spacing tokens: sample, token and role, value") }}

The flow steps are multiples of `--cirth-spacing`, so one declaration
changes all five; set a single step to change one relation. The roles take
their values from the space scale (`--cirth-space-0` to
`--cirth-space-24`). Every [spacing token](/tokens#spacing-and-layout) is in the reference.

## Override

A denser page: less space between elements and a wider container. Controls
keep their minimum of 44px, because their padding does not depend on
`--cirth-spacing`.

```css
:root {
  --cirth-spacing: 0.75rem;
  --cirth-container-max-width: 72rem;
}
```

One relation only, here more room before every `h1` and `h2`:

```css
:root {
  --cirth-flow-section: 4rem;
}
```

## Related pages

- [Customization: spacing and layout](/customization#spacing-and-layout):
  which relation takes which step.
- [Container](/layout/container), [Grid](/layout/grid),
  [Row](/layout/row) and [Actions](/layout/actions).
- [Token reference: spacing and layout](/tokens#spacing-and-layout)
