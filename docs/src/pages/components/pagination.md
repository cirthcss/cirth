---
layout: docs.njk
description: Style page links for tables and lists with nav.pagination, native aria-current state and keyboard-friendly targets.
searchTerms: pagination pager pages page numbers
---

# Pagination

Use `nav.pagination` around a list of page controls when a table or list
spans multiple pages. Prefer real links (`?page=2`) so browser navigation,
bookmarks and history work without JavaScript; client-paged tables can also
use `<button type="button">` triggers or `<span aria-current="page">` for
the active page with identical square geometry. The class is available in
class-enabled builds only.

{% demo "pagination" %}

## Anatomy and states

- **Named landmark:** give `<nav class="pagination">` an `aria-label` (for
  example `"Deployments pages"`) so screen-reader users can tell it apart
  from site navigation.
- **Current page:** mark the active link, `<button>` or `<span>` with
  `aria-current="page"`. Cirth applies an accent tint, semibold strong ink
  and a 1px border in the accent text role (at least 3:1 against a card in
  light and dark schemes, and `CanvasText` in forced colours).
- **Previous and next names:** put the accessible name in the content with
  `.sr-only` and hide the decorative chevron with `aria-hidden="true"`:
  `<span aria-hidden="true">‹</span><span class="sr-only">Previous page</span>`.
  Do not put `aria-label` on an `<a>` without `href`, because a link without
  `href` has a generic role and must not carry an `aria-label`.
- **Unavailable step:** render an unavailable Previous or Next step as a
  disabled `<button type="button" disabled>`, an `<a>` without `href`, or
  omit it altogether. Cirth draws an `<a>` without `href` and a `disabled`
  or `aria-disabled="true"` button in the disabled colour (`GrayText` in
  forced colours), strips button fill and disables pointer events on
  natively disabled controls. Note that an `<a>` without `href` holding
  `.sr-only` text exposes static text rather than a disabled control;
  omitting the unavailable step or using a disabled button is clearer when
  you need a fixed slot. Test pagination announcements with real screen
  readers.
- **Ellipsis:** use a `<span>…</span>` inside an `<li>` for skipped page
  ranges. Cirth sizes it to match a page square in the muted ink.

## Behavior and page window

Each page item is at least 32px square (44px wherever any coarse pointer
exists), spaced 4px apart with tabular digits. Each 4px gap belongs to the
hit area of the link after it, so hover never flickers across the row and
clicking between two links activates the next page. Focused links rise
above neighbouring squares (`z-index: 1`) so focus rings are never clipped.

`nav.pagination` keeps its horizontal square anatomy everywhere, including
inside `<aside>`, `<details>`, cards and banner `<header>` elements.

Your application chooses which page numbers to show in the window. On a
390px screen with 44px touch targets, at most six items fit on one row;
keep the page window compact on narrow screens to avoid multi-row wrapping.
When a long list wraps onto a second row, the first item on the wrapped row
retains a 4px leading indent from `li + li`.

## Table footer composition

Combine a record range summary with `nav.pagination` inside a card footer
using [`.toolbar`](/layout/toolbar):

{% demo "pagination-table-footer" %}

## Who does what

| | |
| --- | --- |
| Browser | Navigates between `?page=` URLs, updates history and exposes `aria-current="page"` to assistive technology |
| Cirth | Page square geometry, 44px touch floor, continuous gap hit area, current-page border and forced-colours contrast |
| Your application | Fetches the requested page, chooses the page window, sets `aria-current="page"` and renders unavailable steps |

## Common mistakes

- Using `aria-label` on an `<a>` without `href` instead of visually hidden
  text inside the element.
- Rendering an unavailable Previous or Next button as `<a href="#">`, which
  stays focusable and jumps to the top of the page.
- Showing a long unwindowed list of 15+ page numbers that wraps awkwardly
  on phones.

## Related pages

- [Navigation](/components/nav)
- [Toolbar](/layout/toolbar)
- [Filter, sort and paginate a table](/patterns/data-table)
