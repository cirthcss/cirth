---
layout: docs.njk
description: Lay out buttons and links at their own widths, in reading order, wrapping with the same 8px gap between lines as between actions.
---

# Actions

Use `.actions` for the buttons and links that close a form, a card or a
section. Each one keeps the width of its label; they share the line from the
start, 8px apart, and a line without room wraps 8px under the one above.

{% demo "actions" %}

The class lays out its direct children; it does not change how they look.
Emphasis comes from the [button](/content/button) variants.

## Behavior

- A flex row that wraps, with a gap of half the flow knob on both axes
  (`calc(var(--cirth-spacing) * 0.5)`, 8px by default), the same as a dialog
  footer's.
- Direct children keep their own width and lose their margins. A long label
  wraps inside its button rather than leaving the line.
- A direct link that is not a button is as tall as a button (44px) and
  centred with them, so a quiet "Cancel" link is still an ordinary target.
- Order is the document's: the first action in the markup is the first one
  read, reached by Tab and drawn at the start of the line, also right to
  left. Cirth reverses nothing.
- `.actions` is a block of the page's flow: after a paragraph or a field it
  takes the same 16px as any block.
- On a `td` or `th` the class does nothing: `class="actions"` is a common
  name for a table's action column, and a cell has to stay a cell. Put the
  line inside the cell instead: `<td><div class="actions">…</div></td>`.

Write the line on a `div`, or on the `footer` of a card when the footer
holds only actions: a row of buttons is not a paragraph. A `p` with the
class is still drawn the same way, but it tells assistive technology there
is a paragraph where there is none, and a `role="group"` on it only hides
that choice. Add `role="group"` with a name only when the name says
something the buttons do not.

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

Use one secondary treatment per line, and do not put a ghost button and a
link side by side: they read as the same weight.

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
- [Modal](/components/modal)
