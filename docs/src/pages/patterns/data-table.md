---
layout: docs.njk
description: Filter, sort and paginate a table with GET forms and links the server answers, framed with .table-frame.
---

# Filter, sort and paginate a table

Use this for a list of records the reader narrows down: deployments,
invoices, members. Every state of the list is an address. The filter is a
`GET` form, each sortable heading is a link, the pager is links, and the
server renders the rows for that address. Bookmarks, the back button, a
shared link and a reload all show the same list.

## The request cycle

```http
GET /deployments?state=live&sort=-duration&page=1 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
```

The server reads the query, fetches one page of matching rows in the
requested order, and renders the frame: the count, the filter with the
current values selected, the headings with the current sort marked, the
rows, and the pager.

## The list, rendered for one address

{% demo "pattern-data-table", "still", "GET /deployments?state=live&sort=-duration&page=1" %}

- **Filter.** A `search` holding a `form method="get"` with a visible
  label, beside the title in the same band. The server renders the
  current value `selected`, and keeps the other parameters (here the sort)
  in hidden fields so filtering does not reset them. A filter change
  returns to page 1.
- **Context and count.** The title's subtitle says what the list holds
  under the current filter ("Live deployments, longest first"); the pager
  band states the range the server returned ("1–3 of 6"), so the effect of
  the filter is visible without counting rows.
- **Sort.** Each sortable heading holds a link to the same list sorted by
  that column. The sorted column's `th` carries `aria-sort="ascending"` or
  `"descending"`; the arrow beside it is decoration (`aria-hidden`). Only
  one column is sorted at a time. Cirth draws no arrow of its own and no
  heading looks sortable unless it holds a link.
- **Pager.** A named `nav` of links, the current page with
  `aria-current="page"`. A step that leads nowhere (Previous on the first
  page) is left out rather than drawn as a link that does nothing.
- **Numbers and states.** `.numeric` aligns the duration column; the state
  is a [badge](/components/badge) with its word.

When the filter matches nothing, keep the frame, the count and the filter,
and say so in place of the table: see
[Empty, no results, failed to load](/patterns/empty-states).

## With JavaScript or htmx

Optional. htmx can request the same address and swap only the frame
(`hx-get` on the form and links, `hx-target` the frame, `hx-push-url` so
the address still changes). The server returns the same markup. Announce
the new count with a polite live region outside the swapped part, since
no page load reads it out.

## Who does what

| | |
| --- | --- |
| Browser | Builds the query from the form, follows links, keeps history, scrolls the region with the keyboard |
| Cirth | The frame, the header band, the numeric alignment, badges, the pager, the scrollable region's focus ring |
| Your application | Reads the query, validates it, fetches and orders the rows, renders the count, the selected filter, `aria-sort` and the pager |

## Related pages

- [Table](/content/table#framed-data-table)
- [Overflow auto](/layout/overflow-auto)
- [Nav](/components/nav)
