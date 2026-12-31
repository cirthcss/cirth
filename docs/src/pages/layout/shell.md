---
layout: docs.njk
description: Lay out an application screen with a sidebar, a sticky top bar and a work area, using a short block of application CSS on the body. Cirth spaces what the work area holds.
---

# Application shell

An application screen usually has a sidebar with the navigation, a top bar
with a breadcrumb and a search, and a work area. This page is a recipe:
the CSS below is application CSS, not part of Cirth. Shells differ in
sidebar width, collapsing, a second bar or a sticky footer, so no single
class would fit most applications. Copy the CSS and adapt it.

[Open the example](/layout/shell/example) in its own page, where the CSS
lays out a real `body`. Add `?theme=dark` to the address to see the dark
scheme.

## What Cirth already does

The work area needs no CSS of its own:

- `main` is a block container, so its children are spaced by their
  relation: the page header, a card and a grid after it are 24px apart.
  Cards are a group step from the block or `div` beside them.
- A form in `search` is a row of its controls. In a `.toolbar`, a `search`
  that holds a search field grows beside the toolbar's other groups.
- A container has no maximum width. Paragraphs stop at about 88
  characters and forms at `40rem`, so a wide screen gives the space
  to tables and grids, not to lines of text.

## The markup

```html
<body>
  <header>
    <nav class="breadcrumb" aria-label="Breadcrumb">…</nav>
    <search>
      <form method="get" action="/search">
        <label for="q" class="sr-only">Search the workspace</label>
        <input type="search" id="q" name="q">
      </form>
    </search>
  </header>
  <aside>
    <a class="app-brand" href="/">Atlas</a>
    <nav aria-label="Workspace">
      <ul>
        <li><a href="/deployments" aria-current="page">Deployments</a></li>
        <li><a href="/services">Services</a></li>
      </ul>
    </nav>
  </aside>
  <main>…</main>
</body>
```

The top bar comes first in the markup, then the sidebar, then the work
area: the order a narrow screen shows them in, so keyboard and screen
reader users meet them in the order they are drawn. The sidebar's
navigation is an ordinary `nav` in an `aside`, which Cirth already draws as
a vertical list with the current page marked. When a page has two
searches, name them (`aria-label` on `search`) so they can be told apart.

## The CSS

The whole example, as it is published: the application CSS first, then
the markup.

{% source "recipe-app-shell" %}

## What the recipe sets, and why

- **A grid on the body.** A `15rem` sidebar spans both rows, the top bar
  and the work area share the second column, and the grid removes its
  children's margins, because it owns the space between them. Each area
  is placed explicitly, so the markup keeps its reading order.
- **The sidebar** sits on the page's canvas with no edge, sticks to the
  top of the viewport and scrolls on its own when the navigation is long.
  The current item's bar moves out of the item into the sidebar's 12px
  padding, against the sidebar's edge (a nested current item keeps its bar
  on the rail), and its focus ring keeps the other items' inset. The
  brand's text lines up with the items' text.
- **The top bar** sticks to the top. It is the canvas, nearly opaque and
  blurred over what scrolls beneath it. At 95% the muted text and the
  links on it keep 4.5:1 even over black content; where Cirth makes its
  floating surfaces opaque (the dark scheme, more contrast, the Material
  and Metro presets), the bar is opaque too. In forced colours, and where
  the reader asks for less transparency, it is the canvas.
- **The bar's edge** starts where the work area's content starts, since
  the sidebar has no edge for it to meet.
- **Focus** stops below the bar: `scroll-padding-block-start` on `html`
  keeps a focused field or link out from under it.
- **Under 48rem** the sidebar becomes a row under the top bar, closed by
  an edge like the bar's and running to the screen's end. The row scrolls
  sideways, its end fades to show that there is more (at the left in a
  right-to-left page), and a focused item stops before the fade. Its items
  are 4px apart, each gap belonging to the item after it, and the current
  item's bar moves to its bottom edge. In forced colours nothing fades. The breadcrumb keeps its own line and the search goes below it;
  scrolled, only the search row of the bar stays in view.
- **On paper** the sidebar is left out and the bar no longer sticks.

## Limits

- The recipe has no collapsing sidebar and no menu button: both need a
  script, which Cirth does not ship.
- In the example, the environment's label is visible and the search
  fields' labels are visually hidden (a field with a search icon and a
  placeholder). A visible label sits above its field; in a `.toolbar` the
  title beside the filter sits on the fields' text. In the classless build
  `.sr-only` does not exist and every label shows.
- Standalone filter forms wrapped in `<search><form>` respond to their
  own container width (`@container cirth-search (width < 48rem)`), so a
  filter inside a narrow work area or sidebar wraps even on a wide viewport.
  A `<search>` placed directly inside `.toolbar`, `nav`, `.actions` or
  `.row` (`nav` in classless builds) stays at its intrinsic row width
  instead of becoming a size container.
- In the narrow row, the items' boxes start at the work area's edge, and
  their text is inset by their padding.
- The bar's height at narrow widths is computed from its padding and the
  breadcrumb's line. A breadcrumb that wraps onto two lines leaves part of
  it in view when scrolled.
- `prefers-reduced-transparency` is supported in Chromium only. Elsewhere
  the bar stays translucent, at a mix that keeps its text readable.

## Related

- [Container](/layout/container) and [Landmarks](/layout/landmarks): the
  width of the work area.
- [Toolbar](/layout/toolbar): the page header and the card's filters.
- [Filter, sort and paginate a table](/patterns/data-table): the list in
  the work area.
