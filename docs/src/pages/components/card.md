---
layout: docs.njk
description: Present content as a Cirth card, on an article or on the element the content calls for with .card, with optional header and footer bands.
---

# Card

Cirth presents an `article` as a card. Use `article` for self-contained content
that could reasonably stand on its own, such as a release, product, message or
report summary.

{% demo "card", "narrow" %}

The heading names the card in its body, at the title size, so it reads apart
from the text under it. The `footer` holds the actions that close the card,
and `class="actions"` lays them out as a [line of actions](/layout/actions):
each button at its own width, 8px apart, wrapping 8px apart when the card is
too narrow. `header` and `footer` are optional; keep them as direct children
when you want Cirth's full-width section bands.

## Choosing the element

A card is a look; the element is what the content is. Cirth draws the card
on `article`, and in class-enabled builds on any element with `.card`, with
the same result and the same weight in the cascade.

| The content is | Write |
| --- | --- |
| A self-contained item: a release, a product, a post in a list | `<article>` |
| A titled part of a page, such as a settings form or a sign-in panel | `<section class="card">` |
| A dialog's panel with a header and a footer | `<dialog><section class="card">` ([Modal](/components/modal)) |
| A box without header or footer bands, where no element fits better | `<div class="card">` |
| A data table with its title, filters and pager | [`.table-frame`](/content/table#framed-data-table), not a card |

The bands matter: `header` and `footer` count as the page's banner and
contentinfo landmarks unless they sit inside `main`, an `article` or a
`section`. A `section` without a name adds nothing to the accessibility
tree, so `section.card` keeps the bands where they belong without
announcing a region. A `div.card` is a card without bands.

The classless builds have no classes, so there `article` is the only card.
A classless page that needs the frame around something that is not
self-contained has no CSS-only alternative; this is a declared limit.

## Behavior

Cirth gives the article a raised surface, container edge, radius, padding and
card shadow. Default padding is `--cirth-space-6` (24px) in both directions.
It rebinds `--cirth-surface`, so fields inside the card use the
card surface unless their own background token is set.

A direct `header` or `footer` extends across the card padding. Each uses
`--cirth-card-sectioning-background-color`. The header groups its title with
the body without an extra dividing line; the footer retains a separating
border before closing information or actions. Both bands use the same inline
inset as the body and 8px less vertical padding (16px by default, clamped at
zero). Heading spacing inside these bands is reduced to suit the compact
section. Global flow distances and the card's contact shadow are unchanged.

In a [grid](#cards-in-a-grid), cards share the height of their row, and a
card with a footer keeps that footer on its bottom edge.

HTML does not add card interaction. If the whole card should navigate, use a
clear link in its content rather than placing unrelated controls inside one
large link.

## Four compositions

Each example below is ordinary HTML and Cirth's public classes. None needs a
stylesheet of its own, a `style` attribute or a token override; copy the full
HTML, put your own image and links in place of the examples', and the card
looks as it does here.

### Title, description and link

The plainest card: a heading, one paragraph and a link that continues
reading. No band is needed, because nothing in the card is a separate section.

{% demo "card-text", "narrow" %}

### Media, title, description and metadata

Put the image in a `figure` in a direct `header`, and the heading and
description after it. A header that holds only that figure shows the image
at the card's edges, its top corners following the card's. A bare image in
the header, such as a logo, keeps the band around it, and a figure in the
body sits on the card's padding like the text.
Metadata such as a category or a duration is a `small` in a paragraph of its
own, after the description. The heading link uses Cirth's public `contrast`
class. The [Recipes catalog](/recipes/) uses the same anatomy, with a live,
scaled thumbnail in place of the image; the thumbnails and the filter are
site features and do not style the card itself.

{% demo "card-catalog", "narrow" %}

### A form

A form card is a titled part of a settings page, not a self-contained
item, so it is a `section.card`. It names its purpose in the header band,
with a sentence that says what the settings affect. Help text sits under its field and is linked with
`aria-describedby`; related checkboxes share a `fieldset`. The submit button
belongs to the form, so the actions close the form rather than the card: a
line of actions holds the primary action and a secondary one.

{% demo "card-form", "narrow" %}

### When a card has bands

A band is for a part of the card a reader would name. The footer of the
first example holds the decision the card exists for. A header band suits
an image shown at the card's edges, as above, or a title that carries
something of its own: a sentence that explains a form, a status, controls.
A heading alone does not need one: in the body it groups with its text,
while a band would double the space between them in light and read
differently in dark. Use the heading level that fits the page's outline;
the examples use `h3` because they sit under this page's `h2`.

## Where metadata and actions go

| Content | Place | Why |
| --- | --- | --- |
| Category, date, duration, author | `<p><small>…</small></p>` in the body, before the heading or after the description | Descriptive and secondary: a band would give one line about a fifth of a media card's height |
| A link that continues reading | A paragraph in the body | It belongs to the text it follows |
| A form's submit and reset | A [line of actions](/layout/actions) at the end of the form | They submit the form, so they stay inside it |
| Actions that act on the whole card, an operational state | A direct `footer`, with `class="actions"` when it holds only actions | The band closes the card and separates the decision from the content |
| A title with an image, a status or controls of its own | A direct `header` | The band groups what introduces the card |

Do not append metadata to the description's sentence: "autumn. Journal · 4
min read" reads as part of the sentence.

## Actions

Buttons carry no margin of their own; the block that holds them decides how
they sit together. Three arrangements, measured on a 309px card:

| Arrangement | Markup | Result |
| --- | --- | --- |
| Natural width | `<footer class="actions">` or `<div class="actions">` | Each button fits its label, 8px from the next; a line without room wraps 8px under the one above. The footer band is about 77px |
| Extended | `<p class="row">` | The buttons share the line at equal widths and wrap 16px apart; each starts from 12rem |
| Stacked | The same row, narrower than two of its 12rem bases | One full-width button per line, 16px apart; the band is about 137px |

Use `.actions` in a card: one primary button, then a secondary one, then a
`ghost` button or a link for a third, quieter action, in that order. Keep
`.row` for actions that should fill their line on purpose, such as a single
full-width call to action on a phone. A [group](/components/group) is
different: it joins a field and its button into one control. Buttons written
in a paragraph without a class wrap with no space between their lines.

## Cards in a grid

Place several cards in a [grid](/layout/grid). The cards of a row share its
height. A card with a direct `footer` puts the footer on its bottom edge, so
the cards of a row end on the same line and any spare height sits between
the content and the footer; a card without a footer keeps its content at
the top and the spare height below it. When the example's cards share a
row, their actions close each card at the same height, although their texts
differ in length.

{% demo "card-grid" %}

How much spare height a card shows depends on its content and on how many
columns the grid has at that width. Keep the cards of one collection
comparable in length and in anatomy: all with a footer, or none, so their
spare height sits in the same place.

To let every card keep the height of its own content instead, align the
grid's items to the start:

```css
.grid { align-items: start; }
```

A card with a footer lays out its children in a column. Text or a link
written straight into the article, without a paragraph around it, takes a
line of its own, and a button or an image that is a direct child is as wide
as the card (an image with only a `height` attribute is stretched): put them
in a `p` or a `figure`, as the examples on this page do. To keep the
ordinary flow in such a card, set `.grid > article { display: block; }`;
its footer then ends where its content ends, as it did before.

## A flush card

For a source panel or specimen whose children provide their own padding, set
the card spacing tokens to zero:

```html
<article style="
  --cirth-block-spacing-horizontal: 0;
  --cirth-block-spacing-vertical: 0;
  --cirth-card-sectioning-background-color: transparent;
  --cirth-card-box-shadow: none;
">
  <header style="padding: var(--cirth-space-3)">Source</header>
  <pre><code>const ready = true;</code></pre>
</article>
```

The card still supplies its frame, radius and surface. The children supply the
interior spacing they need.

### The knob is the token, not the padding

Change `--cirth-block-spacing-horizontal` and
`--cirth-block-spacing-vertical` instead of setting `padding: 0` directly on
the article. The header and footer bleed is calculated from those tokens. A
direct padding override would leave the calculated negative margins out of
step with the card edge.

## Accessibility

- Use `article` only when its contents form a meaningful independent unit.
- Give repeated cards headings so readers can scan and navigate them.
- Keep action labels specific to their card. Repeated "Open" buttons are hard
  to distinguish out of context.
- Do not make nested buttons or links part of one wrapping link.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-card-background-color` | Card surface |
| `--cirth-card-border-color` | Outer edge and footer separator |
| `--cirth-card-border-radius` | Card radius |
| `--cirth-card-box-shadow` | Card elevation |
| `--cirth-card-sectioning-background-color` | Header and footer bands |
| `--cirth-block-spacing-horizontal`, `--cirth-block-spacing-vertical` | Card padding and band bleed |

## Common mistakes

- Using `article` as a generic layout wrapper only to obtain the card style.
- Nesting the header, which prevents it from receiving the direct-child band
  style.
- Setting article padding directly while leaving the spacing tokens unchanged.

## Related

- [Section](/layout/section)
- [Typography](/content/typography)
- [Customization](/customization)
