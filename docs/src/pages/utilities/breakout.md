---
layout: docs.njk
description: Let one direct child span a container's full width while surrounding content stays on the readable content track.
---

# Breakout

Use `.breakout` on a direct child of `.container` when that item needs more
room than the reading width, such as a wide table, a diagram or a video.

{% demo "breakout" %}

## How it works

`.container` is a CSS grid with two named column ranges: `content` (the
middle column) and `full` (all three columns). Direct children are normally
in `content`. Cirth gives a direct `.breakout`
child `grid-column: full`, so it also spans the container's two gutters.

The element reaches the container's own edges, not the edges of the
viewport. So it also works when the container is inside a layout with a
sidebar or another limited region. It also avoids the horizontal overflow
that techniques based on the viewport width can cause when a scrollbar
takes space.

## Direct-child requirement

Only `.container > .breakout` matches. An element nested deeper cannot use
the columns of an ancestor's grid:

```html
<!-- The figure is not a direct child, so it stays on the content track. -->
<main class="container">
  <div>
    <figure class="breakout">...</figure>
  </div>
</main>
```

Move the class to the direct child, or make the element that holds both
widths the container:

```html
<main class="container">
  <figure class="breakout">...</figure>
</main>
```

This limit stops `.breakout` from changing an unrelated grid elsewhere on the
page.

## Availability and limits

`.breakout` is available only in class-enabled builds. It has no effect in
`.container-fluid`, whose content column already uses all the available
width.

Cirth provides one full-width option. If a design needs several widths in
between, define that grid in your application CSS instead of using
`.breakout` as a general column utility.

## Common mistakes

- Do not use `.breakout` outside `.container` and expect a full-width item.
- Do not wrap the breakout in another element unless that wrapper receives
  the class.
- Do not use it to make ordinary text span the page. Keep long text in the
  reading width.
- Do not combine `.breakout` with techniques based on the viewport width or
  on negative margins.

## Related pages

- [Container](/layout/container)
- [Figure](/content/figure)
- [Overflow auto](/layout/overflow-auto)
