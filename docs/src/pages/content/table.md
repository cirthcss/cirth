---
layout: docs.njk
description: Mark up accessible data tables, use captions and header scopes, put controls in cells, set the row height, and apply Cirth's striped, sort, selection and numeric options.
---

# Table

Use a table for data whose meaning depends on rows and columns. Do not use it
to arrange general page content. Cirth styles the table elements without
classes, including controls placed in cells. Class-enabled builds add a few
options: `.striped`, a `.sort` control in a heading, a `.selection` cell
and `.numeric` cells. A
[card](/components/card#a-table-as-the-body) holds a data table with a
title, a filter and a pager. Cirth does not make the table a data grid: your
application does the sorting, selection, counts and paging.

{% demo "table" %}

In this example, a table wider than the page column scrolls inside a
region that keyboard users can reach: `.overflow-auto` with `tabindex="0"`,
`role="region"` and a name, here the caption's.

## Anatomy

- `<table>` contains the complete data relationship.
- `<caption>` gives the table a name or concise purpose.
- `<thead>` groups the column headings; `<tbody>` groups the data rows; an
  optional `<tfoot>` groups totals or closing data.
- `<tr>` creates a row.
- `<th>` creates a header cell. `scope="col"` associates it with its column;
  `scope="row"` associates it with its row.
- `<td>` creates an ordinary data cell.

Browsers lay out the table and pass these relationships to assistive
technology. Cirth does not add missing headings or links between cells and
headings.

## Caption

`<caption>` is the table's own name. It stays with the table if the markup
moves, and assistive technology can announce it before the cells.

Cirth aligns the caption with the start edge, uses the muted meta-text role,
and adds space before the header row. Set `caption-side: bottom` in application
CSS if a design requires it below the data.

## Behavior

Cirth makes tables full width and removes the gaps between cell borders.
Headings and data cells align to the start of the line, which follows the
document's direction. Digits all have the same width, so numbers align more
predictably; `.numeric` aligns a column to the end.

The table has no frame, no vertical lines and no background behind the
headings. Rows default to 32px (`--cirth-table-row-height`, 45px wherever
a coarse pointer exists, 44px under the [editorial layer](/editorial)) with
12px side padding (`--cirth-space-3`, or 16px on the outer edges of a table
card). Lines appear only between rows: under the column headings, between
body rows, between two `tbody` groups and above the footer. The last row
that the browser renders has no line, so the space or container after it
ends the table. A row or a group of rows with the `hidden` attribute is not
rendered, so the line moves to the row above it. Hide rows with `hidden`,
not with your own CSS, which Cirth cannot detect.

Column headings and footer cells use the muted meta style at the medium
weight. The line under the final row of `thead` (`thead > tr:last-child`) and
the boundary above the first row of `tfoot` (`tfoot > tr:first-child` and the
final `tbody` row preceding it) are slightly stronger
(`--cirth-container-border-color`) than the lines between body rows, framing
the table's header and footer bands symmetrically. Action buttons and
`[role="button"]` controls inside `<td>` or `<th>` (plus `a.button` and
`.actions` rows in class-enabled builds) compact to the same row-control
height as direct `td > button` controls. A row heading (`th` in `tbody`)
identifies the row: it uses the strong text colour at the medium weight, so
it stands out from the values.

The main table tokens are `--cirth-table-border-color` and
`--cirth-table-row-stripped-background-color`.

An empty table keeps its native semantics. Say that a list is empty in a
paragraph outside the table rather than in a row that is not a record; the
[empty states pattern](/patterns/empty-states) shows where.

## States in cells

Write a state in a cell as a word. A [badge](/components/badge) shows that
word as a label that is not a control, and the column heading gives it
context; colour only repeats what the text says. Do not mark a state with
`ins` or `del`: they record edits to a document, and a deployment that was
rolled back is not deleted text.

## Striped

{% demo "table-striped" %}

`.striped` gives odd body rows an alternate background. It does not replace
row or column headers. The variant is available only in class-enabled builds.

## In a card

When a card's body is one table, alone, inside a `<figure>` holding only
that table (and at most its `<figcaption>`), or inside an `.overflow-auto`
region, between an optional `header` and `footer`, the card removes its own
padding. The rows reach from one inner edge of the card to the other, and
the cells' padding insets the text. The header, the footer, a `<figcaption>`
and a `<caption>` start their text where the cells do. A card holding a
table among other content keeps its padding.
[Card](/components/card#a-table-as-the-body) shows the anatomy, and
[a data table in a card](#a-data-table-in-a-card) below the whole
composition.

## Row height

A row of one line is `--cirth-table-row-height` tall, its rule included:
32px by default, a dense application row. The column heads are a band 4px
shorter. Set the token to give every table more room, or one table:

```css
.report {
  --cirth-table-row-height: 2.5rem;
}
```

Wherever a touch screen is present, a row is at least 45px, so a 44px
target fits it. A row of controls keeps the same height (see
[form controls in cells](#form-controls-in-cells)), and a row of wrapped
text grows with it.

## Numeric columns

Add `.numeric` to a column's heading and to its cells to align the column
to the end of the line and keep each value on one line, so the digits line
up under their heading. Mark the column yourself: Cirth does not guess which
cells hold numbers. The [data table in a card](#a-data-table-in-a-card) below uses it
for a duration.

`.sort`, `.selection` and `.numeric` combine on one table, in a card or
not. They are available only in class-enabled builds.

## Sortable headings

{% demo "table-sortable", "still", "GET /deployments?sort=-duration" %}

Your application does the sorting: it reads the requested order, returns
the rows in that order and marks the sorted column. Cirth draws the result.
Put a `.sort` link or button directly in each sortable column heading. The
table needs no class:

```html
<table>
  <thead>
    <tr>
      <th scope="col">
        <a class="sort" href="?sort=service" aria-label="Service, sort A to Z">Service</a>
      </th>
      <th scope="col" aria-sort="descending">
        <a class="sort" href="?sort=duration" aria-label="Duration, sort shortest first">Duration</a>
      </th>
    </tr>
  </thead>
  ...
</table>
```

- **State is `aria-sort`.** Set it on the sorted column's `th` only:
  `ascending` draws one chevron up, `descending` one chevron down, `other`
  a bar for an order that is neither (explain it in the control's name).
  A sortable heading without `aria-sort`, or with `none`, draws both
  chevrons. A heading with no `.sort` control draws nothing, and any other
  button in a heading stays an ordinary button.
- **The control fills the heading.** It is as tall as the head band (44px
  wherever a touch screen is present), and its label starts where a cell's text starts, in the
  heading's font and colour. The marks are in the heading's end padding.
  They are borders in the current text colour, so they print and stay
  visible in forced colours, and they add no text for assistive technology.
- **Name the next action.** The control's accessible name says what
  activating it does ("Duration, sort shortest first"); the column heading
  and `aria-sort` say what the order is now.
- **A link or a button.** The control is a link to the sorted list, or a
  submit button in a `GET` form:
  `button class="sort" type="submit" name="sort" value="…"`.

Cirth sorts nothing, moves no focus and changes no attribute. How the
order travels in the address, alongside a filter and a page, and what the
server renders for it, is in
[Filter, sort and paginate a table](/patterns/data-table#the-list-rendered-for-one-address).

## Selected rows

{% demo "table-selectable" %}

Put the row's checkbox, inside its `label`, in a `td class="selection"`
that is the first cell of the row. The table needs no class. When the
checkbox is checked, the row gets a tint of the accent colour. The checkbox
itself shows the selection without colour, also in forced colours and in
print. Only that checkbox selects its row: a checkbox in another cell, the
heading's select-all checkbox or the rows of a nested table do not.

- **Target.** The label is as tall as the row (44px wherever a touch
  screen is present) and reaches 30px past the container's edge, so 24px
  stand between the checkbox and the record's name. It names the record
  (here with `.sr-only` text). The row is not a click target.
- **States.** A disabled checked row stays tinted. An indeterminate row
  checkbox is not selected unless it is also checked.
- **Fields.** A field in a selected row uses the row's tint, so the row
  looks like one surface.

Your application acts on the selection: the form that submits it, a bulk
command in a [`.toolbar`](/layout/toolbar), a count and a select-all
checkbox. Cirth draws the `checked` and `indeterminate` states of that
checkbox but cannot compute them. The example leaves select-all out rather than show one
that does nothing.
[Selecting rows for a bulk action](/patterns/data-table#selecting-rows-for-a-bulk-action)
shows the whole form.

## Column headings that stay in view

Cirth keeps the native table. Headings that stay in view while a long table
scrolls depend on your page: which region scrolls, how tall the headings
are, what sits above them and how focus moves under them. The
[sticky headings recipe](/patterns/data-table#sticky-column-headings) is
application CSS and a short script that you copy into your project. It
explains its scroll region, focus handling and print behaviour. Without it,
the table is the ordinary one, and its headings scroll with the region.

## A wide table, scrollable and operable

In every build, including the classless builds, a `<figure>` that holds a
`<table>` and at most its `<figcaption>` becomes that table's horizontal
scrolling region (`overflow-x: auto`), keeps column headers and row
identifiers on one line by default (`--cirth-table-head-white-space: nowrap`,
wrapping to `normal` in `.editorial` and print), lets body data cells wrap
naturally so descriptive text does not clip, and draws Cirth's focus ring on
`:focus-visible`. Add `tabindex="0"` to the
`<figure>` so keyboard users can focus and scroll it:

```html
<figure tabindex="0">
  <figcaption id="history-cap">Deployment history</figcaption>
  <table aria-labelledby="history-cap">...</table>
</figure>
```

A `<figure>` containing any other element beside the table (such as an
image or paragraph) stays an ordinary non-scrolling figure. When you omit
`<figcaption>`, give the focusable `<figure tabindex="0">` an accessible
name with `aria-labelledby` (pointing to the table's `<caption>` or a card
heading) or `aria-label`. Because `<figcaption>` sits inside the scrolling
figure, it scrolls horizontally with the table; place the title in a card
`<header>` or outside the figure if it must stay pinned. In print, a
scrolling table figure opens to `overflow: visible`, breaks across pages
like any table and lets cells wrap to fit paper.

In class-enabled builds, you can also wrap a table in `.overflow-auto` with
`tabindex="0"`, `role="region"` and an accessible name:

```html
<div class="overflow-auto"
     tabindex="0"
     role="region"
     aria-label="Deployment history">
  <table>...</table>
</div>
```

The [Overflow auto](/layout/overflow-auto) page has the complete pattern,
including when to use `aria-label` or `aria-labelledby` and why each
attribute is needed.

### Identifiers and code in a scrolling table

`code` and `samp` can break anywhere, so a long token never widens a
sentence. In a table, that lets a column shrink to a single character, and a
narrow table would show an identifier as a column of fragments. So in a
table that is the direct child of `.overflow-auto` or of a scrolling
`<figure>`, a cell that holds code is at least 8.5rem wide (136px at 14px
to 16px text), about twelve characters of the code font per line.
The identifier breaks at its hyphens and slashes first, and the table
starts to scroll sooner. A longer token without them still breaks inside,
about every twelve characters. A row heading there is at least
`--cirth-table-row-head-min-width` wide (10rem / 160px in core, 7.5rem /
120px in the [editorial layer](/editorial)); a row heading that holds code
keeps the larger of that minimum and 8.5rem (136px).
A table without a scrolling wrapper does not change, so this rule never
widens the page. A short value such as `<code>0</code>` gets the same
column width; to remove the minimum width, override `min-inline-size: 0` on
those cells in your application CSS.

## Form controls in cells

Put an editable field or a button directly in a cell, as a child of the
cell. When the cell holds controls and nothing else that the browser
renders, Cirth gives it a small inset, and its one-line controls are
compact: 4px shorter than the row, 28px in a 32px row, at the same text
size. A row of fields or buttons is as tall as a row of text, and does not
look like boxes inside boxes. Wherever a touch screen is present the
controls keep their 44px targets in a 45px row. The controls keep their
borders, focus indicators, states and text. A cell that also holds
code, a note or any other element beside its control keeps its padding,
and so does a cell that holds only checkboxes, radios or hidden inputs. A
visually hidden label does not count as other content. A select keeps the
width of its value: in a narrow column the table grows, as it does for a
long word, so put a wide table in a scrolling region. CSS cannot detect
text written directly in the cell, outside any element: put it in an
element, or in a cell of its own. This applies to every table in every
build.

{% demo "table-controls" %}

Table headers describe data cells, but they do not automatically provide an
accessible name for a form control. `aria-labelledby` accepts a space-separated
list of element IDs. In the example, assistive technology combines the column
header and row header as “Quantity Apples”. Keep every referenced ID unique.

For a repeated button whose visible text already names the action, use
`aria-describedby` to add row context instead. That attribute adds a
description; it does not replace the button's visible accessible name.

Cirth only styles the table; it does not make it an interactive data grid.
It adds no arrow-key navigation, cell selection, editing state, validation
or data submission. Your application provides those behaviours.

## A data table in a card

An application's table often comes with a title, a filter and a pager.
Put them in one [card](/components/card#a-table-as-the-body): the title and
the filter in its `header`, the table in an `.overflow-auto` region as its
body, the position and the pager in its `footer`. Cirth only styles this
composition; it is not a data grid. Filtering, sorting and paging are links
and forms that your server answers.

{% demo "table-data-card" %}

- **Structure.** The card holds its `header`, exactly one body (the table,
  or the `.overflow-auto` region holding it) and its `footer`. Put the
  card on a `section`, or another element that fits its content: bands
  that are `header` and `footer` inside a section are not page landmarks.
- **Bands.** A band that pairs two groups, the title with the filter or
  the position with the pager, is a [`.toolbar`](/layout/toolbar): the
  first group at the start, the second at the end, wrapping on a narrow
  screen. The bands start their text where the cells do, and a nav in a
  band wraps rather than running past the card.
- **One name.** The visible heading names the table and its region
  (`aria-labelledby` on both), so there is no caption repeating it. A
  table without a title keeps its `caption`, and the region points at it.
- **Variants.** `.striped`, controls in cells, `.sort`,
  `.selection`, [`.numeric`](#numeric-columns) and the code-cell width all
  work in the card. Nothing is clipped, so the region's focus ring and the
  rings of controls in the corner cells stay whole.

Your server decides what the filter sends, what the footer says about the
position and which pager steps to leave out. The
[data table pattern](/patterns/data-table) explains each of them.

The card keeps its own surface, border and shadow. A recessed band behind
the headings, or a card without a shadow, is a choice of your application:
a few declarations of your own CSS on your own class:

```css
/* Application CSS, not part of Cirth. */
.records-card { box-shadow: none; }
.records-card thead :is(th, td) {
  --cirth-surface: var(--cirth-surface-recessed);
  background-color: var(--cirth-surface-recessed);
}
```


## In the browser

The browser lays the table out and passes rows, columns and headings to
assistive technology; Cirth styles them. `scope` and `headers` tie a cell to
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
- Do not hide a row with your own `display: none`: use `hidden`, so the
  table's last rule moves with it.
- Do not mark a column as sorted, or show a select-all checkbox, unless the
  application really sorted the rows or computes the selection. Sorting is a
  `.sort` link or button per heading with `aria-sort` on the sorted column;
  selection is real checkboxes in a form.
- Do not make a whole row clickable to select it or open it. The checkbox
  selects; a link in the row heading opens.

## Related pages

- [Overflow auto](/layout/overflow-auto)
- [Toolbar](/layout/toolbar)
- [Card](/components/card#a-table-as-the-body)
- [Badge](/components/badge)
- [Filter, sort and paginate a table](/patterns/data-table)
- [Forms](/forms/)
- [Figure](/content/figure)
- [Print](/utilities/print)
