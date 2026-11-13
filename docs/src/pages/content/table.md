---
layout: docs.njk
description: Mark up accessible data tables, use captions and header scopes, and apply Cirth's striped and form-control variants.
---

# Table

Use a table for data whose meaning depends on rows and columns. Do not use it
to arrange general page content. Cirth styles the native elements directly and
provides optional `.striped` and `.controls` variants in class-enabled builds.

{% demo "table" %}

A table wider than its column scrolls inside a region you can reach with
the keyboard: `.overflow-auto` with `tabindex="0"`, `role="region"` and a
name, here the caption's.

## Anatomy

- `<table>` contains the complete data relationship.
- `<caption>` gives the table a name or concise purpose.
- `<thead>` groups the column headings; `<tbody>` groups the data rows; an
  optional `<tfoot>` groups totals or closing data.
- `<tr>` creates a row.
- `<th>` creates a header cell. `scope="col"` associates it with its column;
  `scope="row"` associates it with its row.
- `<td>` creates an ordinary data cell.

Browsers create the table layout and expose these relationships to assistive
technology. Cirth does not infer missing headings or cell associations.

## Caption

`<caption>` is the native name attached to a table. It remains associated with
the table if the markup moves and gives assistive technology context before it
presents the cells.

Cirth aligns the caption with the start edge, uses the muted meta-text role,
and adds space before the header row. Set `caption-side: bottom` in application
CSS if a design requires it below the data.

## Behavior

Cirth makes tables full width and collapses the gaps between cell borders.
Headers and data cells align to the logical start edge, which follows the
document direction. Cells receive consistent padding and row separators.
Numeric glyphs use tabular figures so values align more predictably.

Column headings and footer cells use the muted meta role at the semibold
weight, and the column headings close on a slightly stronger rule than the
rows, so they read as one band. A row heading (`th` in `tbody`) is the row's
identifier: it is set in the strong ink at the medium weight, so it reads
before the values. Footer cells draw their separator at the top.

The main table tokens are `--cirth-table-border-color` and
`--cirth-table-row-stripped-background-color`.

## States in cells

A cell that holds a state names it in words. A
[badge](/components/badge) draws that word as a passive label, with the
column heading for context; colour repeats what the text says. Do not mark
a state with `ins` or `del`: they record edits to a document, and a
deployment that was rolled back is not deleted text.

## Striped

{% demo "table-striped" %}

`.striped` gives odd body rows an alternate background. It does not replace
row or column headers. The variant is available only in class-enabled builds.

## A wide table, scrollable and operable

Wrap a table that can exceed its container in `.overflow-auto`. The wrapper
also needs keyboard focus and an accessible name:

```html
<div class="overflow-auto"
     tabindex="0"
     role="region"
     aria-label="Deployment history">
  <table>...</table>
</div>
```

The [Overflow auto](/layout/overflow-auto) page owns the complete pattern,
including when to use `aria-label` or `aria-labelledby` and why each attribute
is needed.

### Identifiers and code in a scrolling table

`code` and `samp` may break anywhere, so a long token never widens a
sentence. In a table that lets a column shrink to a single character, and a
narrow table would show an identifier as a column of fragments. In a table
that is the direct child of `.overflow-auto`, a cell holding code is at least
8.5rem wide, about twelve characters of the code face per line: the
identifier breaks at its hyphens and slashes first, and the table scrolls
sooner. A longer token with neither still breaks inside, every twelve
characters or so. A table without the wrapper is unchanged, so it never widens the page
because of this. A short value such as `<code>0</code>` gets the same column
width; restore the previous behavior with
`.overflow-auto > table :is(td, th) { min-inline-size: 0; }`.

## Form controls in cells

Use `table.controls` when cells contain editable fields or buttons directly.
Cirth reduces the cell padding around those controls while keeping their
borders, focus indicators, states, and target size.

{% demo "table-controls" %}

