---
layout: docs.njk
description: How every Cirth build treats print, what it changes on paper, and how to customize the print color roles.
---

# Print

Every Cirth build includes its print rules, at the end of the stylesheet,
under `@media print`. The one `<link>` that styles the screen also prepares
the page for paper, and the print rules change nothing on screen:

```html
<link rel="stylesheet" href="/cirth.min.css">
```

No print-only HTML is required.

Up to v0.16, the print rules were a separate stylesheet. Those files were
removed in v0.17.0; if a page still loads one,
[Upgrading](/upgrading#print-is-part-of-every-build-the-print-stylesheets-are-removed)
says what to delete.

## Why print needs its own rules

Browsers can leave out the page's backgrounds and still print its text
colours. A page shown in the dark scheme could then print pale text on white
paper. Behaviors that exist only on screen, such as horizontal scrolling,
also mean nothing on paper.

Cirth's print rules solve these general problems. They do not decide which
parts of your application are navigation, advertising or other content for
the screen only.

## What Cirth changes for print

Under `@media print`, Cirth:

- prints the page without a background, with dark text and the browser's
  light colour scheme;
- removes surface fills and box shadows from cards, code blocks, menus,
  fields, and overlays;
- prints links as underlined dark text and adds the address of absolute web
  links, except in navigation and in links styled as buttons;
- turns filled buttons into outlined labels so their text remains visible
  when backgrounds are omitted;
- asks the browser to preserve color on `<mark>`, `<meter>`, `<progress>`,
  checkboxes, and radios because their fill can carry meaning;
- repeats `<thead>` on multi-page tables, places `<tfoot>` at the end, and
  avoids splitting a row;
- lets preformatted blocks wrap, and shows the whole content of
  `.overflow-auto` instead of cutting it at the scroll area;
- prints an open `<dialog>` in the flow of the document instead of fixing it
  over the first printed page;
- avoids leaving a heading alone at the bottom of a page and tries to keep
  figures, images, and several lines of prose together.

These are CSS requests to the browser's print engine. Exact pagination still
depends on the browser, paper size, margins, font metrics, and the user's print
settings.

## Printed link destinations

Cirth appends an absolute `http` or `https` destination because paper cannot
activate a link. Relative and fragment links are not printed after their
labels. Navigation links and links styled as buttons are also excluded.

Remove the generated destination when a document does not need it:

```css
@media print {
  a[href^="http"]::after {
    content: none;
  }
}
```

## Customization

Three tokens define the print palette:

| Variable | Default role |
| --- | --- |
| `--cirth-print-color` | Body text, headings, links, and control labels |
| `--cirth-print-muted-color` | Captions, attributions, placeholders, and printed URLs |
| `--cirth-print-border-color` | Table rules, field and card borders, and `<hr>` |

Override them in a stylesheet loaded after Cirth:

```css
:root {
  --cirth-print-color: #1a1a1a;
  --cirth-print-border-color: #767676;
}
```

Your CSS outside a cascade layer overrides Cirth's `cirth` layer. Put print
changes for your project inside `@media print`, so they do not affect the
screen.

## Application responsibilities

Cirth does not add an `@page` rule, on purpose: page size, orientation and
margins depend on the document being printed.

Cirth also does not hide any of your application's content: only your
application knows which regions are navigation and other screen-only parts.
Mark them with a class.

## Leaving things off the paper

`.no-print` hides an element when the page is printed. `.print-only` does
the opposite: the element appears only on paper.

```html
<header class="no-print"><!-- application navigation --></header>
<main>
  <p class="print-only">Printed from example.com/orders/1042</p>
  <!-- the record or the table to print -->
</main>
```

Both classes are in the class-enabled builds, beside the other print rules.
They nest as you would expect: a `.print-only` element inside a `.no-print`
element is never shown, and `hidden` keeps a `.print-only` element hidden on
paper too.

A `.print-only` element is `display: none` on screen, so screen readers do
not reach it either. Use it to repeat what the screen already says (a
heading, a URL spelled out), never for information that exists nowhere
else.

The classes are in Cirth's cascade layer, so a `display` that your own CSS
sets on the same element wins. Print also shows only what the page contains
when it is printed. Rows that a virtualised table has not rendered, or a
panel that loads on demand, are not in the document, and no class can bring
them back.

Review the result in print preview and with the backgrounds setting both on
and off. Check page breaks, link destinations, tables, form state, and any
content hidden by the application.

## Common mistakes

- Do not assume screen scrolling will expose clipped content on paper.
- Do not hide navigation or sidebars globally when they should disappear only
  from printed output: give them `.no-print`.
- Do not rely on color as the only printed indication of state.

## Related pages

- [Installation](/installation/)
- [Package and builds](/package#print)
- [Table](/content/table)
- [Code](/content/code)
- [Customization](/customization#cascade-layers)
