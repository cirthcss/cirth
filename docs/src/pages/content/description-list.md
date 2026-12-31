---
layout: docs.njk
description: Associate terms, names, or keys with one or more descriptions using the native description-list elements.
---


# Description list

Use `<dl>` for terms and their descriptions, such as order details,
product specifications, a detail panel or a glossary. Cirth styles it
without a class or a wrapper.

{% demo "description-list" %}

## Native structure

`<dl>` contains a series of terms and descriptions. `<dt>` is the term, name,
or key. One or more following `<dd>` elements provide its description or
value. HTML also allows several terms to share one description.

The relationship comes from the element order, so keep every description next
to the term or terms it belongs to. A description list is appropriate for
key-value information and glossaries. It is not a substitute for every list
whose items happen to contain two pieces of text.

## Behavior

Cirth keeps the HTML meaning of a description list and changes only its
appearance:

* `<dt>` uses the label weight (`--cirth-font-weight-medium`), so the term
  stands apart from its description.
* `<dd>` loses the browser's default 40px indent.
* Consecutive pairs are one line apart (`--cirth-flow-line`). The space is set
  on a `<dt>` that follows a `<dd>`, so it falls between pairs and never
  inside one. Several `<dd>` elements under one `<dt>`, or several `<dt>`
  elements that share one `<dd>`, stay together.
* The space around the list follows the same rules as other elements in the
  flow of the page.

## Laying pairs out in columns

HTML allows a `<div>` around each group of terms and descriptions. The
`div` gives the group a box that a layout can place. Add
[`.row`](/layout/row) to the list, and the pairs share a line and wrap when
it is full. Use [`.grid`](/layout/grid) instead when many pairs should line
up in columns.

{% demo "description-list-row" %}

Cirth puts **no** margin on that `div` itself, on purpose. A top or bottom
margin on the `div` would move every pair after the first out of line with
the first inside `.row`, `.grid` or a custom CSS grid. Outside `.row` and
`.grid`, Cirth separates consecutive `dl > div` groups by adding
`--cirth-flow-line` as `margin-block-end` on each group's last `<dd>` (except
the final group), so stacked WHATWG `<dl><div>` lists read like bare
`dd + dt`. If you give `<dl>` your own grid class, reset
`dd:last-child { margin-block-end: 0; }` so grid cells stay flush.

For the same reason, Cirth gives `<dl>` no grid of its own. A metrics panel
is a composition (`.grid` or [`.row`](/layout/row) with a `<dl>`), not a
component. The dividing lines and the number of columns are design choices
of that page, which your application CSS sets.

## Common mistakes

- Do not put a heading in `<dt>` merely to make it bold. The element must name
  the description that follows.
- Do not separate a term from its descriptions with unrelated content.
- Do not use a two-column table when the information is a simple list of
  names and values. Use a table only when row and column relationships both
  matter.
- Do not add margins to each pair's `div` when you use `.row` or `.grid`:
  the layout's gap already sets the space between pairs.

## Related pages

- [Text and headings](/content/typography)
- [Grid](/layout/grid)
- [Row](/layout/row)
- [Table](/content/table)
