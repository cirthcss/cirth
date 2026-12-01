---
layout: docs.njk
description: Migrate existing Cirth projects across breaking selector, token, layout and component changes.
---

# Upgrading

Cirth is pre-1.0, so a breaking change ships in a minor release. Each
breaking change has an entry here: what stopped working and what to do. A
change that makes the documented API obsolete also starts a new line of
documentation; switch lines with the version selector in the header.

After 1.0 the same boundary becomes a major release, and this page keeps
the same format.

## Next release, from v0.17.x

These changes are on the development line and not yet in a published
version. Each one that a consumer can observe has a spec in the
repository's `specs/` directory.

### Card composition

Cards now use 24px padding instead of 20px. Their direct header and footer
use 16px vertical insets instead of 12px and keep the body's inline alignment.
The header no longer draws a separator; the footer still does. Palette,
band colours, contact shadows and global flow distances stay the same.

To keep the previous geometry, set both `--cirth-block-spacing-horizontal`
and `--cirth-block-spacing-vertical` to `var(--cirth-space-5)` on your article.
To retain the header separator too:

```css
article > header {
  border-bottom: var(--cirth-border-width) solid var(--cirth-card-border-color);
}
```

The [flush-card pattern](/components/card#a-flush-card) still accepts zero
padding tokens. Band padding is clamped at zero rather than becoming negative.

### Media in a card's header

A card's direct `header` that holds only a `figure` of an image no longer
frames it in the band: the image meets the card's top and side edges. The
band keeps its padding for a bare image alone in the header (such as a
logo), an image inside a link, and a header with an image and a heading. To
frame a figure again, wrap it in a `div`.

### Dialog footers

A dialog's card footer that holds only actions, such as a cancel button and
a submit button inside a `method="dialog"` form, now keeps them on one line
at the end of the band and wraps them with a gap. The submit button used to
drop onto a line of its own under the other one. A footer that also holds
another element, such as a paragraph, is unchanged.

### Cards in a grid and the page introduction

A card that is a direct child of `.grid` and has a direct `footer` now puts
that footer on its bottom edge, so the cards of a row end on the same line
instead of each footer ending where its card's content ends. Such a card
lays out its children in a column: text or a link written straight into the
article, without a paragraph, takes a line of its own, and a direct button
or image is as wide as the card. Wrap them in a `p` or a `figure`, or keep
the previous flow with `.grid > article { display: block; }`. Cards without a footer, and cards
inside a list item (`.grid > li > article`), are unchanged.

The element right after a page's introduction, `main > header`, now starts
48px below it (the section step), the space a block already takes before an
`h2`. It used to touch the header. A dialog or a popover there keeps its own
margins, and a script or another element that is never rendered in between
is skipped. If you spaced the introduction yourself,
remove that margin, or zero the new relation with
`main > header + * { margin-block-start: 0; }`.

### A line of actions

A new class, `.actions`, lays out buttons and links at their own widths,
8px apart, wrapping 8px apart. If your markup already uses
`class="actions"` on an element other than a table cell, that element now
becomes a wrapping flex row, its children lose their margins and a direct
link becomes at least 44px tall: rename the class. In a dialog footer
an `.actions` element counts as an action, so such a footer lays its actions
out at the end of the band. [Actions](/layout/actions).

### Page notices

A new class, `.notice`, with `.success`, `.warning` and `.error`, draws a
message about the page: a 1px edge on all four sides and a light fill in
the family's colours, or neutral without a family. An inline `svg` as its first child is an optional
icon in the family's colour, beside the title. It adds no role and no announcement, and in forced
colours and in print every notice is the same 1px box, so the title has to
name the outcome. If your markup already uses `class="notice"`, that
element gains an edge, a fill, padding and spacing for its children:
rename the class. [Messages](/components/notice).

### Segmented groups

A `fieldset.segmented` no longer wraps. It is one row while it is at least
6rem wide per shown option (6.5rem from four options), and one column below
that width (the group's threshold); the fieldset is now as wide as its
container. In a flex row or a table cell it takes its threshold as its
width when there is room, which can widen a table that has no scroll
wrapper. In `.actions` (not a table cell) and `.toolbar` its options fill
that width; where the line is narrower than the group and the next item,
the group takes a line of its own, and four or more options become a column
there. A word longer than about eight letters can break inside its option
at or near the threshold; use
a column of radios or a `select` for long labels. To keep a group a row as
wide as its options, set `container-type: normal` on it; it then keeps its
words whole but never becomes a column, and in a narrower container the
row overflows
([Segmented choice](/forms/checkbox-radio-switch#segmented-choice)).

### Code in a scrolling table

In a table that is the direct child of `.overflow-auto`, a cell that holds
`code` or `samp` is now at least 8.5rem wide, so an identifier is no longer
shredded into a column of single characters; the table scrolls sooner.
Tables outside a wrapper are unchanged. To restore the previous shrinking:
`.overflow-auto > table :is(td, th) { min-inline-size: 0; }`.

### Badges

A new class, `.badge`, draws a passive label for a state or a category:
primary by default, with `.secondary`, `.success`, `.warning` and `.error`.
If your markup already uses `class="badge"`, that element becomes a pill
with a tinted fill, an edge and the meta text size: rename the class. In a
table inside `.overflow-auto` a badge keeps one line and the table scrolls.
[Badge](/components/badge).

### Breadcrumbs

In the class-enabled builds, `nav.breadcrumb` draws a breadcrumb whatever
its accessible name, so the name can be in the page's language.
`aria-label="breadcrumb"` still works, in every build. Both now draw ancestors in the accent's text colour, the
current item in the full ink at a medium weight, and quieter separators
that are not read aloud; a one-line trail is 16px shorter. To get the
previous height back, set
`--cirth-nav-element-spacing-vertical: var(--cirth-space-4)` on the nav.
A breadcrumb inside the page's header is no longer drawn as the header's
navbar. [Nav](/components/nav#breadcrumb).

### Numeric cells

A new class, `.numeric`, on a table's heading and data cells aligns the
column to the logical end and keeps each value on one line, in any table.
If your markup already uses `class="numeric"` on table cells for something
else, rename it. [Table](/content/table#a-data-table-in-a-card).

### Table headings

Every table's column and footer headings now use the semibold weight, the
line under the column headings takes the card's edge colour
(`--cirth-card-border-color`) instead of the row rule's, and
a row heading (`th` in `tbody`) is set in the strong ink at the medium
weight. To keep the previous look:
`:is(thead, tfoot) :is(th, td) { font-weight: var(--cirth-font-weight); }`,
`thead :is(th, td) { border-bottom-color: var(--cirth-table-border-color); }`
and `tbody th { color: inherit; font-weight: var(--cirth-font-weight); }`.
In a table that is the direct child of `.overflow-auto`, a row heading is
now at least 10rem wide, so a hyphenated name stays on one line and the
table scrolls sooner;
to let it shrink again: `.overflow-auto > table tbody th { min-inline-size: 0; }`.

### Editorial tables

Every table's cells now take 12px above and below their text instead of
8px (three quarters of `--cirth-spacing` instead of half), so a one-line row
is about 49px instead of 41px; the 16px at the sides is unchanged. Rules
are drawn between rows only: the last row a table renders no longer has a
rule under it, and a footer's top rule is now the last body row's bottom
rule, which looks the same. To keep the previous rhythm:
`th, td { padding-block: calc(var(--cirth-spacing) * 0.5); }`; to keep the
closing rule: `tbody:last-of-type > tr:last-child > :is(th, td) { border-bottom: var(--cirth-border-width) solid var(--cirth-table-border-color); }`
(use `tfoot` for a table with a footer). Rows and row groups with the
`hidden` attribute are skipped: the rule closes the last row the table
shows. A row heading that holds code in a scrolling table now keeps 10rem,
the larger of its two minimum widths, instead of 8.5rem.
[Table](/content/table#behavior).

### Controls in table cells, without `.controls`

`table.controls` is removed: what it did is now the default of every table,
in every build, the classless ones included. A cell whose rendered
children are controls only, at least one of them a field (other than a
checkbox, a radio or a hidden input), a select, a textarea or a button,
takes a quarter of the usual padding (4px); a direct control loses its
margin, and a direct select keeps the width of its value, so a narrow
table grows instead of hiding it. Borders, states, focus and the 44px
target are unchanged.

Remove `controls` from your tables' classes; a cell of controls renders as
before. One difference: a cell that holds another element beside its
control, such as a `span` of text or a `code`, now keeps the full padding
it had without the class. A table without the class that holds controls
alone in its cells now renders like one that had it. To keep the full
padding in a particular table, in your own CSS:

```css
.my-table :is(th, td):has(> :is(input, select, textarea, button)) {
  padding: calc(var(--cirth-spacing) * 0.75) var(--cirth-spacing);
}
```

[Table](/content/table#form-controls-in-cells).

### Card footers of commands

A card's footer (an `article`'s, or `.card`'s in the class-enabled builds)
whose children are only commands (buttons, links, submit, reset and button
inputs, and forms holding only those) now lays them out as a line of actions without a class: from the
inline start, 8px apart, wrapping 8px apart, a link as tall as a control.
Hidden inputs and other unrendered elements do not count. A footer with
text, metadata, a field or another layout keeps the block flow, and a
dialog's footer is unchanged. `.actions` keeps working there; it is no
longer needed. To keep the block flow in a footer of commands:

```css
article > footer { display: block; }
article > footer > :is(a, form) { display: inline; min-block-size: 0; }
```

[Card](/components/card#footer-commands).

### Tables in cards

A card (an `article`, or `.card`) whose only rendered children are a table,
or one `.overflow-auto` region holding it, and an optional direct `header`
and `footer`, no longer has padding: the rows reach its inner edges and the
header and footer meet the table without the margins they used to take.
A card with anything else beside the table is unchanged. To keep the padded
card, wrap the table in a `div`; or restore the padding and band margins
together:

```css
article:has(> table, > .overflow-auto > table) {
  padding: var(--cirth-block-spacing-vertical) var(--cirth-block-spacing-horizontal);
}
```

This rule alone leaves the header and the footer inside the padding, away
from the card's edges. To keep the bands as well, wrap the table in a `div`
instead. The header and the
footer of such a card start their text where the cells do: 16px from the
card's edge instead of 24px, 12px beside a `.compact` table. To keep the
previous inset:
`article:has(> table, > .overflow-auto > table) > :is(header, footer) { padding-inline: var(--cirth-block-spacing-horizontal); }`.
A nav in any card's header or footer now wraps instead of running past the
card. [Card](/components/card#a-table-as-the-body).

### Table variants and the toolbar

New classes, available only in the class-enabled builds: `.toolbar` (a line
with a start group and an end group; Cirth does not style the groups'
content),
`table.compact` (denser cells in that table only), `.sort` on a link or
button in a column heading (marks drawn from `aria-sort`) and `.selection`
on the cell holding a row's checkbox (a tint on rows whose checkbox is
checked). If your markup already uses any of these class names, rename
them or review the new styles: Cirth now lays them out.
[Table](/content/table), [Toolbar](/layout/toolbar).

If you followed previews of this development line: `.table-frame`,
`table.sortable`, `table.selectable`, `table.sticky-header`, `.numeric`
limited to a frame and `--cirth-table-sticky-inset` appeared there and were
removed before release. Put a framed table in a card (its bands become the
card's `header` and `footer`, a band with two groups a `.toolbar`), drop
the three table classes, and take sticky headings from the
[recipe](/patterns/data-table#sticky-column-headings), which is your own
CSS and script.

### Status colours

The default error input is a red in both schemes
(`oklch(48.3% 0.167 26deg)` in light and `oklch(80% 0.12 26deg)` in dark;
it was a maroon and a pale pink) and the light warning input an amber
(`oklch(55% 0.12 70deg)`; it was a brown): invalid-field edges, the danger
fill, meter readings and badge edges follow. The default theme's status
text keeps its previous colour, because its formulas changed to compensate. That means a theme that sets
`--cirth-error` or `--cirth-warning` itself, and Material (which sets its
own error), gets slightly darker error and warning text in light and a
lighter error text in dark from the same input; each still reads 4.5:1.
To keep the previous text:
`:root { --cirth-error-text: light-dark(color-mix(in oklch, var(--cirth-error) 80.2%, black), oklch(from var(--cirth-error) calc(l * 1.059) calc(c * 0.797) h)); --cirth-warning-text: light-dark(color-mix(in oklch, var(--cirth-warning) 73.1%, black), oklch(from var(--cirth-warning) calc(l * 1.124) calc(c * 1.121) h)); }`.

### Active accent text

`--cirth-primary-active`, the accent as text while a link, an outline or
ghost control or an open accordion summary is hovered, pressed, focused or
current, now has a contrast
floor like the resting text: its luminance is at most 0.068 in light and at
least 0.40 in dark. The label of a link or of an outline or ghost control
now reads at least 4.5:1 on every surface, notices and dialogs included;
before, the default dark outline fell to 3.97:1 over a success notice and
the light pressed state to 4.33:1 on the page. The default theme's active text is a little darker in light
and lighter in dark, as are Plain's and Metro's in light; nothing else
changes. If you set `--cirth-primary-active` yourself, your value still
wins. [Colors](/colors).

### A card that is not an article

`.card` gives any element the card an `article` gets, and a dialog's panel
can be a `section.card`. `article` is unchanged, and the classless builds
keep it as the only card. If your markup already uses `class="card"` (a
common name in other frameworks), it now draws Cirth's card: rename it, or
reset padding, border, radius, background and shadow.
[Card](/components/card#choosing-the-element).

### Hidden elements

An element with the `hidden` attribute is now never displayed by a Cirth
rule, in every build. Before, an element with `.actions`, `.badge`,
`.group` or `fieldset.segmented`, a `role="search"` element, a checkbox, a
radio, a switch, a link with `role="button"`, an open popover and, in the
classless builds, a `role="group"` element stayed visible with `hidden`, and
its controls could take focus. If your page relied on that, remove
`hidden` from the element. `hidden="until-found"` is left to the browser in
any letter case; `hidden="UNTIL-FOUND"` used to be hidden for good.

`aria-hidden="false"` no longer shows an element that has `hidden`: Cirth
used to display it and clip it out of sight. For text that only assistive
technology reads, remove `hidden` and use `.sr-only`, or with a classless
build a rule of your own ([Screen-reader only](/utilities/sr-only)).
[Breaks and hidden content](/content/misc#hidden-content).

### A card that is a link

`<a class="card" href="…">` is now drawn as a block card: on its own line,
in the card's text colour, with no underline and no visited colour. Hover
gives it a control's edge colour, a press adds a tonal step to its surface
and, unless reduced motion is requested, moves it down 1px; focus draws the
ring of every control. In forced colours its edge takes the system's link
colour, under the pointer as well.
Before, it stayed inline outside a grid and its text was underlined on
hover. To keep an inline card link, set `display: inline` on it in your own
CSS. [Card](/components/card#a-card-that-is-one-link).

### Links with `.button`

In the class-enabled builds, a link with `class="button"` and an `href` now
takes Cirth's button appearance, with the colour and quiet modifiers. If
your markup already uses `class="button"` on links for another style,
rename the class. For a navigation link that has `role="button"` only to
look like a button, replace the role with `class="button"`; keep
`role="button"` only on a widget that behaves as a button.
[Button](/content/button#a-link-drawn-as-a-button).

### Segmented choice

`fieldset.segmented` is now drawn as one recessed track, below its legend,
with the chosen option raised on it and its radios transparent over their
options; it used to draw joined segments, an accent fill and visible
radios. The markup, the keyboard and the submitted values are unchanged,
and each option keeps its 44px minimum height; the row or column layout is
under [Segmented groups](#segmented-groups). A new choice is shown at once;
the previous one loses its edge at once and its surface fades with
`--cirth-transition`, unless reduced motion is requested. There is no class
for the previous look: if you need it, write it in your own CSS.
[Checkbox, radio and switch](/forms/checkbox-radio-switch#segmented-choice).

### Switch

A switch's thumb now moves with `translate` and the theme's transition,
`--cirth-transition` (200ms by default; it was 100ms), unless reduced
motion is requested; under `reduce` it is at its end at once. In Chromium
the thumb of a switch that is off now sits at the start of the track, as in
Firefox and Safari; it used to sit about 10px in from it.
In forced colours the switch draws its states in system colours. If your
CSS moved the thumb with `margin-inline-start` on
`[role="switch"]::before`, move it with `translate` instead.
[Checkbox, radio and switch](/forms/checkbox-radio-switch#states).

## To v0.17.0, from v0.16.x

No class or selector is renamed; the defaults move. The accent turns magenta and the
neutrals near grey, the page is near white or near black, surfaces and edges
come from four named levels and three named edges, type comes from roles, the
primary is always the heaviest action, every corner takes one of two radii by
what it is, space between elements comes from their relation rather than from
margins they carry, and a checkbox or radio draws its mark inside its target.
The `playroom` preset is replaced by `material`, `metro` is added, `.grid`
and `.row` divide the layout work between card collections and lines that
fill, and the print rules are back inside every build, which removes the
separate print stylesheets. Each observable change has a spec
in the repository's `specs/` directory.

### Colour

| If you | Then |
| --- | --- |
| Relied on the default copper accent | The default accent is magenta, hue 324°: `#b431c1` in light, `#c638d4` in dark. To keep the v0.16 accent, set `--cirth-primary: light-dark(oklch(52.7% 0.107 44), oklch(65.7% 0.134 44))` on `:root` |
| Set `--cirth-primary` yourself | Nothing: every accent role derives from it, under `prefers-contrast: more` too, where four of them used to return to the default accent's hue |
| Relied on the default status colours | Success, warning and error moved hue and step. To keep the v0.16 values, set `--cirth-success: light-dark(oklch(52.7% 0.115 153), oklch(65.7% 0.144 153))`, `--cirth-warning: light-dark(oklch(48.3% 0.084 89.5), oklch(70% 0.122 89.5))` and `--cirth-error: light-dark(oklch(44% 0.151 22), oklch(74.3% 0.133 22))` |
| Relied on the warm canvas | The canvas takes the neutral hue, 132°, and its ends move (see Surfaces and edges). For the v0.16 tint, set `--cirth-canvas: light-dark(oklch(97.3% 0.006 44), oklch(20.15% 0.0225 280))`; every level and edge follows it |
| Matched the neutral inks by value | The inks are compiled near-greys at hue 132°, with no single input. Read `--cirth-ink`, `--cirth-ink-strong` or `--cirth-muted-color` rather than copying a value |

### Surfaces and edges

| If you | Then |
| --- | --- |
| Override `--cirth-canvas` | Nothing: every surface level and every edge follows it |
| Override `--cirth-card-background-color`, `--cirth-code-background-color`, `--cirth-dropdown-background-color` or `--cirth-popover-background-color` | Still works. To move a whole level, override `--cirth-surface-raised`, `-recessed` or `-overlay` instead |
| Rely on fields being darker than the page | A field now paints the surface it sits on, `--cirth-surface`; set `--cirth-form-element-background-color` to give every field a fill of its own |
| Use `--cirth-form-element-active-background-color` | Removed: focus no longer changes a field's fill |
| Paint your own container background and put fields in it | Set `--cirth-surface` on it to the same colour |
| Read `--cirth-table-border-color` as the card's edge | It is the separator now; `--cirth-card-border-color` sits between the separator and the control edge unless you set it |
| Count on the modal having no shadow | It takes the overlay shadow; set `--cirth-modal-box-shadow: none` |
| Read `--cirth-box-shadow` as seven layers | It is three: a one-pixel highlight on the top edge, transparent in light, a contact shadow and an ambient one |
| Rely on cards having no shadow | A card casts one faint contact layer; set `--cirth-card-box-shadow: none` |
| Set `--cirth-box-shadow: none` to flatten the page | Set `--cirth-card-box-shadow: none` too |
| Matched your own surfaces to the canvas by value | The light canvas is near white (L 0.978) and the dark one near black (L 0.165); read `--cirth-canvas` or a level token rather than a colour |
| Read `--cirth-primary-text` as exactly `--cirth-primary` | It is the accent held within what every surface level can carry: lightness at most 0.52 in light and at least 0.72 in dark, then luminance capped for 4.5:1 |

### Type

| If you | Then |
| --- | --- |
| Set `--cirth-letter-spacing-tight` or `-snug` | Removed. Set `--cirth-tracking-optical` (0 turns the correction off), or `--cirth-letter-spacing` on one heading |
| Relied on `h1`, `h2` or `h3` growing with the viewport | Content headings are now 28px, 24px and 20px. Set `--cirth-font-size` on the heading that needs another size; for a hero, set it to `var(--cirth-display-font-size)` |
| Relied on the 650 default heading weight | Set `--cirth-heading-font-weight: 650`; the new default is 600 |
| Relied on headings at 700 | Set `--cirth-heading-font-weight` and `--cirth-title-font-weight` |
| Relied on buttons, summaries or terms at 600 | Set `--cirth-font-weight` on them |
| Styled column heads as body text | They are metadata now (13px, medium, muted); set `font-size` and `color` on `thead th` |
| Relied on the heading colour fade from h1 to h6 | Set `--cirth-h1-color` … `--cirth-h6-color` |
| Read `--cirth-code-color` as the muted ink | It is the body ink |

### Controls

| If you | Then |
| --- | --- |
| Relied on the dark filled `.secondary` button | It is tonal now; set `--cirth-secondary-surface`, `-surface-active`, `-on-surface` and `-border` to the old values |
| Relied on full-width submit buttons | Add `width: 100%` to them, or place them in a `.grid` |
| Set `--cirth-opacity-disabled` or `--cirth-form-element-disabled-opacity` | Removed. Disabled controls take `--cirth-disabled-surface` and `--cirth-disabled-color` |
| Set `--cirth-form-element-active-border-color` or the valid/invalid `-active-border-color` tokens | Removed: an edge keeps its colour on focus, and the ring (`--cirth-form-element-focus-color`, rebound by each state) carries the focus |
| Set `--cirth-group-box-shadow-focus-with-button` or `-with-input` | Removed: a group draws one outline ring around the row |
| Styled a focus ring through `box-shadow` | Focus is an `outline` with `outline-offset: var(--cirth-outline-offset)` |
| Styled inline `code` expecting the chip | Set `padding`, `background` and `display: inline-block` on it |
| Expected an enabled button to stay still while pressed | Set `--cirth-control-press-offset: 0px`; the tonal active state remains |
| Relied on 2px checkbox and radio borders | Set `--cirth-border-width` on `[type="checkbox"], [type="radio"]` |
| Expected a checkbox or radio drawn edge to edge at 24px | The box is still 24px and is the target; the mark drawn inside it is 20px. Set `width` and `height` to `1.75em` on the input for the old drawn size |
| Relied on the thick ring of a checked radio | A checked radio is the accent with a dot in `--cirth-primary-on-surface`; nothing to set |
| Laid out a checkbox or radio label with `display: flex` or `grid` | A label that starts with its checkbox or radio now hangs its wrapped lines under the first word; set `padding-inline-start: 0` and `text-indent: 0` on a flex or grid label |
| Drew your own edge on a checkbox or radio with `border-color` | The edge is an inset ring of `--cirth-border-color`; the border is a transparent band. Set `--cirth-border-color` instead |

### Radii

| If you | Then |
| --- | --- |
| Relied on the 4px control and 6px container defaults | Set `--cirth-border-radius: var(--cirth-radius-sm)`; the derived container radius returns to 6px |
| Relied on the pill search field or search group | Search takes the control radius. To keep the pill: `[type="search"], [role="search"] { --cirth-border-radius: var(--cirth-radius-pill); }`, plus `.group [type="search"] { --cirth-border-radius: inherit; }` for a search field inside a generic group |
| Relied on popovers at the control radius | They take the container radius, as a dialog does; set `border-radius: var(--cirth-border-radius)` on `[popover]` |
| Relied on block code at the control radius | It takes the container radius; set `pre { border-radius: var(--cirth-border-radius); }` |

### Space between elements

| If you | Then |
| --- | --- |
| Zeroed `margin-bottom` on a Cirth element to remove its space | Zero `margin-block-start` on the element after it, or `margin: 0` on both |
| Built a flex or grid row out of Cirth blocks (`article`, `label`, `fieldset`, fields, paragraphs) | Give the row `gap` and its children `margin: 0`: the second item would otherwise take the element step as a vertical offset |
| Relied on space after a `div` wrapper | A `div` is not a flow block; put the space on the wrapper, or use a block element |
| Set `--cirth-typography-spacing-top` on a heading | Removed. Set `margin-block-start` on the heading, or change `--cirth-flow-section` or `--cirth-flow-group` |
| Relied on 4px between list items | Items are a line apart (`--cirth-flow-line`, 8px at the default) |
| Set `--cirth-spacing` | Nothing: every step of the flow follows it |

### Presets

`playroom` is removed, with no alias, and `material` takes its place as the
preset that overrides broadly. The two are not the same design: `material`
is Material Design 3's baseline scheme, not a recolouring of `playroom`.

| If you | Then |
| --- | --- |
| Load `dist/presets/playroom.min.css` or import `@cirthcss/cirth/presets/playroom` | Load `dist/presets/material.min.css` or import `@cirthcss/cirth/presets/material`, or keep the values you want from the old file in a stylesheet of your own |
| Relied on `playroom`'s rounded system face, 20px flow or 300ms easing | `material` sets none of them: it uses Roboto, the default flow and 200ms. Set `--cirth-font-family`, `--cirth-spacing` or `--cirth-transition` yourself |
| Use `plain` | Nothing changes |

```html
<!-- before -->
<link rel="stylesheet" href="dist/presets/playroom.min.css">

<!-- after -->
<link rel="stylesheet" href="dist/presets/material.min.css">
```

### Grid and row

`.grid` now lays out collections of cards: aligned columns at least `16rem`
wide (was `12rem`) and never more than three. `.row` lays out lines that
fill: its children wrap by their own width, from `12rem`, instead of
switching at `768px`.

| If you | Then |
| --- | --- |
| Lay out cards with `.grid` | Nothing to do: they come out wider, at most three to a row. For more, smaller columns, set `--cirth-grid-min-column` and `--cirth-grid-max-columns` on that grid |
| Lay out form fields or controls with `.grid` | Use `.row`: its lines fill, and `.full-line` gives one field a line of its own |
| Relied on `.row` keeping every child on one line from `768px` up | It wraps when a child would get less than `12rem`; set `--cirth-row-min-column` lower to keep more on one line |
| Relied on `.row` stacking its children below `768px` | It stacks when the row is narrower than two children at `12rem` plus a gap; set `--cirth-row-min-column` higher to stack sooner |

```html
<!-- before: fields in a grid -->
<div class="grid">
  <label>City<input name="city"></label>
  <label>Postcode<input name="postcode"></label>
</div>

<!-- after -->
<div class="row">
  <label>City<input name="city"></label>
  <label>Postcode<input name="postcode"></label>
</div>
```

### A themed shadow host themes its tree

`data-theme` on a shadow host now themes the Cirth stylesheet loaded inside
its shadow root, in every build. Before, a dark host left the default and
classless builds without their derived tokens, and the scoped builds
ignored it.

| If you | Then |
| --- | --- |
| Put `data-theme` on an element inside the shadow root to work around this | Nothing to change: it still wins for its subtree. You can move it to the host |
| Relied on a scoped build ignoring a `data-theme` on its shadow host | Remove the attribute from the host, or set the scheme you want on the `.cirth` wrapper, which wins |

### Print is part of every build; the print stylesheets are removed

The print rules are back inside every build, last, under `@media print`. A
page that links only the build now prints with them: black ink on white in
either colour scheme, flat surfaces, link destinations spelled out.

The separate print stylesheets are **removed** in v0.17.0, with no
deprecation release. Four files and their minified copies are gone, and so
are four package exports:

| Removed export | Removed files |
| --- | --- |
| `@cirthcss/cirth/print` | `dist/cirth.print.css`, `dist/cirth.print.min.css` |
| `@cirthcss/cirth/classless/print` | `dist/cirth.print.classless.css`, `dist/cirth.print.classless.min.css` |
| `@cirthcss/cirth/scoped/print` | `dist/cirth.print.scoped.css`, `dist/cirth.print.scoped.min.css` |
| `@cirthcss/cirth/classless/scoped/print` | `dist/cirth.print.classless.scoped.css`, `dist/cirth.print.classless.scoped.min.css` |

How each use fails after the upgrade:

- **An import through the package** (`@import "@cirthcss/cirth/print"` or
  `import "@cirthcss/cirth/print"`) stops resolving. Your bundler or Sass
  reports that the package does not export `./print`, and the build stops.
- **A `<link>` to a CDN or a copied file** answers 404 for any version from
  v0.17.0. Nothing reports it on screen: a `media="print"` stylesheet that
  fails to load is skipped quietly. Printing still works, because the build
  carries the same rules.
- **A copy you vendored** from an earlier version keeps loading. It restates
  rules the build now has, so it changes nothing printed; delete it anyway
  so it cannot drift from the build.

The migration is to delete that one line:

| If you | Then |
| --- | --- |
| Import `@cirthcss/cirth/print`, `/classless/print`, `/scoped/print` or `/classless/scoped/print` | Delete the import. The build you already import prints the same |
| Link `cirth.print.min.css` or another `cirth.print*` file | Delete the `<link>`, and its SRI digest if you keep them together |
| Print with your own `@media print` rules | Nothing to do: rules outside Cirth's layer still win over its print rules |
| Relied on a page printing without any of Cirth's print rules | Override the ones you do not want in your own `@media print` rules |

```html
<!-- before -->
<link rel="stylesheet" href="cirth.min.css">
<link rel="stylesheet" href="cirth.print.min.css" media="print">

<!-- after -->
<link rel="stylesheet" href="cirth.min.css">
```

## To v0.16.0, from v0.14.x

The public class list stays the same. Every stylesheet now keeps its rules
in a cascade layer, the accent token families use role names, and containers
and modals size continuously instead of stepping through a shared viewport
table. Check the cases below if other CSS on your page relied on Cirth
overriding it, if your CSS overrides an accent role, or if you depended on
the old layout details.

### Cirth's rules are in a cascade layer

Every build, print sheet and preset now wraps all of its rules in
`@layer cirth`. CSS outside a layer beats it whatever its specificity and
wherever it loads, so an override no longer has to match or out-weigh
Cirth's selector. Nothing inside Cirth moved: the rules, their order and
their weight are the ones the previous release shipped, and build, preset
and print sheet still load in that order.

What changes is everything on the page that is not Cirth. Anything that
used to lose to Cirth on specificity or on loading order now wins:

| If you… | Now | Do this |
| --- | --- | --- |
| Load a stylesheet *before* Cirth so Cirth overrides it (a reset, legacy base styles, a third-party widget's theme) | That stylesheet beats Cirth wherever they overlap | Put it in a layer ordered before Cirth's: `@layer legacy, cirth;` then `@import url("legacy.css") layer(legacy);` |
| Embed a scoped build in a page with its own global CSS | The host's unlayered rules win inside `.cirth`; the prefix no longer out-weighs a host `button { … }` | If the host CSS is yours, layer it the same way. If it is not, mount the widget in a shadow root |
| Rely on `[hidden]` or `.sr-only` beating your own element rules | Your `display` or `position` wins | Exclude the state in your selector, e.g. `nav ul:not([hidden])` |
| Have a layout rule that reaches a popover by accident, e.g. `.panel > :last-child { margin-bottom: 0 }` | It beats the popover's own centring, and the open panel slides to an edge | Leave popovers out: `.panel > :last-child:not([popover])` |
| Rely on Cirth's reduced-motion or print pass to neutralize your own animations or screen styles | They no longer reach your rules | Write your own `@media (prefers-reduced-motion: reduce)` or `@media print` rules |
| Wrote `.cirth`-prefixed, repeated-class or `:root:not(…)` selectors to beat Cirth | Nothing breaks | Optional: simplify them |
| Import Cirth into a layer yourself, `@import … layer(cirth)` | Nothing breaks: Cirth nests as `cirth.cirth` and sorts where `cirth` does | Optional: switch back to a plain `<link>` |
| Load a preset with a scoped build | The preset now applies inside `.cirth`; before, it silently did nothing | Remove any workaround that copied preset values onto the wrapper |

If you use layers of your own, state their order before Cirth loads, for
example `@layer reset, cirth, components;`, so that it does not depend on
which stylesheet the page happens to load first. See
[Cascade layers](/customization#cascade-layers) for the full model and the
CDN and npm forms.

### Accent tokens are named by role

`primary`, `secondary` and `contrast` still identify the three public colour
groups, and `--cirth-primary` remains the input that retunes the accent.
Their downstream tokens now say what they paint before naming a state. This
brings them into the `text` / `border` / `active` / `surface` vocabulary
already used by the error, success and warning families.

If your theme overrides a downstream accent token, rename it with this map;
the values and relationships have not changed:

| Before | After |
| --- | --- |
| `--cirth-secondary` / `--cirth-contrast` | `--cirth-secondary-text` / `--cirth-contrast-text` |
| `*-background` | `*-surface` |
| `*-hover` | `*-active` |
| `*-hover-background` | `*-surface-active` |
| `*-hover-border` | `*-border-active` |
| `*-hover-underline` | `*-underline-active` |
| `*-inverse` | `*-on-surface` |

`--cirth-primary-text` is the new derived text role; it follows the unchanged
`--cirth-primary` input. The `.secondary` and `.contrast` classes are also
unchanged: this is a custom-property migration, not a markup migration.

`--cirth-primary-on-surface` remains an explicit light-or-dark ink rather
than deriving from `--cirth-primary`. Existing themes only rename their
`--cirth-primary-inverse` override; a light accent still needs a deliberately
dark on-surface value. The available relative-color threshold cannot make
that choice reliably across hues, and `contrast-color()` is outside Cirth's
browser floor.

### Container gutters have their own token

`.container`, `.container-fluid`, and the classless `header`/`main`/`footer`
landmarks now use `--cirth-container-gutter`, whose default is
`clamp(1rem, 4%, 3rem)`. Changing `--cirth-spacing` no longer changes their
inline gutter; it remains the flow knob: prose rhythm, section margins and
grid gaps. (Control and card padding have never followed it either; see
[Spacing and layout](/customization#spacing-and-layout) for which tokens do
and which deliberately do not.)

Move an intentional page-gutter override to the new role token:

```css
/* before */
:root { --cirth-spacing: 1.5rem; }

/* after */
:root { --cirth-container-gutter: 1.5rem; }
```

### `.breakout` belongs directly to `.container`

The selector is now `.container > .breakout`, backed by named `content` and
`full` grid lines. This prevents the utility from unexpectedly spanning an
unrelated grid. If an existing breakout is wrapped, put the class on the
direct child or move `.container` to the element that owns the content:

```html
<!-- before: the figure is not a direct grid item -->
<section class="container">
  <div><figure class="breakout">…</figure></div>
</section>

<!-- after -->
<section class="container">
  <figure class="breakout">…</figure>
</section>
```

Code that used `.breakout` as a generic `grid-column: 1 / -1` utility outside
`.container` needs a local rule instead. That broad behavior was never the
documented purpose of the class and is no longer global.

### Modal width has one runtime cap

The modal card no longer switches between the old `sm` and `md` widths. It
uses the available width up to `--cirth-modal-max-width` (default `43.75rem`):

```css
:root {
  --cirth-modal-max-width: 36rem;
}
```

No HTML changes are required. Override the token only if the former stepped
widths were part of your design.

## To v0.14.0, from v0.13.x

One behaviour change, on an attribute that was doing more than it says.

### `aria-busy` no longer blocks interaction

`aria-busy="true"` set `pointer-events: none` on buttons and links, so a
busy control could not be clicked. It could still be activated with Enter
or Space, because CSS cannot reach keyboard activation, so the protection
covered the pointer and left the keyboard open, which is worse than not
having it: the behaviour differed by input method and nothing announced it.

`aria-busy` is a status. It tells assistive technology that a region is
being updated, and that is all it means now.

```html
<!-- before: interaction stopped for a mouse, not for a keyboard -->
<button type="submit" aria-busy="true">Saving…</button>

<!-- after: say what you mean -->
<button type="submit" aria-busy="true" disabled>Saving…</button>
```

Set `disabled` when the action starts and remove it when the action
settles. For a control that is not a native button, use
`aria-disabled="true"` and have its script ignore pointer and keyboard
activation alike: `aria-disabled` describes the state, it does not enforce
it.

This line of documentation still covers v0.13.0: nothing above changes the
token surface, the build layout or the class list that v0.13.0 introduced,
so the switcher keeps one entry for both.

## To v0.13.0, from v0.12.x

Two behaviour changes. Neither touches your markup, and one of them is a
line you have to add.

### Print is a separate stylesheet

The `@media print` pass no longer rides inside the main build. A page that
links only `cirth.min.css` now prints with no pass at all: the same
untreated output you would get from a page that never had it.

```html
<!-- before -->
<link rel="stylesheet" href="cirth.min.css">

<!-- after -->
<link rel="stylesheet" href="cirth.min.css">
<link rel="stylesheet" href="cirth.print.min.css" media="print">
```

Load it after the main build: the pass wins over the component rules it has
to outrank by source order, exactly as it did inside the bundle. Each build
has its matching sheet: `cirth.print.classless.min.css`,
`cirth.print.scoped.min.css`, `cirth.print.classless.scoped.min.css`, or,
from npm, `@cirthcss/cirth/print` and its `classless`/`scoped` variants.

It moved because print styling is around 900 B gzipped that is never needed
to paint the screen. Kept in the bundle it was charged to every visitor on
the first round trip, including the ones who never print; as a separate
sheet whose media query does not match the display, the browser fetches it
at low priority.

### A `:root` override now reaches into forced-scheme subtrees

Nothing to change if you customize at `:root` and let the page follow one
scheme; that case only got more predictable. This matters if you force a
scheme somewhere inside the page with `data-theme`.

Before, every colour was declared on the element carrying the attribute, so
a `:root` override stopped at the edge of that subtree, and this page told
you to repeat it there. The scheme differences now live once at the root as
`light-dark()` pairs, so the override carries in:

```html
<div data-theme="dark">…</div>
```

```css
/* before: applied outside the subtree, not inside it */
/* after:  applies everywhere, including inside */
:root {
  --cirth-primary: #2563eb;
}
```

If you were relying on the old behaviour (an override that deliberately
did *not* reach a forced-scheme widget), scope it to say so:

```css
:root:not([data-theme="dark"]) {
  --cirth-primary: #2563eb;
}
```

That selector is more specific than a plain `:root`, so it still wins, and
it is the same one the light scheme uses.

To vary a token by scheme, write the pair rather than two rules:

```css
:root {
  --cirth-primary: light-dark(#2563eb, #93c5fd);
}
```

The pair is resolved wherever the token is used, against the color scheme in
effect at that point, so one line covers the page and any subtree that
forces a scheme. See
[Colour schemes and themes](/themes#light-and-dark).

### The presets are renamed and redesigned

`cobalt` and `coral` are gone, replaced by `plain` and `playroom`. The
exports go with them:

```html
<!-- before -->
<link rel="stylesheet" href="dist/presets/cobalt.min.css">

<!-- after -->
<link rel="stylesheet" href="dist/presets/plain.min.css">
```

```js
// before
import "@cirthcss/cirth/presets/coral";

// after
import "@cirthcss/cirth/presets/playroom";
```

There is no drop-in equivalent of either old preset, and the new pair is
not a recolouring of the old one: they were redesigned around who they are
for (gh#86). `plain` is the conventional application baseline: reach for
it where you reached for `cobalt`. `playroom` is softer and more expressive
than `coral` was, with large radii, a rounded face and springy motion.

If you were depending on the exact colours of either, the honest migration
is to copy the values you cared about out of the old file and set them
yourself, which is now a much shorter list than it used to be, since the
accent's hover, focus and underline derive from `--cirth-primary`.

### `.outline` buttons have a surface now

An outline button used to be transparent. It paints `--cirth-canvas`, the
page surface, and tints it on hover. Nothing changes where one sits on the
page, which is most places, but on a card, a coloured band or a header it
used to show the backdrop through and now does not.

If transparent was what you wanted, that is `.ghost`: no surface, no
border, and a hover that tints its background with its own colour group.
It is the right variant for an icon button in a header or a toolbar, and it
is what this documentation site's own theme toggle uses.

```html
<!-- a quiet button that keeps a surface -->
<button type="button" class="outline">Cancel</button>

<!-- a quiet button that has none -->
<button type="button" class="ghost">Dismiss</button>
```

One related fix: `[type="reset"].outline` used to come out with the
secondary colours whether or not it asked for them. It takes the primary
group now, and `.outline.secondary` still gets secondary.

### Form fields answer the pointer

`input`, `select` and `textarea` had no `:hover` at all. They do now: the
border moves toward the field's own ink, which is deliberately not the
focus treatment. Nothing to change unless you were relying on a field
looking identical whether or not the pointer was over it; `[readonly]` and
`[aria-invalid]` fields are left alone.

### While you are here

Neither of these is breaking, but both change what you have to write:

* **The accent is an input.** Setting `--cirth-primary` now retunes the
  background, hover, focus and underline tint with it. If you were setting
  all of them to keep them in step, you can delete every line but the first,
  unless you meant them to diverge, in which case they still do.
* **Status colors exist.** `--cirth-error`, `--cirth-success` and
  `--cirth-warning` drive the validation borders, the meter readings, the
  `<ins>`/`<del>` inks and status surfaces. Retuning a status treatment used
  to mean finding each consumer; now it is one token per family. `<mark>`
  follows `--cirth-primary` instead: relevance no longer borrows the warning
  family.
* **`--cirth-canvas` is new**: the page surface as a value of its own.
  `--cirth-background-color` is the slot components paint through: a
  button rebinds it to its own fill, so it was never a reliable way to
  refer to *the page*. It defaults to `--cirth-canvas` now. If you set the
  page colour, set the canvas; if you were setting
  `--cirth-background-color` at `:root`, it still works, but anything
  tinting toward the page will follow the canvas instead.
* **`--cirth-size-*` and `--cirth-outline-width-*` are gone**, both exact
  duplicates of scales that remain. Use `--cirth-space-*` for spacing,
  `--cirth-font-size-md` where the old `--cirth-size-4` stood in for the
  base text size, and `--cirth-border-width-*` for stroke widths.

## To v0.11.0, from v0.10.x

Three removals. All three replace CSS that could not do its job with
platform features that can, so in each case there is less to write, not
more.

### `[data-tooltip]` is gone

The attribute renders nothing now. Markup that uses it keeps working as
ordinary content, but the tooltip text, which lived inside the attribute,
is not displayed at all.

It was removed because it could never be accessible: the message was drawn
with `content: attr()` on a pseudo-element, which is not reliably exposed
to assistive technology, cannot be referenced with `aria-describedby`, does
not render at all on replaced elements like `<input>`, and cannot be made
dismissible without JavaScript. It looked like a tooltip to sighted mouse
users and was invisible to everyone else.

```html
<!-- before -->
<button data-tooltip="Saved to your library">Save</button>

<!-- after -->
<button type="button" popovertarget="save-hint" aria-describedby="save-hint">
  Save
</button>
<span id="save-hint" popover>Saved to your library.</span>
```

The message is now a real element with a real id, so `aria-describedby`
reaches it even while it is closed. See [Popover](/components/popover),
and note that it opens on activation rather than hover, which is a
deliberate difference and not a limitation to work around.

If the text is essential, put it in the page instead. A popover is
supplementary by design.

### The modal's JavaScript hooks are gone

`.modal-is-open`, `.modal-is-opening`, `.modal-is-closing` and
`--cirth-scrollbar-width` no longer exist. A script that still toggles
those classes keeps working: they simply do nothing, so nothing breaks
on upgrade. What changes is that you can delete that code:

```js
// before
dialog.showModal();
document.documentElement.classList.add("modal-is-open", "modal-is-opening");
document.documentElement.style.setProperty(
  "--cirth-scrollbar-width",
  `${window.innerWidth - document.documentElement.clientWidth}px`,
);

// after
dialog.showModal();
```

The page stops scrolling on its own, and the dialog animates itself in.
[Modal](/components/modal) has the detail, including the one thing that
did not survive: the closing animation now runs only in Chromium, because
animating an element *out* of the top layer needs a property no other
engine ships yet.

### A `:root` override of a color token now applies

This one breaks by starting to work. Overriding a color from `:root` used
to do nothing: the scheme roots outweighed it, whatever the loading order.
An override written, found ineffective and left in the codebase therefore
takes effect on upgrade.

```css
:root {
  --cirth-primary: #2563eb; /* ignored before v0.11, applied now */
}
```

Search your stylesheets for `--cirth-` before upgrading. Two
things to know: a bare `:root` override now applies to **both** color
schemes, and anything written against the old workaround
(`:root:not([data-theme="dark"])`, `[data-theme="dark"]`) is more specific
and keeps winning. [Colour schemes and themes](/themes#light-and-dark)
covers overriding one scheme at a time.

### The browser floor moved

To Chrome 123, Firefox 130, Safari 18.2, roughly 78% of global browser
usage, up from the previous line's floor but no longer covering Safari
17.x and older. The features the removals above depend on (`popover`,
`@starting-style`, `scrollbar-gutter`, `:has()`) are why.

If you support older browsers, stay on the `up to v0.10.0` line: it is
still published, still documented, and `0.10.0` remains installable.

```sh
npm install @cirthcss/cirth@0.10.0
```