Table headers describe data cells, but they do not automatically provide an
accessible name for a form control. `aria-labelledby` accepts a space-separated
list of element IDs. In the example, assistive technology combines the column
header and row header as “Quantity Apples”. Keep every referenced ID unique.

For a repeated button whose visible text already names the action, use
`aria-describedby` to add row context instead. That attribute adds a
description; it does not replace the button's visible accessible name.

`.controls` is a visual variant, not an interactive data-grid pattern. It does
not add arrow-key navigation, cell selection, editing state, validation, or
data submission. Those behaviors remain the application's responsibility.

## Framed data table

An application's table often comes with a title, a filter and a pager.
`.table-frame` draws them as one object: a quiet edge around the whole on
the raised level a card uses, a recessed band for the column headings, and
bands above and below the table for whatever surrounds it. It is a presentation, not a data grid:
filtering, sorting and paging are links and forms your server answers.

{% demo "table-frame" %}

- **Structure.** The frame holds exactly one `.overflow-auto` with the
  table inside it, and any number of bands before and after it. A band is
  any other child, usually a `div`. Do not use `header` and `footer` for
  bands here: outside `main` or a section they become page landmarks.
- **Toolbar.** A band that holds a `search`, a `form`, a `nav` or an
  `.actions` line beside other content lays them on one line: the title
  first, the controls at their own width at the end, wrapping on a narrow
  screen. The title band is an `hgroup` (heading and one-line context) and
  the `search` with its `form`; inside a band a label sits beside its
  control and a `.group` is only as wide as its select or field.
- **Position.** The pager band pairs a short paragraph with the `nav`:
  "Page 1 of 2", or the range when the server knows the total
  ("1–3 of 6"). State only what the server can count.
- **One name.** The visible heading names the table and its region
  (`aria-labelledby` on both), so there is no caption repeating it. A
  table without a title band keeps its `caption`, and the region points
  at it.
- **Numbers.** `.numeric` on a heading and its cells aligns the column to
  the logical end and keeps a value on one line. Mark the column; Cirth
  does not guess which cells hold numbers.
- **Requests.** The form uses `GET`, so the filter is part of the address:
  the page can be bookmarked, shared and reloaded; the example's caption
  says what it does here, where no server filters the rows. A pager step
  that leads nowhere (Previous on the first page) is left out.
- **Variants.** `.striped`, `.controls` and the code-cell width all work
  inside the frame. Nothing is clipped, so the region's focus ring and the
  rings of controls in the corner cells stay whole.

`.table-frame` and `.numeric` are available only in class-enabled builds.
[Filter, sort and paginate a table](/patterns/data-table) walks through the
whole request cycle.

## In the browser

The browser lays the table out and exposes rows, columns and headers to
assistive technology; Cirth draws them. `scope` and `headers` tie a cell to
its headings, and `caption` (or `aria-labelledby`) names the table. Layout
is automatic unless you set `table-layout: fixed`. See MDN on
[`<table>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/table)
and
[`scope`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/th#scope).

## Common mistakes

- Do not omit `<caption>` when the table's purpose is not already clear to all
  readers.
- Do not use bold `<td>` cells as visual headers. Use `<th>` and an appropriate
  `scope`.
- Do not leave blank header cells merely to obtain spacing.
- Do not make a wide table smaller until its data becomes unreadable. Use a
  keyboard-operable scroll wrapper when the columns need their width.
- Do not assume column headers label inputs placed below them.
- Do not draw sort arrows or a select-all checkbox that do nothing. Sorting
  is a link per heading with `aria-sort` on the sorted column; selection is
  real checkboxes in a form.

## Related pages

- [Overflow auto](/layout/overflow-auto)
- [Badge](/components/badge)
- [Filter, sort and paginate a table](/patterns/data-table)
- [Forms](/forms/)
- [Figure](/content/figure)
- [Print](/utilities/print)
