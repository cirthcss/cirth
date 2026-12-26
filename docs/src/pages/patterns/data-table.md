---
layout: docs.njk
description: Filter, sort, select and paginate a table in a card with GET forms, links and checkboxes the server answers, and keep its headings in view with an application recipe.
---

# Filter, sort and paginate a table

Use this for a list of records the reader narrows down: deployments,
invoices, members. Every state of the list has its own address (URL). The
filter is a `GET` form, each sortable heading is a link, the pager is a set
of links, and the server renders the rows for that address. Bookmarks, the back button, a
shared link and a reload all show the same list.

## The request cycle

```http
GET /deployments?state=live&sort=-duration&page=1 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
```

The server reads the query, fetches one page of matching rows in the
requested order, and renders the card: the count, the filter with the
current values selected, the headings with the current sort marked, the
rows, and the pager.

## The list, rendered for one address

{% demo "pattern-data-table", "still", "GET /deployments?state=live&sort=-duration&page=1" %}

- **Filter.** A `search` holding a `form method="get"` with a visible
  label above its select and button, beside the title in the card's
  header, a [`.toolbar`](/layout/toolbar). The server renders the current
  value `selected`, and keeps the other parameters (here the sort) in
  hidden fields so filtering does not reset them. A filter change returns
  to page 1.
- **Context and count.** The title's subtitle says what the list holds
  under the current filter ("Live deployments, longest first"); the footer
  states the range the server returned ("1–3 of 6") beside the pager, so
  the effect of the filter is visible without counting rows.
- **Sort.** Each sortable heading holds a `.sort` link to the same list
  sorted by that column, its name saying what the link does; the table
  needs no class. The sorted column's `th` carries `aria-sort="ascending"` or
  `"descending"`, which is what Cirth draws: one chevron on the sorted
  column, a pair on the others. Only one column is sorted at a time. A
  heading without a `.sort` link is not sortable and shows nothing.
- **Pager.** A named [`nav.pagination`](/components/pagination) of links, the current page with
  `aria-current="page"`. A step that leads nowhere (Previous on the first
  page) is rendered as an `<a>` without `href` or left out rather than drawn
  as a link that does nothing.
- **Numbers and states.** `.numeric` aligns the duration column; the state
  is a [badge](/components/badge) with its word.

When the filter matches nothing, keep the card, the count and the filter,
and say so in place of the table: see
[Empty, no results, failed to load](/patterns/empty-states).

## Selecting rows for a bulk action

When the list takes actions on several records, give each row a checkbox
in a `td class="selection"` ([Table](/content/table#selected-rows)). Put
the checkboxes and the bulk command in one `form method="post"`, the
command in a [`.toolbar`](/layout/toolbar) above the table's region:

```html
<form method="post" action="/deployments/archive">
  <div class="toolbar">
    <p>Choose the deployments to archive.</p>
    <div class="actions"><button type="submit">Archive selected</button></div>
  </div>
  <div class="overflow-auto" tabindex="0" role="region" aria-labelledby="releases-title">
    <table aria-labelledby="releases-title">...</table>
  </div>
</form>
```

The server archives what it receives and redirects back to the list with
an [outcome](/patterns/outcomes). Cirth tints a row while its checkbox is
checked and nothing more: it does not count the selection, enable the
command, or check every row from a heading checkbox.

With script, the application can add those: a count beside the command in
a polite live region, the command disabled until a row is checked, and a
select-all checkbox in the heading whose `checked` and `indeterminate`
properties it keeps in step with the rows. Keep the form working without
them.

## Sticky column headings

A long page of records can keep its column headings in view while its rows
scroll. This is a recipe that needs application code; it is not part of
Cirth. Which region scrolls, how tall the headings are and how focus moves
under them depend on your page, so copy the CSS and the script below and
adapt them. The markup stays the native table; the recipe adds CSS for the
screen only, so print does not change.

{% demo "pattern-sticky-table" %}

What the recipe sets, and why:

- **The scroll region.** An `.overflow-auto` region, focusable and named,
  with a maximum block size: the region scrolls, so the headings stick to
  its top edge. Everything is inside `@media screen`, so a printout shows
  every row, with the head repeated on each page (Cirth's print rules ask the
  browser for that).
- **The head.** The `thead` sticks as one group, so several heading rows
  and wrapped headings keep their places. Its background is
  `--cirth-surface`, the surface under the table (the card's in a card,
  `Canvas` in forced colours). The recipe sets separate borders with zero
  spacing, because collapsed borders stay where they were drawn when the
  head moves; Cirth's lines between rows look the same either way.
  `isolation` keeps the head's `z-index` inside the table, so the head
  cannot cover other content of the page.
- **Focus.** CSS cannot read the head's height, so the script measures it
  and sets the region's `scroll-padding-block-start`, which keyboard
  scrolling in Chromium and Firefox respects. After focus moves into the
  table, it also scrolls back by any overlap with the head, focus ring
  included, which Safari needs. No field is drawn over the head.
- **Without the script.** The head still sticks, and a focused control can
  stop under it in Safari, or under a head taller than one line elsewhere.
  If the script cannot run in your page, leave the headings native: the
  region then scrolls with them.

Limits, as measured: a control in a cell is compact and its cell's inset
is 1.5px, so a control in the first row, before any scrolling, has the
top of its focus ring, 2 to 3px of it, under the head's rule; the ring
stays whole on its other sides. The
recipe is for a scrolling region; headings that stick to the page under a
fixed application bar need your page's own geometry, and are not covered
here.

## Truncating long cell values

In class-enabled builds, when a table shows long identifiers, URLs or
single-line notes that should stay compact in a dense list, place
[`.truncate`](/utilities/truncate) on an inner element inside the cell and
cap its inline size with an application class:

```css
/* Application CSS, not part of Cirth */
.app-cell-slug {
  display: block;
  max-inline-size: 16rem;
}
```

```html
<td>
  <a class="truncate app-cell-slug" href="/deployments/482">
    deploy-eu-west-checkout-api-2026-12-26-a8f31c9
  </a>
</td>
```

Putting `.truncate` on the inner element rather than the `<td>` keeps
default `table-layout: auto` predictable across browsers and avoids clipping
the link's focus outline inside the cell. Always keep the full value
reachable through the link or an expandable row rather than relying on a
`title` tooltip, which keyboard and touch users cannot reliably reach.

## With JavaScript or htmx

Optional. htmx can request the same address and swap only the card
(`hx-get` on the form and links, `hx-target` the card, `hx-push-url` so
the address still changes). The server returns the same markup. Announce
the new count with a polite live region outside the swapped part, since
no page load reads it out.

## Who does what

| | |
| --- | --- |
| Browser | Builds the query from the form, follows links, keeps history, scrolls the region with the keyboard |
| Cirth | The card and its bands, the numeric alignment, badges, the pager, the scrollable region's focus ring, the sort marks drawn from `aria-sort`, the selected-row tint and the toolbar's layout |
| Your application | Reads the query, validates it, fetches and orders the rows, renders the count, the selected filter, `aria-sort` and the pager; acts on the submitted selection, and with script any count, select-all, enabling of commands or sticky headings |

## Related pages

- [Table](/content/table#a-data-table-in-a-card)
- [Toolbar](/layout/toolbar)
- [Overflow auto](/layout/overflow-auto)
- [Navigation](/components/nav)
