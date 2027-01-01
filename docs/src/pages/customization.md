---
layout: docs.njk
description: Customize Cirth with CSS custom properties, understand token relationships and place overrides correctly in the cascade.
searchTerms: customise customize theme colour color tokens custom properties
---

# Customization

Customize Cirth with ordinary CSS. Put your overrides in a stylesheet that
your application loads:

```css
:root {
  --cirth-primary: #2563eb;
  --cirth-font-family: Inter, system-ui, sans-serif;
  --cirth-border-radius: 0.375rem;
}
```

A CSS custom property is a named value whose name begins with `--`. Cirth
reads `--cirth-*` properties throughout its rules. Changing a high-level
input such as `--cirth-primary` updates the values derived from it.

To see what a token changes before you change it, start from
[Foundations](/foundations/): each area shows its roles with a sample,
their meaning and their value in the scheme and preset you have chosen.
This page is about where to put the override and how it reaches the
components.

{% demo "customization" %}

## Put overrides in the right place

For the default or classless build, set page-wide values on `:root`:

```css
:root {
  --cirth-primary: oklch(55% 0.19 255);
}
```

`:root` represents the document's root element, normally `html`.

For a scoped build, set them on the `.cirth` wrapper:

```css
.cirth {
  --cirth-primary: oklch(55% 0.19 255);
}
```

The scoped build declares its tokens on that wrapper. A value on `:root`
cannot override a value declared directly on the descendant wrapper through
inheritance. [Using Cirth with existing CSS](/guides/existing-css) covers
that boundary in detail.

## How the token system works

The [token reference](/tokens) labels each public property with one of five
kinds. The label helps predict the effect of an override.

### Inputs

Inputs are sources for a family of related values. Set these for broad
changes:

```css
:root {
  --cirth-primary: #7c3aed;
  --cirth-error: #b91c1c;
  --cirth-success: #15803d;
  --cirth-warning: #a16207;
}
```

