---
layout: docs.njk
description: A passive label for a state or a category, primary by default, with secondary, success, warning and error variants.
---

# Badge

A badge is a short label that states something about what it sits next to:
a status, a category, a version. It is passive: it does not open, select
or dismiss anything. The text carries the meaning; the colour repeats it.

{% demo "badge" %}

`.badge` is primary. Add one modifier for the other variants:

| Markup | Use it for |
| --- | --- |
| `<span class="badge">` | A label in the product's accent: a plan, a highlighted item. It is quieter than a state in light, by design of its text contrast |
| `<span class="badge secondary">` | Metadata that repeats: tags, regions, versions. The quietest, and the right default for a list of many |
| `<span class="badge success">` | A finished or healthy state |
| `<span class="badge warning">` | A state that needs attention but is not a failure |
| `<span class="badge error">` | A failed or blocked state |

`.badge` is available only in class-enabled builds.

## In a card and a table

Put a state beside the title, not inside the heading: a badge in a heading
becomes part of the heading's name ("Billing worker Healthy"). Repeated
metadata takes the secondary variant, so the state stays the one
coloured label.

{% demo "badge-card" %}

In a table, a badge names the cell's state and the column heading gives it
context: see [States in cells](/content/table#states-in-cells). In a table
inside `.overflow-auto` a badge keeps one line and the table scrolls in its
region; elsewhere a long label wraps between words, never inside one.

## Behavior

- A pill in the meta type role (13px, medium weight) with a tinted fill
  and a quiet edge; 22px tall, inside the line of the text around it.
- The chip is the same on every surface: on the page, in a card, in a
  notice, in a table's heading row. Its fill is mixed from the raised
  level, not from the surface under it, so its text keeps 4.5:1 or more
  in every preset and scheme.
- No pill-shaped control exists in Cirth, so a badge never reads as a
  button. It has no hover, no pointer and no focus.
- In print it becomes an outlined label in the print ink.
- In forced colours the fill goes and the edge and text stay.

## Accessibility

A badge adds nothing to the accessibility tree: it is its text. That is
the point. A status that changes while the page is open is announced by
the region that reports the change (see [Messages](/components/notice)), not
by the badge. Do not add `role="status"`, a `title` or an `aria-label` to
a badge, and do not use colour alone: "Failed" in red says it twice,
a red dot says it to some readers only.

## What a badge is not

| You need | Use |
| --- | --- |
| A filter the reader turns on and off | A checkbox or radio with its label, or a button with `aria-pressed` |
| A value the reader can remove | Text with a real button that removes it, named for what it removes |
| A link | A link: a badge-shaped link mixes a control with a label |
| A count on a control | The number in the control's own text |

## Common mistakes

- Do not choose `mark`, `label`, `ins`, `del` or `i` to get a coloured
  word: each means something else. A `span` with the class is neutral.
- Do not colour every badge in a list. Secondary is for repeated
  metadata; save the families for states.
- Do not shorten a state to an icon inside a badge without text.

## Related pages

- [Messages](/components/notice): a message about the page or the task.
- [Table](/content/table#framed-data-table)
- [Colors: states](/colors#states)
