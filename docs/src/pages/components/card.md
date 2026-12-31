---
layout: docs.njk
description: Show self-contained content as a card with article, or give another element the card frame with .card, with optional header and footer bands, or make a whole card one link.
---

# Card

Use `<article>` for self-contained content, such as a release, a product, a
message or a report summary. Cirth displays it as a card.

For other content, add `.card` to the element that fits the content. The
`.card` class is available in class-enabled builds.

{% demo "card", "narrow" %}

Usually the heading goes in the card's body, above its text. A card can
also have a **band**: a direct `header` or `footer`
that Cirth draws across the full width of the card, on its own background.
Bands are optional. They work only when the `header` or `footer` is a
direct child of the card.

The `footer` of this example holds only buttons, so Cirth places them on
one line without a class. Each button keeps its own width. The gap is 8px
by default, and the buttons wrap with the same gap when the card is
narrow. [Footer commands](#footer-commands) gives the details.

## Choosing the element

Choose the element for what the content is, not for how it looks. Cirth
draws the card on `article`, and in class-enabled builds on any element with
`.card`. Both give the same result and the same weight in the cascade.

| The content is | Write |
| --- | --- |
| A self-contained item: a release, a product, a post in a list | `<article>` |
| A titled part of a page, such as a settings form or a sign-in panel | `<section class="card">` |
| A dialog's panel with a header and a footer | `<dialog><section class="card">` ([Dialog](/components/modal)) |
| A box without a header or footer, where no element fits better | `<div class="card">` |
| A data table with its title, filters and pager | `<section class="card">` with the table as its body ([below](#a-table-as-the-body)) |

The element also decides what a band means to assistive technology. A
[`header`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/header)
or a
[`footer`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/footer)
is a page **landmark** (the page's banner or its content information),
which screen-reader users can jump to, unless it is inside `article`,
`section`, `aside`, `nav` or `main`. Inside an `article` or a `section`, the
bands stay part of the card. A `section` without an accessible name is not
announced as a separate region, so `section.card` keeps its bands without
adding a landmark. (The accessible name is the text that a screen reader
announces for an element.)

Cirth also draws bands on `div.card`. Use `div.card` for a box without a
header or footer: when the `div` is not inside `main` or one of the elements
above, a `header` or `footer` in it becomes a page landmark.

The classless builds have no classes, so there `article` is the only card.
A classless page has no CSS-only way to frame content that is not
self-contained. This is a declared limit.

## Behavior

Cirth gives the card a raised surface, a radius, padding and a shadow; its
border (`--cirth-card-border-color`) is transparent by default and restored
in flat presets, increased contrast and forced colours. The padding is
`--cirth-space-4` (16px) on all sides by default.
Cirth also sets `--cirth-surface` to the card's background, so a field
inside the card uses the card's surface unless `--cirth-form-element-background-color`
is set.

A band reaches across the card's padding and uses
`--cirth-card-sectioning-background-color`. A header band joins its title
to the body without a dividing line. A footer band has a top border slot
(`--cirth-card-border-color`, visible in bordered presets, increased
contrast and forced colours) above the closing information or actions. Both
bands keep the body's horizontal padding and use three quarters of its
vertical padding: 12px by default. Headings in a band have less space above
them. The
spacing between other elements and the card's shadow do not change.

In a [grid](#cards-in-a-grid), the cards of a row have the same height, and
a card with a footer keeps the footer on its bottom edge.

To make a whole card lead to one place, make the card the link: see
[A card that is one link](#a-card-that-is-one-link). A card with several
actions keeps them as separate links and buttons in its content.

## A card that is one link

When the whole card leads to one destination, put `.card` on an `<a>` with
an `href`. The `.card` class is available in class-enabled builds.

{% demo "card-link", "narrow" %}

The card is still a native
[link](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a):
Enter follows it, and the browser shows its address and can open it in a
new tab. Cirth draws it as a card on its own line, in the card's text
colour and without the link underline. When the pointer is over it, its
edge takes the stronger colour of a control's edge; while it is pressed,
its surface takes one step of the text colour, darker in the light scheme
and lighter in the dark one. Keyboard focus draws the ring that every
control draws. When the reader has not asked for reduced motion, the press
also moves the card down by 0.5px (`--cirth-control-press-offset`). In
forced colours mode the edge takes the system's link colour, under the
pointer as well; the browser removes the press shade there, and the 0.5px
movement remains when motion is allowed.

At rest a card link looks like any other card, so say in its content that
it leads somewhere: a destination as its heading, and a phrase such as
"Learn more" at its end. Everything in the link becomes its accessible
name, so make each heading specific: cards that share a description and
"Learn more" are told apart by their headings. Hide a decorative arrow from
assistive technology with `aria-hidden="true"`.

Do not put a button, a field or another link inside a card link: HTML does
not allow interactive content inside `<a>`. A card with more than one action
stays an `article`, or another element with `.card`, with each action as
its own link or button. A [grid](#cards-in-a-grid) gives the cards of a row
the same height; Cirth does not align a "Learn more" line on their bottom
edge, your page's CSS does.

## Common compositions

Each example below is ordinary HTML with Cirth's public classes. None of
them needs its own stylesheet, a `style` attribute or a token override.
Copy the full HTML, replace the example's image and links with yours, and
the card looks as it does here.

### Title, description and link

The simplest card: a heading, a paragraph and a link to read more. It needs
no band, because no part of the card is a separate section.

{% demo "card-text", "narrow" %}

### Media, title, description and metadata

Put the image in a `figure` in a direct `header`, then the heading and the
description after the header. When the header holds only that figure, and
the figure holds the `img` or `picture` directly, Cirth shows the image at
the card's edges, with its top corners following the card's corners. A
bare image in the header, such as a logo, keeps the band around it. A
figure in the body keeps the card's padding, like the text.

Put metadata, such as a category or a duration, in a `small` inside a
paragraph of its own, after the description or before the heading. The
heading link uses Cirth's public `contrast` class.

{% demo "card-catalog", "narrow" %}

### A form

A form card is a titled part of a settings page, not a self-contained item,
so it is a `section.card`. Its header band names the form and has a
sentence that says what the settings change. Each help text is under its
field and is linked to it with `aria-describedby`. Related checkboxes are in
one `fieldset`. The submit button belongs to the form, so the actions are at
the end of the form, not in the card's footer: a line of actions holds the
primary action and a secondary one.

{% demo "card-form", "narrow" %}

### When a card has bands

Use a band for a part of the card that a reader would name. In the first
example, the footer holds the decision that the card exists for. A header
band suits an image shown at the card's edges, as above, or a title that
comes with something of its own: a sentence that explains a form, a status
or controls.

A heading alone does not need a band. In the body, the heading stays close
to its text; a band would double the space between them in the light
scheme. Use the heading
level that fits the page's outline. The examples use `h3` because they are
under an `h2` of this page.

## Where metadata and actions go

| Content | Place | Why |
| --- | --- | --- |
| Category, date, duration, author | `<p><small>…</small></p>` in the body, before the heading or after the description | It is secondary information. A band for one line would take about a fifth of a media card's height |
| A link to read more | A paragraph in the body | It belongs to the text before it |
| A form's submit and reset buttons | A [line of actions](/layout/actions) at the end of the form | They submit the form, so they stay inside it |
| Actions for the whole card, an operational state | A direct `footer`; a footer of commands only lays them out in a line without a class | The band ends the card and keeps the decision apart from the content |
| A title with an image, a status or controls of its own | A direct `header` | The band groups what introduces the card |

Do not add metadata to the end of the description's sentence. In
"autumn. Journal · 4 min read", the metadata reads as part of the sentence.

## Actions

Buttons have no margin of their own. The element that holds them sets how
they are placed:

| Arrangement | Markup | Result |
| --- | --- | --- |
| Natural width | A `<footer>` of commands, or `<div class="actions">` anywhere else | Each button is as wide as its label, 8px from the next by default. When a line is full, the next button starts a new line 8px below. On a 309px card at default application density, a single-line footer band is about 61px tall |
| Equal width | `<p class="row">` | Each button starts at 12rem and grows. Two buttons share a line at equal widths when the row has room for both, plus the gap between them (16px by default) |
| Stacked | The same row, narrower than two 12rem buttons and the gap | One full-width button on each line, 16px apart by default. On a 309px card at default application density, a two-button footer band is about 113px tall |

Put one primary button first, then a secondary one. For a third, quieter
action, use a `ghost` button or a link. Use `.row` only when the actions
should fill their line, such as a single full-width call to action on a
phone. A [group](/components/group) is different: it joins a field and its
button into one control. Buttons written directly in a paragraph, without a
class, have no space between their lines when they wrap.

### Footer commands

When a card's direct `footer` holds only commands, Cirth places them on a
line without a class. Commands are buttons, `input` elements of type
`submit`, `reset` or `button`, links with an `href`, and forms that hold only
commands. The commands start at the beginning of the line (the left in
left-to-right text), in document order, 8px apart in both directions by
default. A link is as tall as a button, so it is an ordinary target beside
the buttons. A form of commands, such as a delete button with a hidden
input that holds the item's id, is laid out the same way inside. Elements
that are not normally shown do not change the layout: hidden inputs,
`template`, `script`, `style`, elements with `hidden`, and `dialog` and
`popover` elements. A footer with a single button needs nothing more.

A footer that also holds text, metadata such as a `small`, a field, a `nav`
or a layout of its own keeps the normal block flow. CSS cannot detect text
written directly in the footer, outside any element, so put that text in a
paragraph. A [dialog's](/components/modal) footer keeps its own layout, at
the end of the band. `.actions` still works on a footer or inside one, and
it is the class for a line of actions anywhere else.

## Cards in a grid

Place several cards in a [grid](/layout/grid), a class of the class-enabled
builds. The cards of a row have the same height. A card with a direct
`footer` puts the footer on its bottom edge, so the cards of a row end on
the same line, and any extra height is between the content and the
footer. A card without a footer keeps its content at the top, and the extra
height is below it. In this example, when the cards share a row, their
actions are at the same height, although their texts have different
lengths.

{% demo "card-grid" %}

How much extra height a card has depends on its content and on the number
of columns the grid has at that width. Keep the cards of one collection
similar in length and structure: all with a footer, or none, so their extra
height is in the same place.

To let every card keep the height of its own content, align the grid's
items to the start in your application CSS:

```css
.grid { align-items: start; }
```

A card with a footer places its children in a column. Text or a link
written directly in the card, without a paragraph around it, takes a line
of its own. A button or an image that is a direct child becomes as wide as
the card (an image with only a `height` attribute is stretched). Put them in
a `p` or a `figure`, as the examples on this page do. To keep the ordinary
block flow in such a card, add this to your application CSS; its footer
then ends where its content ends:

```css
.grid > :is(article, .card) { display: block; }
```

## A table as the body

A card whose body is one table does not need padding of its own, because
the cells already inset their text. When the only children of a card that
the browser renders are an optional `header`, one table (or one `<figure>`
with a table and optional `<figcaption>`, or one `.overflow-auto` region
that holds only the table) and an optional `footer`, Cirth removes the
card's padding.
The rows reach from one inner edge to the other. The header, the footer and
a caption start their text where the cells do, and the footer's border is
the only line under the last row.

{% demo "table-card" %}

- **What qualifies.** The table, or its region, is a direct child, with at
  most a direct `header` before it and a direct `footer` after it. Elements
  that are not normally shown do not count: the same list as in
  [Footer commands](#footer-commands). Any other element beside the table
  keeps the ordinary padded card, even when it is visually hidden, such as
  an introductory paragraph or a `.sr-only` note. Move that text
  into the header or the footer, or give the table a card of its own.
- **One name.** The header's heading names the table and its region with
  `aria-labelledby`, so no caption repeats it. If you keep a caption, Cirth
  insets it like the cells.
- **Corners.** Nothing is clipped, so focus rings stay whole. Where a row
  meets a rounded corner of the card (when there is no header or no footer),
  its corner cells take the card's inner radius, so a striped or selected
  row follows the edge.
- **Which element.** Use `article` when the table is self-contained
  content, and `section.card` or `div.card` otherwise. The classless builds
  recognize an `article` with a direct table or with a `<figure>` holding
  a table (and optional `<figcaption>`); `.card` and `.overflow-auto` need
  a class-enabled build.
- **Bands.** The header and the footer keep their vertical padding and
  their background, and take the cells' horizontal padding (16px by
  default), so the title, the first column
  and the footer's text start on one line. A band with a title and a filter, or
  with a count and a pager, is a [`.toolbar`](/layout/toolbar). A `nav` in a
  band wraps instead of extending past the card.

This is the container for a data table with its title, filter and pager.
[A data table in a card](/content/table#a-data-table-in-a-card) shows the
whole composition, and `.numeric` aligns its number columns.

## A flush card

For a source panel or a specimen whose children have their own padding, set
the card's spacing tokens to zero:

```html
<article style="
  --cirth-block-spacing-horizontal: 0px;
  --cirth-block-spacing-vertical: 0px;
  --cirth-card-sectioning-background-color: transparent;
  --cirth-card-box-shadow: 0 0 0 transparent;
">
  <header style="padding: var(--cirth-space-3)">Source</header>
  <pre><code>const ready = true;</code></pre>
</article>
```

The card keeps its border, radius and surface. The children add the inner
spacing they need.

### Change the tokens, not the padding

Change `--cirth-block-spacing-horizontal` and
`--cirth-block-spacing-vertical` instead of setting `padding: 0` on the
article. Cirth calculates the bands' negative margins (the margins that pull
them across the card's padding) from those tokens, so the bands reach the
card's edges only when the tokens match the padding. If
you set the padding directly, the bands extend past the card or stop short
of its edges.

## Accessibility

- Use `article` only when its content makes sense on its own.
- Give repeated cards headings, so readers can scan the cards and move
  between them.
- Make action labels specific to their card. Several "Open" buttons are
  hard to tell apart out of context.
- Do not put buttons, fields or other links inside a card link, or inside a
  link that wraps a card.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-card-background-color` | Card surface |
| `--cirth-card-border-color` | Outer border and the footer's border |
| `--cirth-card-border-radius` | Card radius |
| `--cirth-card-box-shadow` | Card shadow |
| `--cirth-card-sectioning-background-color` | Header and footer bands |
| `--cirth-block-spacing-horizontal`, `--cirth-block-spacing-vertical` | Card padding, and how far the bands reach |

## Common mistakes

- Using `article` as a general wrapper only to get the card style.
- Nesting the header inside another element, so it is not a direct child
  and does not get the band style.
- Setting the article's padding directly and leaving the spacing tokens
  unchanged.

## Related

- [Section](/layout/section)
- [Text and headings](/content/typography)
- [Customization](/customization)
