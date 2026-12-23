---
layout: docs.njk
description: Associate an image, table, code sample, or other self-contained item with an optional native caption.
---

# Figure

Use `<figure>` for a self-contained item that the surrounding content can
refer to as one unit. Images are common, but a figure may also contain a
table, diagram, quotation, or code sample. Put its caption inside
`<figcaption>`.

{% demo "figure" %}

## Native structure

`<figcaption>` is optional and must be the first or last child of its
`<figure>`. Keeping the caption inside the figure creates an explicit
relationship that remains intact if the figure moves elsewhere in the
document.

A figure is not required for every image. Use a plain `<img>` when the image is
simply part of the sentence or interface and does not need a separate caption
or identity.

When a table is the only content of a figure besides its `<figcaption>`,
the HTML standard recommends leaving out the table's `<caption>` and using
the `<figcaption>` instead
([HTML: the caption element](https://html.spec.whatwg.org/multipage/tables.html#the-caption-element)).
To give the table the same name, point its `aria-labelledby` to the
figcaption's `id`. In other cases, keep `<caption>` as the table's own
name.

## What Cirth adds

Cirth removes the browser's default figure margin and padding. The item can
therefore align with the surrounding content or with the layout that contains
it.

`<figcaption>` uses the muted meta-text role, medium weight, and a small
vertical padding. The relevant values include `--cirth-muted-color`,
`--cirth-meta-font-size`, and the shared spacing tokens.

When a `<figure>` holds a `<table>` and at most its `<figcaption>`, Cirth
makes the figure a horizontal scrolling region (`overflow-x: auto`) in
every build, keeps non-code cells on one line, applies the table-card
layout inside an `<article>` or `.card`, and shows a focus ring when you
add `tabindex="0"` for keyboard scrolling. When you omit `<figcaption>` on
a focusable `<figure tabindex="0">`, give the figure an accessible name
with `aria-labelledby` or `aria-label`. Because `<figcaption>` is inside
the scroll box, it scrolls horizontally with the table; use a heading
outside the figure when the title should remain fixed. Figures with images
or mixed content are unaffected. See
[Table: wide tables](/content/table#a-wide-table-scrollable-and-operable).

Cirth does not generate numbering and does not create alternative text for
the figure's contents.

## Common mistakes

- Do not place the caption outside `<figure>` when it describes that figure.
- Do not treat `<figcaption>` as a replacement for image `alt` text.
- Do not use `<figure>` only to obtain spacing. It represents a self-contained
  item in the document.
- Do not leave a data table without a name: use its `<caption>`, or, when
  the table is alone in a figure, `aria-labelledby` that points to the
  `<figcaption>`.

## Related pages

- [Embedded content](/content/embedded)
- [Table](/content/table)
- [Breakout](/utilities/breakout)
