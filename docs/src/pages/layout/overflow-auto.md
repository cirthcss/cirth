---
layout: docs.njk
description: Keep wide content inside the page with a keyboard-reachable, visibly focused horizontal scroll container.
---

# Overflow auto

Use `.overflow-auto` around content that can be wider than its container,
most often a wide table. The wrapper scrolls when needed, so the whole page
does not become wider.

{% demo "overflow-auto" %}

## Anatomy

The wrapper needs four things, each with its own job:

- `.overflow-auto` sets `position: relative` and `overflow: auto`.
- `tabindex="0"` puts the scroll area in the normal keyboard tab order. Once
  focused, a keyboard user can reach content beyond the visible edge.
- `role="region"` makes the wrapper a region that assistive technology
  users can find and jump to.
- `aria-label` gives that region a concise accessible name. Use a distinct
  name when a page contains more than one scroll region.

If a visible heading already names the content, use `aria-labelledby`
instead of repeating the text:

```html
<h2 id="comparison-title">Feature comparison</h2>
<div class="overflow-auto"
     tabindex="0"
     role="region"
     aria-labelledby="comparison-title">
  <table>...</table>
</div>
```

`aria-labelledby` takes one or more element IDs and uses their text as the
accessible name. It creates no visible label of its own.

## Native browser behavior

With `overflow: auto`, the wrapper scrolls only when its content is too large
for it.
The browser provides scrolling by touch, pointer and trackpad, and by
keyboard once the wrapper can receive focus. Scrollbars may remain hidden until scrolling
starts, depending on the operating system.

The ARIA attributes do not create scrolling or keyboard behavior. They only
describe the region to accessibility APIs.

## What Cirth adds

Cirth keeps absolutely positioned elements inside the scroll area and draws
its standard focus outline on `:focus-visible`. The outline appears when
the keyboard focus is on the wrapper itself.

A table that is the wrapper's direct child keeps at least 8.5rem for each
cell that holds code, so identifiers stay readable and the table scrolls
instead. See [Table](/content/table#identifiers-and-code-in-a-scrolling-table).

## A region with a maximum height

A region is a scroll container even before it overflows. Give it a maximum
block size in your own CSS and it scrolls vertically too; the table inside
keeps its headings at the top of its rows, so they scroll away with them.
Headings that stay in view while the rows scroll are an application
pattern, not part of Cirth: the
[sticky headings recipe](/patterns/data-table#sticky-column-headings)
gives its CSS, its script and what each one is for. Cirth's print rules show
the whole content of every region, but a height that you set outside the
`cirth` layer wins over them. Set that height inside `@media screen`, so
that it does not cut rows off in print.

The utility is available only in class-enabled builds.

## When a named region is unnecessary

Do not add `role="region"` to every wrapper on a page: too many regions make
landmark navigation harder. Use a named region when the scrolling area is a
useful stop on its own, especially when it must receive keyboard focus. The
table's `<caption>` can still name the table; the wrapper's name tells the
user which scrolling region has focus.

## Common mistakes

- Do not put `.overflow-auto` on the table itself. Wrap the table, so it
  keeps its table layout and the wrapper scrolls.
- Do not remove `tabindex="0"` from a region that can overflow. Pointer and
  touch access alone do not make hidden content keyboard-operable.
- Do not use the same accessible name for several scroll regions.
- Do not rely on overflow as a substitute for responsive content design. Use
  it where the wide structure itself is necessary.

## Related pages

- [Table](/content/table)
- [Screen-reader only](/utilities/sr-only)
- [Print](/utilities/print)
