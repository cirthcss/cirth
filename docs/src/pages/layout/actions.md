---
layout: docs.njk
description: Lay out buttons and links at their own widths, in reading order, wrapping with the same 8px gap between lines as between actions.
---

# Actions

Use `.actions` for the buttons and links that close a form or a section, or
anywhere several separate commands need one line. Each one keeps the width
of its label. They share the line from its start, 8px apart by default, and
when a line is full the next command starts a new line 8px below. A card's
footer of commands and a dialog's footer already lay out their commands
this way without the class, and a single button needs no class at all.

{% demo "actions" %}

The class lays out its direct children; it does not change how they look.
Emphasis comes from the [button](/content/button) variants.

## Behavior

- A row that wraps, with a gap of half of `--cirth-spacing` in both
  directions (`calc(var(--cirth-spacing) * 0.5)`, 8px by default), the same
  as a dialog footer's.
- Direct children keep their own width and lose their margins. A long label
  wraps inside its button rather than leaving the line.
- A direct link that is not a button is as tall as a button (36px at the
  default text size, 44px wherever any coarse pointer exists) and centred
  with them, so a quiet "Cancel" link is still an ordinary target.
- The order is the document's: the first action in the markup is read
  first, reached first with Tab and drawn at the start of the line, also in
  right-to-left text. Cirth reverses nothing.
- `.actions` is an ordinary block of the page: after a paragraph or a field
  it has the same 16px of space above it as any other block, by default.
- On a `td` or `th` the class does nothing: `class="actions"` is a common
  name for a table's action column, and a cell has to stay a cell. Put the
  line inside the cell instead: `<td><div class="actions">…</div></td>`.

Put the class on a `div`: a line of buttons is not a paragraph. A card's
`footer` that holds only commands needs no class
([Card](/components/card#footer-commands)). A footer that also holds text
keeps the normal block flow, and a `div.actions` inside it lays out its
commands. A `p` with the class looks the same, but it tells assistive
technology that there is a paragraph where there is none, and adding
`role="group"` to the `p` only hides that mistake. Add `role="group"` with a
name only when the name says something that the buttons do not.

`.actions` is available only in class-enabled builds.

## In a form

The submit button and its alternatives belong to the form, so the line goes
inside it, after the last field.

{% demo "actions-form" %}

The first submit button in a form is the one Enter triggers, so put the
primary action first and give every other button `type="button"`. A reset
button clears the fields: label it "Reset" or "Discard", never "Cancel". A
way out that only leaves the page is a link.

## Hierarchy

| Place | Use | Why |
| --- | --- | --- |
| First | One default button | The action the reader most likely wants |
| Second | `.secondary` | A real alternative, with its own fill |
| Last | `.ghost` button or a link | A quieter action; a link when it only navigates |

Use one secondary style per line, and do not put a ghost button and a link
side by side: they look equally important.

## Aligned to the end

A dialog footer aligns its actions to the end of the band by itself. Elsewhere
the line starts where text starts, which keeps a form's actions under its
fields. To end a line on purpose:

```css
.checkout > .actions {
  justify-content: flex-end;
}
```

The order stays the document's, so the primary action ends up first in the
reading order but not at the far end. Keep end alignment for dialogs and
toolbars.

## Actions, row or group

| Need | Use |
| --- | --- |
| Actions at their own widths, wrapping with a gap | `.actions` |
| Actions that share a line at equal widths, or stack full width | [`.row`](/layout/row) |
| A field and its button as one control | [`.group`](/components/group) |

## Common mistakes

- Do not write buttons straight into a paragraph to space them: when the line
  wraps they touch.
- Do not use `.row` for a pair of short actions only to get a gap: it makes
  each as wide as half the line.
- Do not reorder actions with CSS `order`: tab order and reading order follow
  the markup.

## Related pages

- [Button](/content/button)
- [Row](/layout/row)
- [Card](/components/card)
- [Dialog](/components/modal)
