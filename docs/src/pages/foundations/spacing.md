---
layout: docs.njk
tokenTools: true
description: Cirth's spacing foundations, the flow knob and its five steps, container padding, gutters and the grid, with their tokens, values and an override.
---

{% from "foundation-specimens.njk" import specimens %}

# Spacing and layout

Space in Cirth has two owners. **Flow** is the space between siblings: no
element carries an outer margin of its own, and the second of two siblings
takes one step of the flow scale, chosen by what the two are to each
other. **Containers** own the space inside them: a card its padding, a
`.grid` and a `.row` their gap, the page its gutter. One knob,
`--cirth-spacing`, times the flow; the controls' padding is kept apart, so
opening the rhythm never shrinks a target.

## The knob, the steps and the containers

{{ specimens(foundations.spacing, "Spacing tokens: sample, token and role, value") }}

The flow steps are multiples of `--cirth-spacing`, so one declaration
retimes all five; set a single step to change one relation. The space
scale (`--cirth-space-0` to `--cirth-space-24`) is what the roles point
at. Every [spacing token](/tokens#spacing-and-layout) is in the reference.

## Override

A denser page: tighten the flow and widen the container. Controls keep
their 44px floor because their padding is not on the flow knob.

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
