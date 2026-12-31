---
layout: docs.njk
description: The editorial layer, one class from an optional stylesheet that gives a whole site or one region of it the reading presentation, how to load it, what it changes and how it combines with a preset.
searchTerms: editorial reading article blog documentation long text page region typography rhythm measure
---

# Editorial layer

Cirth's defaults are set for application screens: 14px text on a 20px line,
a close rhythm and a container as wide as the screen. A page that people
read, such as an article, release notes or the home of a documentation
site, reads better larger and looser. The editorial layer gives it that
presentation with one class, `.editorial`, from an optional stylesheet.

## Loading it

Load the stylesheet after Cirth and after any [preset](/presets):

```html
<link rel="stylesheet" href="dist/cirth.min.css">
<link rel="stylesheet" href="dist/cirth.editorial.min.css">
```

From npm, the stylesheet is `@cirthcss/cirth/editorial`. It changes nothing
until an element has the class.

## The whole site or one region

On `html`, the class sets the whole page:

```html
<html lang="en" class="editorial">
```

On any other element it sets that region and leaves the screen around it
as it is:

```html
<main class="container">
  <header class="toolbar">
    <h1>Deployments</h1>
  </header>
  <article class="editorial">
    <h2>Release notes</h2>
    <p>What changed in this version, and why.</p>
  </article>
</main>
```

The reading width applies to a `.container` that has the class or sits
inside an element that has it, so in the example above the article takes
the larger text and rhythm and keeps the width of the screen around it. In
the [scoped builds](/package#screen-builds), put the class on the `.cirth`
element or on an element inside it, not on one above it.

## What it changes

| | Application screens | Editorial |
| --- | --- | --- |
| Running text | 14px on a 20px line | 16px on a 24px line |
| Headings, `h1` to `h6` | 26, 22, 20, 18, 16 and 14px | 40, 34, 28, 24, 20 and 16px |
| Labels and help text | 13px and 12px | 14px and 13px |
| Space before an `h3` to `h6`, a fieldset or a card | 24px | 32px |
| Space before an `h1` or `h2`, and between sections | 24px | 48px |
| Space between the top-level sections of `main` | 32px | 80px |
| Width of a `.container` (in the classless builds, of the body's `header`, `main` and `footer`) | the screen | at most 960px |
| Table rows | 32px | 44px |
| Scrolling table headers and row-head floor | single-line (`nowrap`), 160px row head | wrapping (`normal`), 120px row head |
| Display size, `--cirth-display-font-size`, which no element takes by default | 40 to 64px | 48 to 68px |

Fields and buttons follow the text, so they are 42px tall instead of 36px;
wherever a coarse pointer exists they are at least 44px, as everywhere. The
layer also enables `text-rendering: optimizeLegibility` for long-form prose.
Colours, corners, shadows, motion and the insets of cards and dialogs do not
change.

## With a preset

The layer combines with any preset. Weights, colours, corners, depth and
motion stay the preset's, and so does its flow: with Metro, whose flow is
20px, the steps above become 40, 60 and 100px. The sizes in the table are
the layer's, so a preset's display size gives way to the layer's range
inside it.

## Customizing it

The layer has its own [base size](/customization#base-size), 1rem. Set it
on `.editorial` and the text, headings and rows of the region move with it;
objects such as the checkbox keep their size up to 16px of text and grow
above it. The space between blocks and inside components follows the two
[spacing knobs](/customization#spacing-and-layout), which stay the page's so
that a preset's rhythm holds; set them on the region to move them there:

```css
.editorial {
  --cirth-base-size: 1.125rem;
  --cirth-spacing: 1.125rem;
  --cirth-component-spacing: 1.125rem;
}
```

The layer sets again every token derived from the base: font sizes, line
height, the spacing scale and flow steps, the reading width, table rows,
and the widths of dialogs and popovers. A value you set on `:root` for one
of these does not reach inside it; the two spacing knobs do. Set it on
both:

```css
:root,
.editorial {
  --cirth-h1-font-size: 2.25rem;
}
```

## Recipe: a region under a screen's title

A region inside an application screen, such as release notes under a list
of deployments, usually starts at `h2`, because the screen's own title is
its `h1`. That title is 26px, and the layer's `h2` is 34px, so the region's
headings would outrank the title of the screen they sit in. Keep the
levels, which follow the outline, and give that region smaller sizes: two
steps down the layer's ladder, under the title.

```html
<main class="container">
  <header class="toolbar">
    <h1>Deployments</h1>
  </header>
  <section class="card">
    <table>…</table>
  </section>
  <article class="editorial release-notes">
    <h2>What changed in 4.19</h2>
    <p>A deployment that stops halfway now resumes from the last healthy step.</p>
    <h3>Upgrade notes</h3>
    <p>The default timeout moved from 10 to 15 minutes.</p>
  </article>
</main>
```

```css
/* Application CSS for this context, not part of the layer. */
.release-notes {
  --cirth-h2-font-size: var(--cirth-font-size-2xl); /* 24px */
  --cirth-h3-font-size: var(--cirth-font-size-xl); /* 20px */
}
```

The sizes read the layer's own scale, so they follow a base you set on
the region. A page that people read on its own, such as an article or the
home of a documentation site, contains its `h1` and keeps the full ladder.

## Related pages

- [Presets](/presets): identities that combine with the layer.
- [Customization](/customization#base-size): the base size every size and
  space derives from.
- [Text and headings](/content/typography): the heading levels and roles.
