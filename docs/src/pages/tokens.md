---
layout: docs.njk
tokenTools: true
description: Complete reference for Cirth's public CSS custom properties and generated light and dark token JSON.
---

# Token reference

This page lists every public `--cirth-*` custom property in Cirth's
builds. Start with
[Customization](/customization) if you need to learn which level to
override and where to place the rule.

A CSS custom property stores a reusable value. Not every token in this list
is meant as a general theme setting. The **kind** column tells theme inputs,
derived values, component slots, roles and scale steps apart.

Container padding and flow are independent. An `article` sets both
`--cirth-block-spacing-horizontal` and `--cirth-block-spacing-vertical` to
`--cirth-space-4` (16px). Its direct bands use the same tokens, including how
far they reach across the padding to the card's edge. Change the padding
tokens on the article to change its inner spacing; change `--cirth-spacing`
to change the space between blocks.
See [Card](/components/card) for band and flush-card examples.

## Tokens outside CSS

The package also ships the default theme's tokens as
[W3C Design Tokens](https://www.designtokens.org/tr/2025.10/format/) (DTCG 2025.10)
JSON, for design tools and other platforms that cannot read a stylesheet:

```js
import light from "@cirthcss/cirth/tokens/light" with { type: "json" };
import dark from "@cirthcss/cirth/tokens/dark" with { type: "json" };
```

Each file is one colour scheme and complete on its own, so a tool that
treats files as modes can load one per mode. Token names drop the
`--cirth-` prefix: `--cirth-primary-surface` is `primary-surface`.

The files are generated from the compiled stylesheet on every build, and
they follow the kinds described above:

* A token that is another token (`var(--cirth-primary)`) is exported as an
  alias, `{primary}`, so the relationship survives.
* A derived colour, a `color-mix()`, a relative colour, a numeric `calc()` or
  a composite shadow layer list is exported as the value it resolves to in
  that scheme. DTCG cannot express the live CSS relationship, so the CSS it
  came from is kept under `$extensions["com.github.cirthcss"].css`. A tool
  that reads the value gets the right output today, but it does not follow a
  new accent the way the stylesheet does. Both scheme files export the same
  set of token keys.
* A value no DTCG type can hold (an `em` or viewport-dependent `calc()`, a
  `linear()` easing, an icon `url()`) is not exported as a token. It is
  listed, with its CSS and the reason, under
  `$extensions["com.github.cirthcss"].unrepresented` in the same file.

The export describes the default theme only: not the presets, and not the
`prefers-contrast: more` adjustments.

## Complete property inventory

Every `--cirth-*` token Cirth declares, grouped by what it affects, the
inputs first in each group. The **kind** column is the distinction from
[How the token system works](/customization#how-the-token-system-works):

* **input**: set this; other tokens follow
* **derived**: computed from an input; set it only to break that
* **slot**: a value that a component sets for itself, not a theme setting
* **role**: a named setting a component reads directly
* **scale**: a step of a scale

Only the inputs are meant as global settings. A derived token follows its
input. A component gives a slot its own value, so a value set on `:root` is
replaced wherever a component sets its own. To see the main
roles with their samples and an example override, start from
[Foundations](/foundations/).

{% if tokenValuesMeasured %}
The third column is each token's default in the light and dark schemes,
read from the [JSON export](#tokens-outside-css) of the build this site
loads; a short value the export cannot type is printed as the CSS it is
written in, while longer unrepresented expressions (such as SVG data URIs
or `linear()` easings) are summarized by kind. A swatch paints the token
itself, so it shows the scheme and preset chosen in the header. **Read by**
lists the parts of the library that use the token.
{% else %}
This build of the site ran without `dist/tokens/`, so the default values
are not shown.
{% endif %}

<form class="docs-token-filter" role="search" aria-label="Tokens" data-docs-token-filter hidden>
  <label for="docs-token-filter-input">Filter by name, kind, component or goal</label>
  <div class="group">
    <input id="docs-token-filter-input" type="search" name="token" autocomplete="off" spellcheck="false" placeholder="radius, card, link colour" aria-describedby="docs-token-filter-status">
    <button type="reset" class="secondary">Show all</button>
  </div>
  <p id="docs-token-filter-status" class="docs-token-filter-status" role="status" data-docs-token-filter-status></p>
</form>

### Accent and status

Change the brand colour and everything that follows it (links, primary buttons, focus ring, checked controls) and the success, warning and error families.

| Token | Kind | Default, light · dark |
| --- | --- | --- |
| {{ "--cirth-error" | tokenName("input") | safe }} | input | {{ "--cirth-error" | tokenValue | safe }} |
| {{ "--cirth-primary" | tokenName("input") | safe }} | input | {{ "--cirth-primary" | tokenValue | safe }} |
| {{ "--cirth-success" | tokenName("input") | safe }} | input | {{ "--cirth-success" | tokenValue | safe }} |
| {{ "--cirth-warning" | tokenName("input") | safe }} | input | {{ "--cirth-warning" | tokenValue | safe }} |
| {{ "--cirth-contrast-active" | tokenName("role") | safe }} | role | {{ "--cirth-contrast-active" | tokenValue | safe }} |
| {{ "--cirth-contrast-on-surface" | tokenName("role") | safe }} | role | {{ "--cirth-contrast-on-surface" | tokenValue | safe }} |
| {{ "--cirth-contrast-surface" | tokenName("role") | safe }} | role | {{ "--cirth-contrast-surface" | tokenValue | safe }} |
| {{ "--cirth-contrast-surface-active" | tokenName("role") | safe }} | role | {{ "--cirth-contrast-surface-active" | tokenValue | safe }} |
| {{ "--cirth-contrast-text" | tokenName("role") | safe }} | role | {{ "--cirth-contrast-text" | tokenValue | safe }} |
| {{ "--cirth-contrast-underline" | tokenName("role") | safe }} | role | {{ "--cirth-contrast-underline" | tokenValue | safe }} |
| {{ "--cirth-danger-on-surface" | tokenName("role") | safe }} | role | {{ "--cirth-danger-on-surface" | tokenValue | safe }} |
| {{ "--cirth-primary-on-surface" | tokenName("role") | safe }} | role | {{ "--cirth-primary-on-surface" | tokenValue | safe }} |
| {{ "--cirth-secondary-active" | tokenName("role") | safe }} | role | {{ "--cirth-secondary-active" | tokenValue | safe }} |
| {{ "--cirth-secondary-text" | tokenName("role") | safe }} | role | {{ "--cirth-secondary-text" | tokenValue | safe }} |
| {{ "--cirth-secondary-underline" | tokenName("role") | safe }} | role | {{ "--cirth-secondary-underline" | tokenValue | safe }} |
| {{ "--cirth-contrast-border" | tokenName("derived") | safe }} | derived | {{ "--cirth-contrast-border" | tokenValue | safe }} |
| {{ "--cirth-contrast-border-active" | tokenName("derived") | safe }} | derived | {{ "--cirth-contrast-border-active" | tokenValue | safe }} |
| {{ "--cirth-contrast-focus" | tokenName("derived") | safe }} | derived | {{ "--cirth-contrast-focus" | tokenValue | safe }} |
| {{ "--cirth-contrast-underline-active" | tokenName("derived") | safe }} | derived | {{ "--cirth-contrast-underline-active" | tokenValue | safe }} |
| {{ "--cirth-error-active" | tokenName("derived") | safe }} | derived | {{ "--cirth-error-active" | tokenValue | safe }} |
| {{ "--cirth-error-border" | tokenName("derived") | safe }} | derived | {{ "--cirth-error-border" | tokenValue | safe }} |
| {{ "--cirth-error-surface" | tokenName("derived") | safe }} | derived | {{ "--cirth-error-surface" | tokenValue | safe }} |
| {{ "--cirth-error-text" | tokenName("derived") | safe }} | derived | {{ "--cirth-error-text" | tokenValue | safe }} |
| {{ "--cirth-primary-active" | tokenName("derived") | safe }} | derived | {{ "--cirth-primary-active" | tokenValue | safe }} |
| {{ "--cirth-primary-border" | tokenName("derived") | safe }} | derived | {{ "--cirth-primary-border" | tokenValue | safe }} |
| {{ "--cirth-primary-border-active" | tokenName("derived") | safe }} | derived | {{ "--cirth-primary-border-active" | tokenValue | safe }} |
| {{ "--cirth-primary-focus" | tokenName("derived") | safe }} | derived | {{ "--cirth-primary-focus" | tokenValue | safe }} |
| {{ "--cirth-primary-surface" | tokenName("derived") | safe }} | derived | {{ "--cirth-primary-surface" | tokenValue | safe }} |
| {{ "--cirth-primary-surface-active" | tokenName("derived") | safe }} | derived | {{ "--cirth-primary-surface-active" | tokenValue | safe }} |
| {{ "--cirth-primary-text" | tokenName("derived") | safe }} | derived | {{ "--cirth-primary-text" | tokenValue | safe }} |
| {{ "--cirth-primary-underline" | tokenName("derived") | safe }} | derived | {{ "--cirth-primary-underline" | tokenValue | safe }} |
| {{ "--cirth-primary-underline-active" | tokenName("derived") | safe }} | derived | {{ "--cirth-primary-underline-active" | tokenValue | safe }} |
| {{ "--cirth-secondary-border" | tokenName("derived") | safe }} | derived | {{ "--cirth-secondary-border" | tokenValue | safe }} |
| {{ "--cirth-secondary-border-active" | tokenName("derived") | safe }} | derived | {{ "--cirth-secondary-border-active" | tokenValue | safe }} |
| {{ "--cirth-secondary-focus" | tokenName("derived") | safe }} | derived | {{ "--cirth-secondary-focus" | tokenValue | safe }} |
| {{ "--cirth-secondary-on-surface" | tokenName("derived") | safe }} | derived | {{ "--cirth-secondary-on-surface" | tokenValue | safe }} |
| {{ "--cirth-secondary-surface" | tokenName("derived") | safe }} | derived | {{ "--cirth-secondary-surface" | tokenValue | safe }} |
| {{ "--cirth-secondary-surface-active" | tokenName("derived") | safe }} | derived | {{ "--cirth-secondary-surface-active" | tokenValue | safe }} |
| {{ "--cirth-secondary-underline-active" | tokenName("derived") | safe }} | derived | {{ "--cirth-secondary-underline-active" | tokenValue | safe }} |
| {{ "--cirth-success-active" | tokenName("derived") | safe }} | derived | {{ "--cirth-success-active" | tokenValue | safe }} |
| {{ "--cirth-success-border" | tokenName("derived") | safe }} | derived | {{ "--cirth-success-border" | tokenValue | safe }} |
| {{ "--cirth-success-surface" | tokenName("derived") | safe }} | derived | {{ "--cirth-success-surface" | tokenValue | safe }} |
| {{ "--cirth-success-text" | tokenName("derived") | safe }} | derived | {{ "--cirth-success-text" | tokenValue | safe }} |
| {{ "--cirth-warning-active" | tokenName("derived") | safe }} | derived | {{ "--cirth-warning-active" | tokenValue | safe }} |
| {{ "--cirth-warning-border" | tokenName("derived") | safe }} | derived | {{ "--cirth-warning-border" | tokenValue | safe }} |
| {{ "--cirth-warning-surface" | tokenName("derived") | safe }} | derived | {{ "--cirth-warning-surface" | tokenValue | safe }} |
| {{ "--cirth-warning-text" | tokenName("derived") | safe }} | derived | {{ "--cirth-warning-text" | tokenValue | safe }} |

### Surfaces and text

Change the page background, the raised and overlay levels, the edges between them and the ink on them.

| Token | Kind | Default, light · dark |
| --- | --- | --- |
| {{ "--cirth-canvas" | tokenName("input") | safe }} | input | {{ "--cirth-canvas" | tokenValue | safe }} |
| {{ "--cirth-ink" | tokenName("input") | safe }} | input | {{ "--cirth-ink" | tokenValue | safe }} |
| {{ "--cirth-ink-strong" | tokenName("input") | safe }} | input | {{ "--cirth-ink-strong" | tokenValue | safe }} |
| {{ "--cirth-card-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-card-border-radius" | tokenValue | safe }} |
| {{ "--cirth-card-box-shadow" | tokenName("role") | safe }} | role | {{ "--cirth-card-box-shadow" | tokenValue | safe }} |
| {{ "--cirth-code-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-code-border-radius" | tokenValue | safe }} |
| {{ "--cirth-link-visited-color" | tokenName("role") | safe }} | role | {{ "--cirth-link-visited-color" | tokenValue | safe }} |
| {{ "--cirth-mark-color" | tokenName("role") | safe }} | role | {{ "--cirth-mark-color" | tokenValue | safe }} |
| {{ "--cirth-muted-color" | tokenName("role") | safe }} | role | {{ "--cirth-muted-color" | tokenValue | safe }} |
| {{ "--cirth-text-selection-color" | tokenName("role") | safe }} | role | {{ "--cirth-text-selection-color" | tokenValue | safe }} |
| {{ "--cirth-blockquote-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-blockquote-border-color" | tokenValue | safe }} |
| {{ "--cirth-blockquote-footer-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-blockquote-footer-color" | tokenValue | safe }} |
| {{ "--cirth-card-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-card-background-color" | tokenValue | safe }} |
| {{ "--cirth-card-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-card-border-color" | tokenValue | safe }} |
| {{ "--cirth-container-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-container-border-color" | tokenValue | safe }} |
| {{ "--cirth-card-sectioning-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-card-sectioning-background-color" | tokenValue | safe }} |
| {{ "--cirth-code-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-code-background-color" | tokenValue | safe }} |
| {{ "--cirth-code-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-code-color" | tokenValue | safe }} |
| {{ "--cirth-code-kbd-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-code-kbd-background-color" | tokenValue | safe }} |
| {{ "--cirth-code-kbd-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-code-kbd-color" | tokenValue | safe }} |
| {{ "--cirth-del-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-del-color" | tokenValue | safe }} |
| {{ "--cirth-ins-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-ins-color" | tokenValue | safe }} |
| {{ "--cirth-mark-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-mark-background-color" | tokenValue | safe }} |
| {{ "--cirth-muted-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-muted-border-color" | tokenValue | safe }} |
| {{ "--cirth-surface-overlay" | tokenName("derived") | safe }} | derived | {{ "--cirth-surface-overlay" | tokenValue | safe }} |
| {{ "--cirth-surface-raised" | tokenName("derived") | safe }} | derived | {{ "--cirth-surface-raised" | tokenValue | safe }} |
| {{ "--cirth-surface-recessed" | tokenName("derived") | safe }} | derived | {{ "--cirth-surface-recessed" | tokenValue | safe }} |
| {{ "--cirth-background-color" | tokenName("slot") | safe }} | slot | {{ "--cirth-background-color" | tokenValue | safe }} |
| {{ "--cirth-color" | tokenName("slot") | safe }} | slot | {{ "--cirth-color" | tokenValue | safe }} |
| {{ "--cirth-surface" | tokenName("slot") | safe }} | slot | {{ "--cirth-surface" | tokenValue | safe }} |

### Typography

Change the font stacks, the size scale, weights, line heights and tracking.
`--cirth-base-size` is the size of running text and controls. The font
sizes and the heading ladder keep their ratio to it; the spacing scale and
the metrics bound to text keep their pixels from 14 to 16px of text and
follow it outside ([Base size](/customization#base-size)).

| Token | Kind | Default, light · dark |
| --- | --- | --- |
| {{ "--cirth-base-size" | tokenName("input") | safe }} | input | {{ "--cirth-base-size" | tokenValue | safe }} |
| {{ "--cirth-display-font-size" | tokenName("role") | safe }} | role | {{ "--cirth-display-font-size" | tokenValue | safe }} |
| {{ "--cirth-display-font-weight" | tokenName("role") | safe }} | role | {{ "--cirth-display-font-weight" | tokenValue | safe }} |
| {{ "--cirth-font-family" | tokenName("role") | safe }} | role | {{ "--cirth-font-family" | tokenValue | safe }} |
| {{ "--cirth-font-family-display" | tokenName("role") | safe }} | role | {{ "--cirth-font-family-display" | tokenValue | safe }} |
| {{ "--cirth-h1-font-size" | tokenName("role") | safe }} | role | {{ "--cirth-h1-font-size" | tokenValue | safe }} |
| {{ "--cirth-h2-font-size" | tokenName("role") | safe }} | role | {{ "--cirth-h2-font-size" | tokenValue | safe }} |
| {{ "--cirth-h3-font-size" | tokenName("role") | safe }} | role | {{ "--cirth-h3-font-size" | tokenValue | safe }} |
| {{ "--cirth-h4-font-size" | tokenName("role") | safe }} | role | {{ "--cirth-h4-font-size" | tokenValue | safe }} |
| {{ "--cirth-h5-font-size" | tokenName("role") | safe }} | role | {{ "--cirth-h5-font-size" | tokenValue | safe }} |
| {{ "--cirth-h6-font-size" | tokenName("role") | safe }} | role | {{ "--cirth-h6-font-size" | tokenValue | safe }} |
| {{ "--cirth-heading-font-weight" | tokenName("role") | safe }} | role | {{ "--cirth-heading-font-weight" | tokenValue | safe }} |
| {{ "--cirth-label-font-size" | tokenName("role") | safe }} | role | {{ "--cirth-label-font-size" | tokenValue | safe }} |
| {{ "--cirth-meta-font-size" | tokenName("role") | safe }} | role | {{ "--cirth-meta-font-size" | tokenValue | safe }} |
| {{ "--cirth-text-underline-offset" | tokenName("role") | safe }} | role | {{ "--cirth-text-underline-offset" | tokenValue | safe }} |
| {{ "--cirth-title-font-weight" | tokenName("role") | safe }} | role | {{ "--cirth-title-font-weight" | tokenValue | safe }} |
| {{ "--cirth-typography-spacing-vertical" | tokenName("role") | safe }} | role | {{ "--cirth-typography-spacing-vertical" | tokenValue | safe }} |
| {{ "--cirth-font-family-emoji" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-family-emoji" | tokenValue | safe }} |
| {{ "--cirth-font-family-mono" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-family-mono" | tokenValue | safe }} |
| {{ "--cirth-font-family-sans" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-family-sans" | tokenValue | safe }} |
| {{ "--cirth-font-family-serif" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-family-serif" | tokenValue | safe }} |
| {{ "--cirth-font-size-2xl" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-size-2xl" | tokenValue | safe }} |
| {{ "--cirth-font-size-3xl" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-size-3xl" | tokenValue | safe }} |
| {{ "--cirth-font-size-4xl" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-size-4xl" | tokenValue | safe }} |
| {{ "--cirth-font-size-5xl" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-size-5xl" | tokenValue | safe }} |
| {{ "--cirth-font-size-6xl" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-size-6xl" | tokenValue | safe }} |
| {{ "--cirth-font-size-7xl" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-size-7xl" | tokenValue | safe }} |
| {{ "--cirth-font-size-lg" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-size-lg" | tokenValue | safe }} |
| {{ "--cirth-font-size-md" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-size-md" | tokenValue | safe }} |
| {{ "--cirth-font-size-sm" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-size-sm" | tokenValue | safe }} |
| {{ "--cirth-font-size-xl" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-size-xl" | tokenValue | safe }} |
| {{ "--cirth-font-size-xs" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-size-xs" | tokenValue | safe }} |
| {{ "--cirth-font-weight-bold" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-weight-bold" | tokenValue | safe }} |
| {{ "--cirth-font-weight-light" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-weight-light" | tokenValue | safe }} |
| {{ "--cirth-font-weight-medium" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-weight-medium" | tokenValue | safe }} |
| {{ "--cirth-font-weight-regular" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-weight-regular" | tokenValue | safe }} |
| {{ "--cirth-font-weight-semibold" | tokenName("scale") | safe }} | scale | {{ "--cirth-font-weight-semibold" | tokenValue | safe }} |
| {{ "--cirth-line-height-loose" | tokenName("scale") | safe }} | scale | {{ "--cirth-line-height-loose" | tokenValue | safe }} |
| {{ "--cirth-line-height-none" | tokenName("scale") | safe }} | scale | {{ "--cirth-line-height-none" | tokenValue | safe }} |
| {{ "--cirth-line-height-normal" | tokenName("scale") | safe }} | scale | {{ "--cirth-line-height-normal" | tokenValue | safe }} |
| {{ "--cirth-line-height-relaxed" | tokenName("scale") | safe }} | scale | {{ "--cirth-line-height-relaxed" | tokenValue | safe }} |
| {{ "--cirth-line-height-snug" | tokenName("scale") | safe }} | scale | {{ "--cirth-line-height-snug" | tokenValue | safe }} |
| {{ "--cirth-line-height-tight" | tokenName("scale") | safe }} | scale | {{ "--cirth-line-height-tight" | tokenValue | safe }} |
| {{ "--cirth-tracking-optical" | tokenName("scale") | safe }} | scale | {{ "--cirth-tracking-optical" | tokenValue | safe }} |
| {{ "--cirth-font-size" | tokenName("slot") | safe }} | slot | {{ "--cirth-font-size" | tokenValue | safe }} |
| {{ "--cirth-font-weight" | tokenName("slot") | safe }} | slot | {{ "--cirth-font-weight" | tokenValue | safe }} |
| {{ "--cirth-letter-spacing" | tokenName("slot") | safe }} | slot | {{ "--cirth-letter-spacing" | tokenValue | safe }} |
| {{ "--cirth-line-height" | tokenName("slot") | safe }} | slot | {{ "--cirth-line-height" | tokenValue | safe }} |

### Spacing and layout

Change the space between blocks, the padding inside containers, the container width and the grid.
Two inputs set the spacing: `--cirth-spacing`, the rhythm between blocks,
and `--cirth-component-spacing`, the space inside components, from which
the spacing scale derives ([Spacing and layout](/customization#spacing-and-layout)).

| Token | Kind | Default, light · dark |
| --- | --- | --- |
| {{ "--cirth-component-spacing" | tokenName("input") | safe }} | input | {{ "--cirth-component-spacing" | tokenValue | safe }} |
| {{ "--cirth-spacing" | tokenName("input") | safe }} | input | {{ "--cirth-spacing" | tokenValue | safe }} |
| {{ "--cirth-block-spacing-horizontal" | tokenName("role") | safe }} | role | {{ "--cirth-block-spacing-horizontal" | tokenValue | safe }} |
| {{ "--cirth-block-spacing-vertical" | tokenName("role") | safe }} | role | {{ "--cirth-block-spacing-vertical" | tokenValue | safe }} |
| {{ "--cirth-container-gutter" | tokenName("role") | safe }} | role | {{ "--cirth-container-gutter" | tokenValue | safe }} |
| {{ "--cirth-container-max-width" | tokenName("role") | safe }} | role | {{ "--cirth-container-max-width" | tokenValue | safe }} |
| {{ "--cirth-grid-column-gap" | tokenName("role") | safe }} | role | {{ "--cirth-grid-column-gap" | tokenValue | safe }} |
| {{ "--cirth-grid-max-columns" | tokenName("role") | safe }} | role | {{ "--cirth-grid-max-columns" | tokenValue | safe }} |
| {{ "--cirth-grid-min-column" | tokenName("role") | safe }} | role | {{ "--cirth-grid-min-column" | tokenValue | safe }} |
| {{ "--cirth-grid-row-gap" | tokenName("role") | safe }} | role | {{ "--cirth-grid-row-gap" | tokenValue | safe }} |
| {{ "--cirth-nav-breadcrumb-divider" | tokenName("role") | safe }} | role | {{ "--cirth-nav-breadcrumb-divider" | tokenValue | safe }} |
| {{ "--cirth-nav-element-spacing-horizontal" | tokenName("role") | safe }} | role | {{ "--cirth-nav-element-spacing-horizontal" | tokenValue | safe }} |
| {{ "--cirth-nav-element-spacing-vertical" | tokenName("role") | safe }} | role | {{ "--cirth-nav-element-spacing-vertical" | tokenValue | safe }} |
| {{ "--cirth-nav-link-spacing-horizontal" | tokenName("role") | safe }} | role | {{ "--cirth-nav-link-spacing-horizontal" | tokenValue | safe }} |
| {{ "--cirth-nav-link-spacing-vertical" | tokenName("role") | safe }} | role | {{ "--cirth-nav-link-spacing-vertical" | tokenValue | safe }} |
| {{ "--cirth-row-min-column" | tokenName("role") | safe }} | role | {{ "--cirth-row-min-column" | tokenValue | safe }} |
| {{ "--cirth-flow-chapter" | tokenName("scale") | safe }} | scale | {{ "--cirth-flow-chapter" | tokenValue | safe }} |
| {{ "--cirth-flow-element" | tokenName("scale") | safe }} | scale | {{ "--cirth-flow-element" | tokenValue | safe }} |
| {{ "--cirth-flow-group" | tokenName("scale") | safe }} | scale | {{ "--cirth-flow-group" | tokenValue | safe }} |
| {{ "--cirth-flow-line" | tokenName("scale") | safe }} | scale | {{ "--cirth-flow-line" | tokenValue | safe }} |
| {{ "--cirth-flow-section" | tokenName("scale") | safe }} | scale | {{ "--cirth-flow-section" | tokenValue | safe }} |
| {{ "--cirth-space-0" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-0" | tokenValue | safe }} |
| {{ "--cirth-space-1" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-1" | tokenValue | safe }} |
| {{ "--cirth-space-10" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-10" | tokenValue | safe }} |
| {{ "--cirth-space-12" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-12" | tokenValue | safe }} |
| {{ "--cirth-space-16" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-16" | tokenValue | safe }} |
| {{ "--cirth-space-2" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-2" | tokenValue | safe }} |
| {{ "--cirth-space-20" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-20" | tokenValue | safe }} |
| {{ "--cirth-space-24" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-24" | tokenValue | safe }} |
| {{ "--cirth-space-3" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-3" | tokenValue | safe }} |
| {{ "--cirth-space-4" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-4" | tokenValue | safe }} |
| {{ "--cirth-space-5" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-5" | tokenValue | safe }} |
| {{ "--cirth-space-6" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-6" | tokenValue | safe }} |
| {{ "--cirth-space-8" | tokenName("scale") | safe }} | scale | {{ "--cirth-space-8" | tokenValue | safe }} |

### Borders, radii and outlines

Round or square the corners and change border and focus-ring widths.

| Token | Kind | Default, light · dark |
| --- | --- | --- |
| {{ "--cirth-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-border-radius" | tokenValue | safe }} |
| {{ "--cirth-border-width" | tokenName("role") | safe }} | role | {{ "--cirth-border-width" | tokenValue | safe }} |
| {{ "--cirth-button-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-button-border-radius" | tokenValue | safe }} |
| {{ "--cirth-choice-border-width" | tokenName("role") | safe }} | role | {{ "--cirth-choice-border-width" | tokenValue | safe }} |
| {{ "--cirth-focus-halo-width" | tokenName("role") | safe }} | role | {{ "--cirth-focus-halo-width" | tokenValue | safe }} |
| {{ "--cirth-form-element-border-width" | tokenName("role") | safe }} | role | {{ "--cirth-form-element-border-width" | tokenValue | safe }} |
| {{ "--cirth-outline-offset" | tokenName("role") | safe }} | role | {{ "--cirth-outline-offset" | tokenValue | safe }} |
| {{ "--cirth-outline-width" | tokenName("role") | safe }} | role | {{ "--cirth-outline-width" | tokenValue | safe }} |
| {{ "--cirth-border-width-0" | tokenName("scale") | safe }} | scale | {{ "--cirth-border-width-0" | tokenValue | safe }} |
| {{ "--cirth-border-width-1" | tokenName("scale") | safe }} | scale | {{ "--cirth-border-width-1" | tokenValue | safe }} |
| {{ "--cirth-border-width-2" | tokenName("scale") | safe }} | scale | {{ "--cirth-border-width-2" | tokenValue | safe }} |
| {{ "--cirth-border-width-4" | tokenName("scale") | safe }} | scale | {{ "--cirth-border-width-4" | tokenValue | safe }} |
| {{ "--cirth-radius-2xl" | tokenName("scale") | safe }} | scale | {{ "--cirth-radius-2xl" | tokenValue | safe }} |
| {{ "--cirth-radius-lg" | tokenName("scale") | safe }} | scale | {{ "--cirth-radius-lg" | tokenValue | safe }} |
| {{ "--cirth-radius-md" | tokenName("scale") | safe }} | scale | {{ "--cirth-radius-md" | tokenValue | safe }} |
| {{ "--cirth-radius-none" | tokenName("scale") | safe }} | scale | {{ "--cirth-radius-none" | tokenValue | safe }} |
| {{ "--cirth-radius-pill" | tokenName("scale") | safe }} | scale | {{ "--cirth-radius-pill" | tokenValue | safe }} |
| {{ "--cirth-radius-sm" | tokenName("scale") | safe }} | scale | {{ "--cirth-radius-sm" | tokenValue | safe }} |
| {{ "--cirth-radius-xl" | tokenName("scale") | safe }} | scale | {{ "--cirth-radius-xl" | tokenValue | safe }} |
| {{ "--cirth-radius-xs" | tokenName("scale") | safe }} | scale | {{ "--cirth-radius-xs" | tokenValue | safe }} |
| {{ "--cirth-border-color" | tokenName("slot") | safe }} | slot | {{ "--cirth-border-color" | tokenValue | safe }} |

### Motion, depth and layering

Change shadows, transition timing and stacking order.

| Token | Kind | Default, light · dark |
| --- | --- | --- |
| {{ "--cirth-control-press-offset" | tokenName("role") | safe }} | role | {{ "--cirth-control-press-offset" | tokenValue | safe }} |
| {{ "--cirth-motion-press" | tokenName("role") | safe }} | role | {{ "--cirth-motion-press" | tokenValue | safe }} |
| {{ "--cirth-motion-state" | tokenName("role") | safe }} | role | {{ "--cirth-motion-state" | tokenValue | safe }} |
| {{ "--cirth-motion-small-in" | tokenName("role") | safe }} | role | {{ "--cirth-motion-small-in" | tokenValue | safe }} |
| {{ "--cirth-motion-small-out" | tokenName("role") | safe }} | role | {{ "--cirth-motion-small-out" | tokenValue | safe }} |
| {{ "--cirth-motion-large-in" | tokenName("role") | safe }} | role | {{ "--cirth-motion-large-in" | tokenValue | safe }} |
| {{ "--cirth-motion-large-out" | tokenName("role") | safe }} | role | {{ "--cirth-motion-large-out" | tokenValue | safe }} |
| {{ "--cirth-motion-travel" | tokenName("role") | safe }} | role | {{ "--cirth-motion-travel" | tokenValue | safe }} |
| {{ "--cirth-motion-glide" | tokenName("role") | safe }} | role | {{ "--cirth-motion-glide" | tokenValue | safe }} |
| {{ "--cirth-ease-enter" | tokenName("role") | safe }} | role | {{ "--cirth-ease-enter" | tokenValue | safe }} |
| {{ "--cirth-ease-exit" | tokenName("role") | safe }} | role | {{ "--cirth-ease-exit" | tokenValue | safe }} |
| {{ "--cirth-ease-state" | tokenName("role") | safe }} | role | {{ "--cirth-ease-state" | tokenValue | safe }} |
| {{ "--cirth-ease-spring" | tokenName("role") | safe }} | role | {{ "--cirth-ease-spring" | tokenValue | safe }} |
| {{ "--cirth-transition" | tokenName("role") | safe }} | role | {{ "--cirth-transition" | tokenValue | safe }} |
| {{ "--cirth-duration-fast" | tokenName("scale") | safe }} | scale | {{ "--cirth-duration-fast" | tokenValue | safe }} |
| {{ "--cirth-duration-instant" | tokenName("scale") | safe }} | scale | {{ "--cirth-duration-instant" | tokenValue | safe }} |
| {{ "--cirth-duration-normal" | tokenName("scale") | safe }} | scale | {{ "--cirth-duration-normal" | tokenValue | safe }} |
| {{ "--cirth-duration-slow" | tokenName("scale") | safe }} | scale | {{ "--cirth-duration-slow" | tokenValue | safe }} |
| {{ "--cirth-duration-slower" | tokenName("scale") | safe }} | scale | {{ "--cirth-duration-slower" | tokenValue | safe }} |
| {{ "--cirth-ease-in" | tokenName("scale") | safe }} | scale | {{ "--cirth-ease-in" | tokenValue | safe }} |
| {{ "--cirth-ease-in-out" | tokenName("scale") | safe }} | scale | {{ "--cirth-ease-in-out" | tokenValue | safe }} |
| {{ "--cirth-ease-linear" | tokenName("scale") | safe }} | scale | {{ "--cirth-ease-linear" | tokenValue | safe }} |
| {{ "--cirth-ease-out" | tokenName("scale") | safe }} | scale | {{ "--cirth-ease-out" | tokenValue | safe }} |
| {{ "--cirth-opacity-overlay" | tokenName("scale") | safe }} | scale | {{ "--cirth-opacity-overlay" | tokenValue | safe }} |
| {{ "--cirth-z-index-fixed" | tokenName("scale") | safe }} | scale | {{ "--cirth-z-index-fixed" | tokenValue | safe }} |
| {{ "--cirth-z-index-modal" | tokenName("scale") | safe }} | scale | {{ "--cirth-z-index-modal" | tokenValue | safe }} |
| {{ "--cirth-z-index-modal-backdrop" | tokenName("scale") | safe }} | scale | {{ "--cirth-z-index-modal-backdrop" | tokenValue | safe }} |
| {{ "--cirth-z-index-sticky" | tokenName("scale") | safe }} | scale | {{ "--cirth-z-index-sticky" | tokenValue | safe }} |
| {{ "--cirth-box-shadow" | tokenName("slot") | safe }} | slot | {{ "--cirth-box-shadow" | tokenValue | safe }} |
| {{ "--cirth-elevation-1" | tokenName("scale") | safe }} | scale | {{ "--cirth-elevation-1" | tokenValue | safe }} |
| {{ "--cirth-elevation-2" | tokenName("scale") | safe }} | scale | {{ "--cirth-elevation-2" | tokenValue | safe }} |
| {{ "--cirth-elevation-3" | tokenName("scale") | safe }} | scale | {{ "--cirth-elevation-3" | tokenValue | safe }} |
| {{ "--cirth-elevation-4" | tokenName("scale") | safe }} | scale | {{ "--cirth-elevation-4" | tokenValue | safe }} |
| {{ "--cirth-rim" | tokenName("role") | safe }} | role | {{ "--cirth-rim" | tokenValue | safe }} |
| {{ "--cirth-floating-backdrop-filter" | tokenName("role") | safe }} | role | {{ "--cirth-floating-backdrop-filter" | tokenValue | safe }} |
| {{ "--cirth-floating-background-mix" | tokenName("role") | safe }} | role | {{ "--cirth-floating-background-mix" | tokenValue | safe }} |
| {{ "--cirth-surface-base" | tokenName("slot") | safe }} | slot | {{ "--cirth-surface-base" | tokenValue | safe }} |

### Form controls

Change field padding, edges, placeholders, validation colours and choice marks.

| Token | Kind | Default, light · dark |
| --- | --- | --- |
| {{ "--cirth-checkbox-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-checkbox-border-radius" | tokenValue | safe }} |
| {{ "--cirth-form-element-color" | tokenName("role") | safe }} | role | {{ "--cirth-form-element-color" | tokenValue | safe }} |
| {{ "--cirth-form-element-selected-background-color" | tokenName("role") | safe }} | role | {{ "--cirth-form-element-selected-background-color" | tokenValue | safe }} |
| {{ "--cirth-form-element-spacing-horizontal" | tokenName("role") | safe }} | role | {{ "--cirth-form-element-spacing-horizontal" | tokenValue | safe }} |
| {{ "--cirth-form-element-spacing-vertical" | tokenName("role") | safe }} | role | {{ "--cirth-form-element-spacing-vertical" | tokenValue | safe }} |
| {{ "--cirth-form-label-font-weight" | tokenName("role") | safe }} | role | {{ "--cirth-form-label-font-weight" | tokenValue | safe }} |
| {{ "--cirth-icon-checkbox" | tokenName("role") | safe }} | role | {{ "--cirth-icon-checkbox" | tokenValue | safe }} |
| {{ "--cirth-icon-chevron" | tokenName("role") | safe }} | role | {{ "--cirth-icon-chevron" | tokenValue | safe }} |
| {{ "--cirth-icon-close" | tokenName("role") | safe }} | role | {{ "--cirth-icon-close" | tokenValue | safe }} |
| {{ "--cirth-icon-date" | tokenName("role") | safe }} | role | {{ "--cirth-icon-date" | tokenValue | safe }} |
| {{ "--cirth-icon-external" | tokenName("role") | safe }} | role | {{ "--cirth-icon-external" | tokenValue | safe }} |
| {{ "--cirth-icon-height" | tokenName("role") | safe }} | role | {{ "--cirth-icon-height" | tokenValue | safe }} |
| {{ "--cirth-icon-invalid" | tokenName("role") | safe }} | role | {{ "--cirth-icon-invalid" | tokenValue | safe }} |
| {{ "--cirth-icon-loading" | tokenName("role") | safe }} | role | {{ "--cirth-icon-loading" | tokenValue | safe }} |
| {{ "--cirth-icon-minus" | tokenName("role") | safe }} | role | {{ "--cirth-icon-minus" | tokenValue | safe }} |
| {{ "--cirth-icon-position" | tokenName("role") | safe }} | role | {{ "--cirth-icon-position" | tokenValue | safe }} |
| {{ "--cirth-icon-search" | tokenName("role") | safe }} | role | {{ "--cirth-icon-search" | tokenValue | safe }} |
| {{ "--cirth-icon-time" | tokenName("role") | safe }} | role | {{ "--cirth-icon-time" | tokenValue | safe }} |
| {{ "--cirth-icon-valid" | tokenName("role") | safe }} | role | {{ "--cirth-icon-valid" | tokenValue | safe }} |
| {{ "--cirth-icon-width" | tokenName("role") | safe }} | role | {{ "--cirth-icon-width" | tokenValue | safe }} |
| {{ "--cirth-meter-background-color" | tokenName("role") | safe }} | role | {{ "--cirth-meter-background-color" | tokenValue | safe }} |
| {{ "--cirth-meter-border-color" | tokenName("role") | safe }} | role | {{ "--cirth-meter-border-color" | tokenValue | safe }} |
| {{ "--cirth-range-thumb-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-range-thumb-border-radius" | tokenValue | safe }} |
| {{ "--cirth-range-thumb-width" | tokenName("role") | safe }} | role | {{ "--cirth-range-thumb-width" | tokenValue | safe }} |
| {{ "--cirth-segmented-background-color" | tokenName("role") | safe }} | role | {{ "--cirth-segmented-background-color" | tokenValue | safe }} |
| {{ "--cirth-segmented-border-color" | tokenName("role") | safe }} | role | {{ "--cirth-segmented-border-color" | tokenValue | safe }} |
| {{ "--cirth-segmented-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-segmented-border-radius" | tokenValue | safe }} |
| {{ "--cirth-segmented-divider-color" | tokenName("role") | safe }} | role | {{ "--cirth-segmented-divider-color" | tokenValue | safe }} |
| {{ "--cirth-segmented-selected-background-color" | tokenName("role") | safe }} | role | {{ "--cirth-segmented-selected-background-color" | tokenValue | safe }} |
| {{ "--cirth-segmented-selected-border-color" | tokenName("role") | safe }} | role | {{ "--cirth-segmented-selected-border-color" | tokenValue | safe }} |
| {{ "--cirth-segmented-selected-box-shadow" | tokenName("role") | safe }} | role | {{ "--cirth-segmented-selected-box-shadow" | tokenValue | safe }} |
| {{ "--cirth-segmented-selected-color" | tokenName("role") | safe }} | role | {{ "--cirth-segmented-selected-color" | tokenValue | safe }} |
| {{ "--cirth-segmented-selected-inset" | tokenName("role") | safe }} | role | {{ "--cirth-segmented-selected-inset" | tokenValue | safe }} |
| {{ "--cirth-switch-border-color" | tokenName("role") | safe }} | role | {{ "--cirth-switch-border-color" | tokenValue | safe }} |
| {{ "--cirth-switch-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-switch-border-radius" | tokenValue | safe }} |
| {{ "--cirth-switch-border-width" | tokenName("role") | safe }} | role | {{ "--cirth-switch-border-width" | tokenValue | safe }} |
| {{ "--cirth-switch-thumb-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-switch-thumb-border-radius" | tokenValue | safe }} |
| {{ "--cirth-switch-thumb-box-shadow" | tokenName("role") | safe }} | role | {{ "--cirth-switch-thumb-box-shadow" | tokenValue | safe }} |
| {{ "--cirth-switch-unchecked-color" | tokenName("role") | safe }} | role | {{ "--cirth-switch-unchecked-color" | tokenValue | safe }} |
| {{ "--cirth-disabled-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-disabled-color" | tokenValue | safe }} |
| {{ "--cirth-disabled-surface" | tokenName("derived") | safe }} | derived | {{ "--cirth-disabled-surface" | tokenValue | safe }} |
| {{ "--cirth-form-element-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-form-element-background-color" | tokenValue | safe }} |
| {{ "--cirth-form-element-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-form-element-border-color" | tokenValue | safe }} |
| {{ "--cirth-form-element-box-shadow" | tokenName("derived") | safe }} | derived | {{ "--cirth-form-element-box-shadow" | tokenValue | safe }} |
| {{ "--cirth-form-element-focus-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-form-element-focus-color" | tokenValue | safe }} |
| {{ "--cirth-form-element-invalid-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-form-element-invalid-border-color" | tokenValue | safe }} |
| {{ "--cirth-form-element-invalid-focus-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-form-element-invalid-focus-color" | tokenValue | safe }} |
| {{ "--cirth-form-element-placeholder-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-form-element-placeholder-color" | tokenValue | safe }} |
| {{ "--cirth-form-element-valid-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-form-element-valid-border-color" | tokenValue | safe }} |
| {{ "--cirth-form-element-valid-focus-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-form-element-valid-focus-color" | tokenValue | safe }} |
| {{ "--cirth-meter-even-less-good-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-meter-even-less-good-color" | tokenValue | safe }} |
| {{ "--cirth-meter-optimum-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-meter-optimum-color" | tokenValue | safe }} |
| {{ "--cirth-meter-suboptimum-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-meter-suboptimum-color" | tokenValue | safe }} |
| {{ "--cirth-progress-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-progress-background-color" | tokenValue | safe }} |
| {{ "--cirth-progress-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-progress-border-color" | tokenValue | safe }} |
| {{ "--cirth-progress-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-progress-color" | tokenValue | safe }} |
| {{ "--cirth-range-active-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-range-active-border-color" | tokenValue | safe }} |
| {{ "--cirth-range-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-range-border-color" | tokenValue | safe }} |
| {{ "--cirth-range-thumb-active-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-range-thumb-active-color" | tokenValue | safe }} |
| {{ "--cirth-range-thumb-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-range-thumb-border-color" | tokenValue | safe }} |
| {{ "--cirth-range-thumb-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-range-thumb-color" | tokenValue | safe }} |
| {{ "--cirth-switch-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-switch-background-color" | tokenValue | safe }} |
| {{ "--cirth-switch-checked-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-switch-checked-background-color" | tokenValue | safe }} |
| {{ "--cirth-switch-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-switch-color" | tokenValue | safe }} |

### Components

Tune one component without moving the rest: card, modal, nav, popover, accordion and others.

| Token | Kind | Default, light · dark |
| --- | --- | --- |
| {{ "--cirth-badge-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-badge-border-radius" | tokenValue | safe }} |
| {{ "--cirth-group-box-shadow" | tokenName("role") | safe }} | role | {{ "--cirth-group-box-shadow" | tokenValue | safe }} |
| {{ "--cirth-modal-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-modal-border-radius" | tokenValue | safe }} |
| {{ "--cirth-modal-box-shadow" | tokenName("role") | safe }} | role | {{ "--cirth-modal-box-shadow" | tokenValue | safe }} |
| {{ "--cirth-modal-max-width" | tokenName("role") | safe }} | role | {{ "--cirth-modal-max-width" | tokenValue | safe }} |
| {{ "--cirth-modal-overlay-backdrop-filter" | tokenName("role") | safe }} | role | {{ "--cirth-modal-overlay-backdrop-filter" | tokenValue | safe }} |
| {{ "--cirth-modal-padding" | tokenName("role") | safe }} | role | {{ "--cirth-modal-padding" | tokenValue | safe }} |
| {{ "--cirth-modal-sectioning-background-color" | tokenName("role") | safe }} | role | {{ "--cirth-modal-sectioning-background-color" | tokenValue | safe }} |
| {{ "--cirth-nav-current-background-color" | tokenName("role") | safe }} | role | {{ "--cirth-nav-current-background-color" | tokenValue | safe }} |
| {{ "--cirth-nav-current-bar-width" | tokenName("role") | safe }} | role | {{ "--cirth-nav-current-bar-width" | tokenValue | safe }} |
| {{ "--cirth-nav-current-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-nav-current-border-radius" | tokenValue | safe }} |
| {{ "--cirth-nav-current-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-nav-current-color" | tokenValue | safe }} |
| {{ "--cirth-nav-rail-width" | tokenName("role") | safe }} | role | {{ "--cirth-nav-rail-width" | tokenValue | safe }} |
| {{ "--cirth-popover-border-color" | tokenName("role") | safe }} | role | {{ "--cirth-popover-border-color" | tokenValue | safe }} |
| {{ "--cirth-popover-border-radius" | tokenName("role") | safe }} | role | {{ "--cirth-popover-border-radius" | tokenValue | safe }} |
| {{ "--cirth-popover-box-shadow" | tokenName("role") | safe }} | role | {{ "--cirth-popover-box-shadow" | tokenValue | safe }} |
| {{ "--cirth-popover-color" | tokenName("role") | safe }} | role | {{ "--cirth-popover-color" | tokenValue | safe }} |
| {{ "--cirth-popover-display" | tokenName("role") | safe }} | role | {{ "--cirth-popover-display" | tokenValue | safe }} |
| {{ "--cirth-popover-max-width" | tokenName("role") | safe }} | role | {{ "--cirth-popover-max-width" | tokenValue | safe }} |
| {{ "--cirth-print-border-color" | tokenName("role") | safe }} | role | {{ "--cirth-print-border-color" | tokenValue | safe }} |
| {{ "--cirth-print-color" | tokenName("role") | safe }} | role | {{ "--cirth-print-color" | tokenValue | safe }} |
| {{ "--cirth-print-muted-color" | tokenName("role") | safe }} | role | {{ "--cirth-print-muted-color" | tokenValue | safe }} |
| {{ "--cirth-table-head-white-space" | tokenName("role") | safe }} | role | {{ "--cirth-table-head-white-space" | tokenValue | safe }} |
| {{ "--cirth-table-row-head-min-width" | tokenName("role") | safe }} | role | {{ "--cirth-table-row-head-min-width" | tokenValue | safe }} |
| {{ "--cirth-table-row-height" | tokenName("role") | safe }} | role | {{ "--cirth-table-row-height" | tokenValue | safe }} |
| {{ "--cirth-table-row-stripped-background-color" | tokenName("role") | safe }} | role | {{ "--cirth-table-row-stripped-background-color" | tokenValue | safe }} |
| {{ "--cirth-accordion-active-summary-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-accordion-active-summary-color" | tokenValue | safe }} |
| {{ "--cirth-accordion-close-summary-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-accordion-close-summary-color" | tokenValue | safe }} |
| {{ "--cirth-accordion-open-summary-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-accordion-open-summary-color" | tokenValue | safe }} |
| {{ "--cirth-modal-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-modal-background-color" | tokenValue | safe }} |
| {{ "--cirth-modal-overlay-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-modal-overlay-background-color" | tokenValue | safe }} |
| {{ "--cirth-popover-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-popover-background-color" | tokenValue | safe }} |
| {{ "--cirth-table-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-table-border-color" | tokenValue | safe }} |
| {{ "--cirth-text-decoration" | tokenName("slot") | safe }} | slot | {{ "--cirth-text-decoration" | tokenValue | safe }} |
| {{ "--cirth-underline" | tokenName("slot") | safe }} | slot | {{ "--cirth-underline" | tokenValue | safe }} |

### Everything else

Button surfaces, shadows and borders, and per-level heading colours.

| Token | Kind | Default, light · dark |
| --- | --- | --- |
| {{ "--cirth-button-box-shadow" | tokenName("derived") | safe }} | derived | {{ "--cirth-button-box-shadow" | tokenValue | safe }} |
| {{ "--cirth-button-hover-box-shadow" | tokenName("derived") | safe }} | derived | {{ "--cirth-button-hover-box-shadow" | tokenValue | safe }} |
| {{ "--cirth-button-outline-border-color" | tokenName("role") | safe }} | role | {{ "--cirth-button-outline-border-color" | tokenValue | safe }} |
| {{ "--cirth-button-secondary-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-button-secondary-background-color" | tokenValue | safe }} |
| {{ "--cirth-button-secondary-border-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-button-secondary-border-color" | tokenValue | safe }} |
| {{ "--cirth-button-secondary-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-button-secondary-color" | tokenValue | safe }} |
| {{ "--cirth-button-secondary-hover-background-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-button-secondary-hover-background-color" | tokenValue | safe }} |
| {{ "--cirth-h1-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-h1-color" | tokenValue | safe }} |
| {{ "--cirth-h2-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-h2-color" | tokenValue | safe }} |
| {{ "--cirth-h3-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-h3-color" | tokenValue | safe }} |
| {{ "--cirth-h4-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-h4-color" | tokenValue | safe }} |
| {{ "--cirth-h5-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-h5-color" | tokenValue | safe }} |
| {{ "--cirth-h6-color" | tokenName("derived") | safe }} | derived | {{ "--cirth-h6-color" | tokenValue | safe }} |