`--cirth-primary` sets the accent text, filled controls, focus indicators and
related states. The status inputs set the validation and status roles.
`--cirth-base-size` sets the text size and the sizes and spaces derived
from it ([Base size](#base-size)); `--cirth-spacing` and
`--cirth-component-spacing` set the space between blocks and the space
inside components ([Spacing and layout](#spacing-and-layout)).

### Derived values

Derived tokens are calculated from another token:

```css
--cirth-primary-surface-active: color-mix(
  in oklch,
  var(--cirth-primary) 91.7%,
  black
);
```

Override a derived value only when you intend to break that relationship.
Afterward it no longer follows changes to its original input.

### Roles

A role sets one specific thing, such as `--cirth-modal-max-width` (the width
of dialogs), `--cirth-code-color` or `--cirth-form-element-border-color`. Use
a role when the thing it names is exactly what you need to change.

### Scales

Scales provide reusable steps such as `--cirth-space-*`,
`--cirth-radius-*`, `--cirth-font-size-*`,
`--cirth-border-width-*` and `--cirth-line-height-*`.

Prefer a role built on the scale when the change has a meaning. For
example, set `--cirth-modal-max-width` for the width of dialogs. Use a scale
step directly when you define a new pattern in your application.

### Slots

Slots are values that each component sets for itself, such as its text
colour or its background. Examples include `--cirth-color`,
`--cirth-background-color`, `--cirth-border-color`, `--cirth-font-size` and
`--cirth-control-box-shadow`.

Setting `--cirth-color` on `:root` changes the default body text, but a
heading or a button can give that slot its own value. Use
`--cirth-ink` for the page's text role or the relevant component token
when you want a broader, predictable result.

<span id="start-here"></span>

## Common customizations

### Accent

```css
:root {
  --cirth-primary: light-dark(#6d28d9, #c4b5fd);
}
```

`light-dark(light, dark)` chooses a value from the element's active colour
scheme. Check the filled-control label token,
`--cirth-primary-on-surface`, when selecting a light accent. Your colour
pair still needs contrast testing in every state.

To move the accent to another hue, write it in OKLCH, where the lightness
is the first number, and keep the light accent dark enough for a white label
on the filled button:

```css
:root {
  --cirth-primary: light-dark(oklch(50% 0.09 200), oklch(72% 0.1 200));
}
```

- A white label reads 4.5:1 on the filled button up to a lightness of 0.55,
  whatever the hue.
- Cirth adjusts accent text by itself: it darkens it in the light scheme and
  lightens it in the dark scheme, until it has a contrast of 4.5:1 on every
  surface level, for any accent.
- A hue close to a status colour, such as a red near the error colour or a
  green near the success colour, makes a link read like a status message.
  Compare them side by side.

[Colors](/colors) explains the accent, status roles and surfaces.
[Themes](/themes) explains colour schemes and `data-theme`.

### Base size

```css
:root {
  --cirth-base-size: 0.75rem;
}
```

`--cirth-base-size` is the size of running text and controls: 0.875rem by
default, 14px at the reader's usual 16px. Everything that goes with the
text derives from it, so this one value sets the density of the interface:

- The font sizes and the heading ladder keep their ratio to it, and so do
  the table rows.
- The spacing scale and the objects and measures bound to text (a
  checkbox, an icon, a navigation row, the width of a dialog or a popover,
  the measure of a form) keep their size while the text is between 14 and
  16px, and follow it outside: at 12px a 20px checkbox is 17px, at 20px it
  is 25px.
- Radii, borders, shadows, motion and the 44px touch targets stay as they
  are.

A token you set yourself still wins over the value derived from the base.

Set the base on `:root`, or on `.cirth` in the
[scoped builds](/package#screen-builds), and in rem: Firefox draws some
nested corners only when their lengths share a unit. A custom property
keeps the value it computed where it was declared, so a base set on an
element inside the page does not resize what derives from it there. The
[editorial layer](/editorial) is such a region done for you: one class with
its own base, 1rem, for a site or a part of it that people read.

### Typography

```css
:root {
  --cirth-font-family: "IBM Plex Sans", system-ui, sans-serif;
  --cirth-font-family-display: "IBM Plex Serif", Georgia, serif;
  --cirth-line-height: 1.6;
}
```

Cirth does not download fonts. Load any webfont yourself, then put its family
first in the appropriate stack. `--cirth-font-family` is the body and
control family. `--cirth-font-family-display` is the heading family.

Use the element's semantic heading level for document structure. Change its
appearance with tokens or application CSS, not by choosing a different
heading number. [Text and headings](/content/typography) explains that distinction.

### Spacing and layout

```css
:root {
  --cirth-spacing: 1.25rem;
  --cirth-component-spacing: 0.75rem;
  --cirth-container-max-width: 72rem;
  --cirth-grid-max-columns: 4;
}
```

Two inputs set the spacing, each 16px by default and derived from the
[base size](#base-size), so a larger base moves both:

- `--cirth-spacing` is the rhythm: the space between blocks, the gaps of a
  `.grid`, and the padding of running-text blocks such as `pre` and
  `blockquote`.
- `--cirth-component-spacing` is the space inside components: the padding
  of a card, a dialog, a popover, a notice or a table cell, and the gaps
  inside them. The spacing scale, `--cirth-space-1` to `-16`, is made of
  quarters of it, so a component that reads the scale follows it.

Neither changes the size of a control, a table row or a checkbox: those go
with the text. The example above opens the page's rhythm and tightens its
components.

`--cirth-grid-min-column` and `--cirth-grid-max-columns` set how narrow and
how many the columns of a `.grid` can be, and `--cirth-row-min-column` the
width the children of a `.row` grow from ([Grid](/layout/grid),
[Row](/layout/row)).

Form control padding is separate from both knobs, so changing them does not
change the size of controls. Adjust
`--cirth-form-element-spacing-vertical` and
`--cirth-form-element-spacing-horizontal` deliberately when controls need
different proportions.

No element has an outer margin of its own. The second of two siblings gets
one step of the flow scale above it, chosen by the relation between the
two. Every relation applies among the children of a block container (the
body, `main`, `article`, `section`, `aside`, `form`, `fieldset`, `dialog`,
a card, a container); in any other parent, such as a `div`, only the
relations that end on text do:

| Step | Default | Between |
| --- | --- | --- |
| `--cirth-flow-line` | 8px | a label and its field, a field and its help text, two list items, a heading and what follows it |
| `--cirth-flow-element` | 16px | two blocks: paragraphs, lists, tables, fields |
| `--cirth-flow-group` | 24px | a block and an `h3` to `h6`; a fieldset and its neighbours; two cards, and a card and the block beside it |
| `--cirth-flow-section` | 24px | a block and an `h1` or `h2`; two sections; a page's `main > header` and what follows it |
| `--cirth-flow-chapter` | 32px | two top-level sections of `main` |

Every step is a multiple of `--cirth-spacing`, so changing it changes all
five; set one step to change a single relation. The flow rules have zero
specificity, so any margin rule of your own wins. Containers set the space
inside them: a card or a dialog with its padding, `.grid` and `.row` with
their gap.

### Borders and radius

```css
:root {
  --cirth-border-radius: 0px;
  --cirth-border-width: 1px;
}
```

Use `0px` rather than a unitless `0` so derived `calc()` and `min()` corner
expressions remain valid. The main radius sets the radius of controls and
containers. Controls whose shape shows their function, such as radio buttons
and switches, keep their shape.

### Motion

```css
:root {
  --cirth-transition: 120ms ease-out;
}
```

Cirth applies reduced-motion preferences to `--cirth-transition` and its own
movements: under `prefers-reduced-motion: reduce`, the busy indicator
pauses into a static spinner, indeterminate progress renders a static bar,
and overlays keep only a 150ms opacity fade. Individual `--cirth-motion-*`
tokens are not zeroed under `reduce`, so wrap custom transitions that read
them in `@media (prefers-reduced-motion: no-preference)`. Application
animations remain your responsibility.

## Light, dark and increased contrast

Use [Themes](/themes) when a value changes by colour scheme or when a
subtree must force one scheme. Use
`@media (prefers-contrast: more)` for adjustments that belong only to a
user's increased-contrast preference.

```css
:root {
  --cirth-primary: light-dark(#6d28d9, #c4b5fd);
}

@media (prefers-contrast: more) {
  :root {
    --cirth-primary: light-dark(#4c1d95, #ede9fe);
  }
}
```

Do not assume a mathematically related colour passes the required contrast.
Test actual text, controls, focus indicators and states in both schemes.

## Cascade layers

A cascade layer is a named level in the CSS cascade. It lets you decide which
groups of rules win before the browser compares selector specificity.

Every Cirth build and preset puts its rules in one layer named `cirth`. Cirth
has no sublayers and no `!important` declarations.

CSS that you write outside any layer has priority over CSS in a layer:

```css
button {
  border-radius: 999px;
}
```

That ordinary rule, outside any layer, overrides Cirth without copying
Cirth's selector or making yours more specific.

### Your own layers

If the application uses layers too, declare their order before any rule
fills them:

```css
@layer reset, cirth, components;
@import "@cirthcss/cirth";
@import "@cirthcss/cirth/presets/material";

@layer reset {
  /* Lower priority than Cirth. */
}

@layer components {
  /* Higher priority than Cirth. */
}

.site-footer {
  /* Unlayered, so it has priority over every normal layer above. */
}
```

A CSS `@import` must come before normal style rules; a layer-order statement
can come before it. If you move the imports below a style rule, the browser
ignores them.

In HTML, this sets the same order before the linked stylesheets:

```html
<style>
  @layer reset, cirth, components;
</style>
<link rel="stylesheet" href="/assets/cirth.min.css">
<link rel="stylesheet" href="/assets/application.css">
```

### Presets

A preset shares the `cirth` layer with the build. Load it after the build
so its token declarations follow the defaults:

```css
@import "@cirthcss/cirth";
@import "@cirthcss/cirth/presets/material";
```

Your overrides outside a layer can load before or after that pair and still
have priority. Inside the same layer, the source order decides between
declarations of equal priority.

### Importing Cirth into another layer

This is valid:

```css
@import "@cirthcss/cirth" layer(frameworks);
```

It puts Cirth's own layer inside the outer one. You rarely need this,
because the package already has the `cirth` layer. When you only need an
order, prefer a layer-order statement.

## What tokens cannot change

Custom properties change values, not which selectors exist. Choose a
different [package build](/package#screen-builds) for:

- removal of optional class selectors;
- scoping under a `.cirth` wrapper;
- the combination of those two boundaries.

A custom property also cannot change responsive behavior that depends on
selectors or on fixed breakpoints.

<span id="token-reference"></span>
<span id="tokens-outside-css"></span>

## Complete reference and JSON

[Token reference](/tokens) lists every public property by category and
kind. It also documents the light and dark JSON exports for tools that
cannot read CSS.

The JSON lists the root tokens of the default theme. It is not a
stylesheet for the browser and not an export of a preset, and it does not
include every slot that a component sets for itself.

## Common mistakes

- Setting a slot when you intended to set a theme input or role.
- Putting scoped-build overrides on `:root` instead of `.cirth`.
- Loading a preset before the screen build.
- Adding `!important` before checking the layer order.
- Changing colours without testing contrast and interaction states.
- Loading multiple screen builds together.

## Related pages

- [Colors](/colors) for colour roles and derivation.
- [Colour schemes and themes](/themes) for schemes, subtree themes and user preferences.
- [Presets](/presets) for maintained token override sets.
- [Using Cirth with existing CSS](/guides/existing-css) for the limits
  between Cirth and other CSS.
