---
layout: docs.njk
tokenTools: true
description: Cirth's spacing foundations, the rhythm and component spacing knobs, the space scale, five flow steps, gutters and container widths.
---

{% from "foundation-specimens.njk" import specimens %}

# Spacing and layout

Cirth separates spacing into two independent knobs, both defaulting to
16px at 14px to 16px text and scaling with `--cirth-base-size` outside
that range:

- **`--cirth-spacing`** sets the **rhythm** between blocks: the five flow
  steps, `.grid` gaps and the padding of landmarks, sections and running
  blocks. No element carries an outer margin of its own; the second of two
  siblings in a block container takes a top margin chosen by their
  relation.
- **`--cirth-component-spacing`** drives the **space scale**
  (`--cirth-space-1` to `--cirth-space-24`, in quarters of the knob) and
  the space **inside components**: card insets, dialog and notice padding,
  popover padding and table cell side padding.

Neither knob changes control padding (which follows the control's own text
in `em`), table row heights or target floors, so opening the rhythm or
tightening card padding never shrinks a button or input target.

## The two knobs, flow steps and containers

{{ specimens(foundations.spacing, "Spacing tokens: sample, token and role, value") }}

The flow steps are multiples of `--cirth-spacing` (8, 16, 24, 24 and 32px
at application density; 8, 16, 32, 48 and 80px under the
[editorial layer](/editorial)). Set `--cirth-spacing` to change all five,
or set a single step to change one relation. `.container` and classless
landmarks default to `--cirth-container-max-width: 100%` so application
screens use the viewport width; the editorial layer restores `60rem`
(960px). Every [spacing token](/tokens#spacing-and-layout) is in the
reference.

## Override

Tighter interiors inside cards, notices, popovers and cells, without
changing the rhythm between blocks or the 36px control height (44px
wherever any coarse pointer exists):

```css
:root {
  --cirth-component-spacing: 0.75rem;
}
```

More open rhythm between blocks and a capped reading width, leaving cards
and cells at their default 16px inset:

```css
:root {
  --cirth-spacing: 1.25rem;
  --cirth-container-max-width: 72rem;
}
```

One relation only, here more room before every `h1` and `h2`:

```css
:root {
  --cirth-flow-section: 3rem;
}
```

## Related pages

- [Customization: spacing and layout](/customization#spacing-and-layout):
  which relation takes which step.
- [Editorial layer](/editorial): reading rhythm and the 60rem measure.
- [Container](/layout/container), [Grid](/layout/grid),
  [Row](/layout/row) and [Actions](/layout/actions).
- [Token reference: spacing and layout](/tokens#spacing-and-layout)
