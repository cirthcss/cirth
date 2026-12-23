---
layout: docs.njk
tokenTools: true
description: Cirth's typographic foundations, font stacks, the size scale and the type roles, with their tokens, values and an override.
searchTerms: typography type scale fonts font size
---

{% from "foundation-specimens.njk" import specimens %}

# Type system

By default Cirth uses system fonts and downloads no font. It uses two
families, body and display, and a monospace font for code. Sizes derive
from one root input, `--cirth-base-size` (`0.875rem`, 14px on a 20px line
at application density), and each element takes a **role** rather than a
fixed size: a page title is `h1`, a field's name is a label, a caption is
meta. When you change the base size or a role, every element that reads it
updates together.

This page describes the visual system: the base size, the heading ladder,
the font families and the roles, with their tokens. Which element to write
for a heading, a list, a quotation or inline meaning is in
[Text and headings](/content/typography). For reading-focused pages at
16px on a 24px line with a looser heading ladder, use the opt-in
[editorial layer](/editorial).

## Base size, ladder and roles

{{ specimens(foundations.typography, "Typography tokens: sample, token and role, value") }}

At the default base (`0.875rem`, 14px), the content heading ladder runs
from `--cirth-h1-font-size` (26px) down through `h2` (22px), `h3` (20px),
`h4` (18px), `h5` (16px) and `h6` (equal to `--cirth-base-size`, 14px).
Each heading level reads its own token into `--cirth-font-size`, so a
preset or theme can adjust the ladder without overriding element selectors.
The size scale runs from `--cirth-font-size-xs` (12px) to
`--cirth-font-size-7xl` (56px). Every text size keeps its ratio to
`--cirth-base-size`; objects and spacing keep their designed pixels between
14px and 16px and scale outside that range. Every
[typography token](/tokens#typography) is in the reference.

## Override

Change the overall density by setting `--cirth-base-size` in `rem` on a
theme root (`:root`, `:host` or `.cirth` in scoped builds). Leave the root
`html` font size at `100%` so the reader's browser preference still applies:

```css
:root {
  --cirth-base-size: 0.9375rem; /* 15px */
}
```

Load a webfont yourself, then put its family first in the stack. The body
family also sets controls; the display family sets headings.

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

On devices with any coarse pointer (`@media (any-pointer: coarse)`), Cirth
raises editable field text to at least `16px` so iOS does not zoom
the page when a field receives focus, while fine-pointer screens keep the
14px application density.

## Related pages

- [Customization: base size and typography](/customization#base-size)
- [Editorial layer](/editorial): 16px reading typography and ladder.
- [Presets](/presets#fonts): each preset's families and heading ladder.
- [Token reference: typography](/tokens#typography)
