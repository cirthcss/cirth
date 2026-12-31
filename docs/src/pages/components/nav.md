---
layout: docs.njk
description: Mark up horizontal, breadcrumb, site-header and sidebar navigation with native nav and list elements.
searchTerms: nav navigation navbar menu breadcrumb sidebar
---

# Navigation

Use `nav` for a major set of links that helps people move through a site or
application. Put the links in a list so their number and relationship remain
clear without the visual layout.

{% demo "nav" %}

The browser exposes `nav` as a navigation landmark, which screen-reader users
can jump to. Use `aria-label` when a page has several navigation landmarks
and headings do not already name their purposes. `aria-current="page"` identifies the link for the current page;
Cirth gives it a visible position marker.

## Breadcrumb

A breadcrumb shows the path from the top of the site to the current page.
Use an `ol`, because the order has meaning, real links for the pages above,
and `aria-current="page"` on the current item. Give the `nav` a name in the
page's language and add `class="breadcrumb"`. The class sets the look, so
the name can be "Breadcrumb", "Percorso di navigazione" or an
`aria-labelledby` that points to visible text.

{% demo "nav-breadcrumb" %}

- The links to the pages above are in the accent text colour, underlined on
  hover.
- Cirth draws a separator between items in a lighter text colour, from
  `--cirth-nav-breadcrumb-divider` (`>` by default, mirrored in a
  right-to-left document). The separator is decoration: the generated
  character has an empty text alternative, so screen readers do not read it,
  and it is not a tab stop.
- The current item uses the full text colour at a medium weight, with no
  underline. A current link does not
  react to the pointer. If the page should not link to itself, write the
  current item as text: `<li><span aria-current="page">Nav</span></li>`.
- A trail that is too long for its width wraps. Each separator stays at the
  end of its line, and the lines are 32px apart (44px wherever a coarse
  pointer exists).
- Inside a page header, the breadcrumb keeps this look; Cirth does not style
  it as the header's navbar.

Without the class, `aria-label="breadcrumb"`, exactly in lowercase English,
gives the same look. It is the only way in the classless builds, which have
no classes, and it works in every build. A nav with any other label and
without the class is an ordinary nav.

## Navbar

Cirth styles a `nav` that is a direct child of the page's banner `header` as
the site's or application's main navigation bar.

```html
<header>
  <nav aria-label="Primary">
    <ul><li><a href="/"><strong>Product</strong></a></li></ul>
    <ul>
      <li><a href="/overview" aria-current="page">Overview</a></li>
      <li><a href="/activity">Activity</a></li>
      <li><a href="/settings">Settings</a></li>
    </ul>
  </nav>
</header>
```

The navbar wraps when it needs to and centres its links (32px tall) and
its controls (36px) on one line; wherever a touch screen is present both
are 44px. Its links use neutral text colours, not the accent line of in-page
navigation. The current item is also heavier, so its state does not depend
on colour alone. In forced colours mode (such as a Windows contrast theme)
every link takes the same colour, so the current item is also underlined
and does not depend on its weight alone.

