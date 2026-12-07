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
- The current item uses the full text colour at a medium weight, without the
  underline that a navbar uses for the current page. A current link does not
  react to the pointer. If the page should not link to itself, write the
  current item as text: `<li><span aria-current="page">Nav</span></li>`.
- A trail that is too long for its width wraps. Each separator stays at the
  end of its line, and the lines are about 40px apart.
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

The navbar wraps when it needs to and aligns its compact controls in a band
40px tall. Its links use neutral text colours, not the accent line of in-page
navigation. The current item is also heavier, so its state does not depend
on colour alone.

A nav inside the header of an `article` or a `section` stays ordinary section
navigation, not the main navigation bar.

## Vertical nav

A nav inside `aside` or inside a `details` disclosure becomes a stacked
navigation list.

{% demo "nav-vertical" %}

The list and its items stack, and the side spacing that a bar uses becomes
zero, so hover backgrounds and the current-page line stay inside a panel
that clips or scrolls. The current-page line moves from the bottom edge to
the start edge, in left-to-right and right-to-left layouts; in forced
colours mode (such as a Windows contrast theme) it is the only line, on the
current page alone, as in a bar. Links and
summaries draw their focus ring inside their own box, so a scrolling panel
cannot cut it off. A plain list in the `aside` or disclosure stays a plain
list; only the nav gets this layout.

The same applies to a collapsible menu:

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

Buttons and form controls inside nav items use the nav's spacing and are at
least 40px tall. A [Group](/components/group) or a search form is as wide as
its content, and a [Dropdown](/components/dropdown) lines up with the links
next to it.

HTML provides the landmark and the links. Cirth provides the layout and the
states. It does not create routes, open or close a menu on small screens, or
stop keyboard users from activating a link with `aria-disabled`.

## Accessibility

- Use `nav` for meaningful navigation groups, not every cluster of links.
- Name multiple navigation landmarks so they can be distinguished.
- Put `aria-current="page"` only on the current destination.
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
| `--cirth-primary-text` | Current-item edge in ordinary navs |

## Common mistakes

- Using `nav` for links that are incidental to the surrounding content.
- Omitting a name when several navigation landmarks are present.
- Adding `aria-current` to more than one page link in the same navigation.
- Translating a breadcrumb's `aria-label` without adding `.breadcrumb`: the
  label names the nav, and the class gives it its look.
- Expecting a stacked layout outside `aside` and `details` without applying
  layout CSS.

## Related

- [Dropdown](/components/dropdown)
- [Group](/components/group)
- [Links](/content/link)
