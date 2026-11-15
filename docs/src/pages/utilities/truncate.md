---
layout: docs.njk
description: Shorten one overflowing line with an ellipsis while keeping the full text in the document.
---

# Truncate

Use `.truncate` when one line of non-essential text must fit a fixed or
limited width, such as a file name in a compact list. The utility cuts off
the visible end of the line and draws an ellipsis (…).

{% demo "truncate" %}

The `max-width` stands in for whatever constrains the element in your
layout: a sidebar, a grid track or a table cell.

## How it works

Cirth applies three declarations:

```css
.truncate {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
```

An ellipsis appears only when the element is narrower than its text. So
something must limit its width: a parent's width, a grid column or a flex
item. In your own flex and grid layouts, a parent item may also need
`min-width: 0` so it can shrink.

The full text stays in the document. CSS draws the ellipsis; it is not added
to the text.

The utility is available only in class-enabled builds.

## Accessibility and alternatives

Do not cut off the only visible copy of information that people need to
identify an item or make a decision. Some users cannot reveal cut-off text
with a pointer, and a `title` tooltip is not a reliable alternative, because
it is hard or impossible to use with a keyboard or a touch screen.

When the full value matters, show it in a nearby detail view, add a control
that expands it, or let the line wrap. Keep any accessible name accurate,
and do not repeat the text in a way that makes assistive technology
announce it twice.

## Common mistakes

- Do not expect an ellipsis without a constrained width.
- Do not apply the utility to text of several lines. It keeps the text on
  one line on purpose.
- Do not truncate errors, instructions, totals, or other critical content.
- Do not use `title` as the only way to recover the full text.

## Related pages

- [Grid](/layout/grid)
- [Row](/layout/row)
- [Screen-reader only](/utilities/sr-only)
