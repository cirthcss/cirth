---
layout: docs.njk
description: Center page content in a readable column with fluid gutters, or use a fluid container for full-width application layouts.
---

# Container

Use `.container` for a centered page or article whose content should stop at
a readable maximum width. Use `.container-fluid` when the content should use
all available width while keeping a gutter at each edge.

Both classes are available in class-enabled builds. The classless build gives
the page landmarks the container layout instead; see
[Landmarks](/layout/landmarks).

{% demo "container" %}

In a page, put the class on the element that holds the content, usually
`<main class="container">`; the example uses a `div` because this page
already has its `main`. The `container` class changes only the layout. It
does not add or replace the meaning supplied by `<main>`.

## How it works

Cirth makes each container a CSS grid with three columns. The middle column,
`content`, holds every direct child. The two outer columns are the side
gutters.

`.container` limits the middle column to `--cirth-container-max-width`,
which is `100%` by default: an application screen uses the width it has,
while paragraphs and list items stop at `75ch` and forms at `40rem`. A list
item that holds a button, a form or a field is a row of an application
list, not text: it keeps the list's width, so its action ends the line. Set the token
to a length, such as `60rem`, to cap the column; the outer columns then
share the extra space, so the content stays centred. `.container-fluid`
never limits the middle column and keeps only the gutters.

The width follows the available space continuously; there are no
breakpoints to learn.

## Choosing a container

| Use | When |
| --- | --- |
| `.container` | Articles, settings pages, forms, and other content that becomes hard to read when lines are very long |
| `.container-fluid` | Dashboards, data-heavy screens, and application shells that need the available width |

Do not add a container only to style a small component. A container sets the
main width of a region, not the appearance of its contents.

## Customizing width and gutters

Change the maximum width on one container when a layout needs a wider or
narrower measure:

```css
.docs-shell {
  --cirth-container-max-width: 76rem;
}
```

Change `--cirth-container-gutter` when the distance from the outer edge needs
to differ from the default `clamp(1rem, 4%, 3rem)`:

```css
.dashboard-shell {
  --cirth-container-gutter: 1.5rem;
}
```

The gutter token is separate from `--cirth-spacing`, so changing the page
gutter does not change component padding or grid gaps.

## Wide children

A direct child with `.breakout` spans the container's full width. Use it for
content such as a wide figure or table, and keep ordinary content in the
reading width:

```html
<main class="container">
  <p>This paragraph stays on the content track.</p>
  <figure class="breakout">...</figure>
</main>
```

The [Breakout utility](/utilities/breakout) explains why the element must be
a direct child, and the full layout.

## Composition contract

Do not put `.container` or `.container-fluid` and `.grid`, `.row` or another
class that defines columns on the same element: one class would replace the
other's layout. Nest the layouts instead:

```html
<main class="container">
  <div class="grid">
    <article>First card</article>
    <article>Second card</article>
  </div>
</main>
```

## Common mistakes

- Do not use `.container-fluid` when the content is mainly long prose. Full
  width can make lines difficult to follow.
- Do not put page gutters on every child. The container already sets the
  distance from the edge.
- Do not expect `.container` classes in the classless build.

## Related pages

- [Breakout](/utilities/breakout)
- [Grid](/layout/grid)
- [Row](/layout/row)
- [Landmarks](/layout/landmarks)
