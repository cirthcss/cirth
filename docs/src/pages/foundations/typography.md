---
layout: docs.njk
tokenTools: true
description: Cirth's typographic foundations, font stacks, the size ladder and the type roles, with their tokens, values and an override.
---

{% from "foundation-specimens.njk" import specimens %}

# Typography

Cirth sets type in the system stack by default and downloads no font. Two
families do the work, body and display, plus a mono face for code. Sizes
come from one ladder, and each element takes a **role** rather than a raw
size: a field's name is a label, a caption is meta, an `h3` is a title.
Change a role and every element in it follows.

For how the elements themselves look (headings, lists, quotations, inline
meaning), see [Typography in Content](/content/typography).

## Families, roles and steps

{{ specimens(foundations.typography, "Typography tokens: sample, token and role, value") }}

The ladder runs from `--cirth-font-size-xs` (12px) to
`--cirth-font-size-7xl` (56px). Headings resolve through
`--cirth-font-size`, a slot each heading level sets, so a larger heading
scale is one declaration on the level, not a new class. Every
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

To make every caption, column head and help text larger, change the role,
not the elements:

```css
:root {
  --cirth-meta-font-size: 0.875rem;
}
```

Keep editable text at 16px or more: a smaller size makes iOS zoom the page
when a field takes focus. Fields use the body step, so do not lower
`--cirth-font-size-md` to tighten a layout.

## Related pages

- [Customization: typography](/customization#typography)
- [Presets](/presets#fonts): each preset's families.
- [Token reference: typography](/tokens#typography)