For a row of links to other pages, use a `nav` with a list: Cirth lays it
out in a row and marks the current page. Cirth has no tabs: tabs that
switch panels within a page need a script and the ARIA tab pattern
([Components Cirth does not ship](/why-cirth#components-cirth-does-not-ship)).

A nav inside the header of an `article` or a `section` stays ordinary section
navigation, not the main navigation bar.

## Vertical nav

A nav inside `aside` or inside a `details` disclosure becomes a stacked
navigation list.

{% demo "nav-vertical" %}

The list and its items stack, and the side spacing that a bar uses becomes
zero, so hover backgrounds and the current item stay inside a panel that
clips or scrolls.

- **The current item** has its label and an `svg` icon placed directly
  in the link in the accent's text colour, at semibold, and a 3px bar on
  its start edge. It has no background of its own. The other items keep
  the regular weight. In forced colours mode (such as a Windows
  contrast theme) the bar and the weight remain, and only the current item
  has a bar.
- **Items are 2px apart**, so the fills of a hovered item and the current
  one never touch. The gap above an item belongs to it: a press there
  opens that item, and the hover never falls between two items.
- **Hover** adds a light wash behind the item, the current one included.
  The label keeps its colour and is never underlined.
- **A nested list** draws a 1px vertical line (a guide rail) at its
  start, under its parent's label; a current item in it lays its bar over
  the rail. In forced colours mode the rail turns grey, so the bar is the
  one full-contrast line.
- Links and summaries draw their focus ring inside their own box, so a
  scrolling panel cannot cut it off. A focused current item draws its ring
  inside the item, 2px clear of the bar.

A plain list in the `aside` or disclosure stays a plain list; only the nav
gets this layout. The [application shell](/layout/shell) moves the bar of
a top-level item out of the item into the sidebar's padding, with a line of
application CSS.

When the entries start with an icon, the rail lies under the parent's
icon rather than its label. Indent nested lists by the icon and the space
after it in application CSS, here a 16px icon followed by 8px:

```css
aside nav li > :is(ol, ul) {
  margin-inline-start: calc(var(--cirth-nav-link-spacing-horizontal) + 1.5rem);
}
```

A nav in a `details` disclosure gets the same stacked layout:

```html
<details>
  <summary>Documentation</summary>
  <nav aria-label="Documentation">
    <ul>
      <li><a href="/docs" aria-current="page">Overview</a></li>
      <li><a href="/docs/get-started">Get started</a></li>
    </ul>
  </nav>
</details>
```

### A stacked nav in another container

For a drawer in a `dialog` or a footer column, set the nav layout in your
application CSS and remove the side spacing that a bar uses:

```css
.drawer nav {
  --cirth-nav-element-spacing-horizontal: 0;

  display: block;
}

.drawer nav :is(ol, ul, li) {
  display: block;
}
```

A `dialog` is left out of the automatic layout because it can hold a
horizontal bar. Do not add `aria-orientation` to a navigation landmark as a
styling hook; it is not a supported property for that role.

## Behavior

By default Cirth lays out `nav`, `ol` and `ul` in a row. Two lists go to
opposite ends, for example a brand group and a group of links. Links get
compact padding, a minimum width and visible hover, focus and current
states.

Buttons and form controls inside nav items use the nav's spacing and keep
a control's height: 36px, 44px wherever a touch screen is present. A [Group](/components/group) or a search form is as wide as
its content.

HTML provides the landmark and the links. Cirth provides the layout and the
states. It does not create routes, open or close a menu on small screens, or
stop keyboard users from activating a link with `aria-disabled`.

## Accessibility

- Use `nav` for meaningful navigation groups, not every cluster of links.
- Name multiple navigation landmarks so they can be distinguished.
- Put `aria-current="page"` only on the current destination. Do not use
  `aria-selected` on a navigation link: it belongs to tabs, options and
  grid cells, a link does not support it, and assistive technology does
  not announce it there. Cirth marks a link as current from `aria-current`
  only.
- If a link is unavailable, prefer removing its `href` or implement complete
  disabled behavior. `aria-disabled="true"` communicates state but does not
  cancel navigation by itself.
- Keep the DOM order logical when visual groups move to opposite ends.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-nav-element-spacing-vertical`, `--cirth-nav-element-spacing-horizontal` | Item rhythm and bar gutter |
| `--cirth-nav-link-spacing-vertical`, `--cirth-nav-link-spacing-horizontal` | Link padding |
| `--cirth-nav-breadcrumb-divider` | Breadcrumb separator content |
| `--cirth-nav-current-color` | Text and indicator colour of the current stacked-nav entry (defaults to `--cirth-primary-text`) |
| `--cirth-nav-current-background-color` | Fill behind the current stacked-nav entry (`transparent` in the default theme; tonal pill in Material) |
| `--cirth-nav-current-border-radius` | Corner radius of the current stacked-nav entry and sidebar link wash |
| `--cirth-nav-current-bar-width` | Thickness of the inline-start indicator bar on the current stacked-nav entry (`0.1875rem` by default; `0px` in Material) |
| `--cirth-nav-rail-width` | Thickness of the vertical guide rail beside nested sidebar lists (`var(--cirth-border-width)`, `0.0625rem` by default; `0px` in Material) |
| `--cirth-primary-text` | The accent text colour, shared with links. In a nav: the default current-entry colour, the bottom edge of the current item in a horizontal nav outside the page header, and the breadcrumb's links |

## Common mistakes

- Using `nav` for links that are incidental to the surrounding content.
- Omitting a name when several navigation landmarks are present.
- Adding `aria-current` to more than one page link in the same navigation.
- Marking the current link with `aria-selected="true"` instead of
  `aria-current`.
- Translating a breadcrumb's `aria-label` without adding `.breadcrumb`: the
  label names the nav, and the class gives it its look.
- Expecting a stacked layout outside `aside` and `details` without applying
  layout CSS.

## Related

- [Pagination](/components/pagination)
- [Group](/components/group)
- [Links](/content/link)
