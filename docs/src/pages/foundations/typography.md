---
layout: docs.njk
tokenTools: true
description: Cirth's typographic foundations, font stacks, the size scale and the type roles, with their tokens, values and an override.
searchTerms: typography type scale fonts font size
---

{% from "foundation-specimens.njk" import specimens %}

# Type system

By default Cirth uses the system fonts and downloads no font. It uses two
families, body and display, and a monospace font for code. Sizes come from
one scale, and each element takes a **role** rather than a fixed size: a
field's name is a label, a caption is meta, an `h3` is a title. When you
change a role, every element with that role changes.

This page describes the visual system: the families, the size scale and the
roles, with their tokens. Which element to write for a heading, a list, a
quotation or inline meaning is in [Text and headings](/content/typography).

## Families, roles and steps

{{ specimens(foundations.typography, "Typography tokens: sample, token and role, value") }}

The scale runs from `--cirth-font-size-xs` (12px) to
`--cirth-font-size-7xl` (56px). Headings get their size from
`--cirth-font-size`, a slot that each heading level sets, so a larger
heading needs one declaration on its level, not a new class. Every
[typography token](/tokens#typography) is in the reference.

## Override

Load the webfont yourself, then put its family first in the stack. The
body family also sets controls; the display family sets headings.

```css
:root {
  --cirth-font-family: "Inter", system-ui, sans-serif;
  --cirth-font-family-display: "Fraunces", Georgia, serif;
}
```

To make every caption, column heading and help text larger, change the
role, not the elements:

```css
:root {
  --cirth-meta-font-size: 0.875rem;
}
```

Keep editable text at 16px or more: with smaller text, iOS zooms the page
when a field receives focus. Fields use the body size, so do not lower
`--cirth-font-size-md` to make a layout denser.

## Related pages

- [Customization: typography](/customization#typography)
- [Presets](/presets#fonts): each preset's families.
- [Token reference: typography](/tokens#typography)
