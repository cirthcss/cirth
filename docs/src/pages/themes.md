---
layout: docs.njk
description: Light and dark schemes, the shipped presets, and how to write and verify a theme of your own with --cirth-* custom properties.
searchTerms: theme themes colour color scheme schemes dark mode light mode data-theme
---

# Colour schemes and themes

A theme in Cirth is a set of values for the `--cirth-*` custom properties.
Start with one input; the roles derived from it change with it:

```css
:root {
  --cirth-primary: light-dark(#2563eb, #93c5fd);
}
```

The default theme includes a light and a dark scheme. A preset overrides a
maintained set of tokens. A custom theme is a stylesheet of your
application that sets only the values it needs to change.

## Light and dark

Cirth declares both schemes, light and dark (often called light mode and dark
mode), and follows the operating system's colour-scheme preference by
default. The browser uses the active `color-scheme` for
built-in controls as well as for `light-dark()`. Cirth's
`data-theme="light"` and `data-theme="dark"` convention forces the
corresponding scheme for an element and its subtree.

```html
<html data-theme="dark">
```

A `:root` override applies to **both** schemes, and it applies everywhere,
including inside a subtree that forces one:

```css
:root {
  --cirth-primary: #2563eb;
}
```

When light and dark should differ, give the token both values at once with
[`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark):

```css
:root {
  --cirth-primary: light-dark(#2563eb, #93c5fd);
}
```

Cirth uses this form internally. The browser picks one of the two values
where the token is *used*, for the colour scheme of that element, so one
line works for the page and for any widget that forces its own scheme. If
your build tool converts CSS for older browsers, it can break exactly this;
[Compatibility](/compatibility#if-your-build-transpiles-css) lists the tools
that do and the setting that stops them.

You can also use the scheme selectors directly, to change one scheme without
changing the other:

```css
:root:not([data-theme="dark"]) {
  --cirth-primary: #2563eb;
}

[data-theme="dark"] {
  --cirth-primary: #93c5fd;
}
```

For a value that applies everywhere, prefer the pair: it is one line, and
its two values cannot get out of step.

### `data-theme` in scoped builds

The normal builds follow `data-theme` on any ancestor. The scoped builds
also follow a light-DOM ancestor `data-theme` whenever `.cirth` sets no
`data-theme` of its own. Placing `data-theme` on `.cirth` (or on an element
inside it) overrides the host page for that region:

```html
<div class="cirth" data-theme="dark">…</div>
```

[Using Cirth with existing CSS](/guides/existing-css) explains the scoped
builds and how tokens are inherited in full.

### `data-theme` on a shadow host

A web component that loads Cirth into its shadow root is themed on its own
element, the shadow host. `data-theme` there themes everything inside the
shadow root, in every build: in a scoped build it themes each `.cirth`
wrapper that sets no `data-theme` of its own.

```html
<order-panel data-theme="dark"></order-panel>
```

An element inside the shadow root with its own `data-theme` still wins for
its subtree. A `data-theme` on the page around the component does not reach
inside: CSS does not cross a shadow boundary that way.

## Presets

Cirth includes two optional preset stylesheets that change only tokens:
`material` and `metro`. Try them with **Site preset** in this
site's header, or with the preset menu above a live example.

{% include "theme-swatches.njk" %}

[Presets](/presets) explains their purpose, loading order, changed tokens,
colour-scheme behavior and font setup.

## Your own theme

Start from the [common customizations](/customization#start-here) and add
only what you need. Some common cases:

### Change the dark scheme only

```css
[data-theme="dark"] {
  --cirth-canvas: #0b1120;
  --cirth-card-background-color: #111827;
}
```

Or, as a pair, if you are setting the light value anyway:

```css
:root {
  --cirth-canvas: light-dark(#ffffff, #0b1120);
}
```

### Theme one embedded widget

Scoped builds put everything under `.cirth`, so a widget can have a theme
that the host page does not know about:

```html
<link rel="stylesheet" href="dist/cirth.scoped.min.css">

<div class="cirth" data-theme="dark" style="--cirth-primary: #34d399">
  <article>
    <h2>Settings</h2>
    <button type="button">Save</button>
  </article>
</div>
```

### Keep increased contrast working

Cirth includes rules for `prefers-contrast: more` that strengthen text
colours, thin lines and focus rings. Your overrides are outside Cirth's
layer, so a token that you set without a condition also wins there, and
that turns the preference off for that token. Give the token a stronger
value where the reader asked for more contrast:

```css
/* your accent, in both schemes */
:root {
  --cirth-primary: #2563eb;
}

/* and a stronger one where the user asked for it */
@media (prefers-contrast: more) {
  :root {
    --cirth-primary: #1e3a8a;
  }
}
```

Every preset of Cirth does this. [Accessibility and user
preferences](/guides/accessibility#increased-contrast) lists what these
rules change.

## Verifying your theme

Cirth's shipped themes, the default and every preset, are verified: every
text pair clears WCAG AA (4.5:1, or 7:1 under `prefers-contrast: more`) and
every non-text indicator clears 3:1, in light and dark, on every page of this
site.

That verification covers the values that Cirth ships. **It does not cover
values that you set.** The relationships stay, so a derived hover colour
keeps its relation to any accent you give, but whether the result passes a
threshold depends on the colour you chose. When you change an
input, check:

- your accent against the page, as link text;
- `--cirth-primary-on-surface` against `--cirth-primary-surface`, as a button
  label;
- `--cirth-muted-color` against the page;
- the status borders against a field.
