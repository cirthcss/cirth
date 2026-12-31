---
layout: docs.njk
description: A passive label for a state or a category, primary by default, with secondary, success, warning and error variants.
---

# Badge

Use a badge for a short label about the content next to it: a status, a
category, a version. A badge is not a control: it does not open, select or
dismiss anything. The text gives the meaning; the colour repeats it.

{% demo "badge" %}

`.badge` is primary. Add one modifier for the other variants:

| Markup | Use it for |
| --- | --- |
| `<span class="badge">` | A label in the product's accent colour: a plan, a highlighted item. In the light scheme it is quieter than a state badge, because its text contrast is lower by design |
| `<span class="badge secondary">` | Metadata that repeats: tags, regions, versions. The quietest, and the right default for a list of many |
| `<span class="badge success">` | A finished or healthy state |
| `<span class="badge warning">` | A state that needs attention but is not a failure |
| `<span class="badge error">` | A failed or blocked state |

`.badge` is available only in class-enabled builds.

## In a card and a table

Put a state badge beside the title, not inside the heading: a badge in a
heading becomes part of the heading's name ("Billing worker Healthy"). Use
the secondary variant for repeated metadata, so the state is the only
coloured label.

{% demo "badge-card" %}

In a table, a badge names the cell's state and the column heading gives it
context: see [States in cells](/content/table#states-in-cells). In a table
inside `.overflow-auto`, a badge stays on one line and the table scrolls in
its region. Elsewhere, a long label wraps between words, never inside a
word.

## Behavior

- A rounded label in the meta type style (12px, medium weight), with a
  tinted fill and a light border, 20px tall, inside the line of the text
  around it, so it does not open the line.
- Its fill is the family's colour mixed into the surface beneath it: the
  page, a card, a dialog, a selected or a striped row. It blends into each
  and keeps its hue, and its text keeps a contrast of 4.5:1 or more in
  every preset and scheme.
- A badge is passive: it has no hover style, no pointer cursor and no focus.
  In the default theme, buttons take `--cirth-border-radius` while badges
  take `--cirth-radius-pill`; in the Material preset, buttons are pill-shaped
  and badges are compact 8px chips so the two remain distinct.
- In print it becomes an outlined label in the print text colour.
- In forced colours the fill disappears; the border and the text stay.

## Accessibility

A badge adds nothing to the accessibility tree except its text, on purpose.
When a status changes while the page is open, the region that reports the
change announces it (see [Notices](/components/notice)), not the badge. Do
not add `role="status"`, a `title` or an `aria-label` to a badge. Do not use
colour alone: the word "Failed" in red gives the state twice, while a red
dot gives it only to readers who can see and tell the colour.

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

- [Notices](/components/notice): a message about the page or the task.
- [Table](/content/table#a-data-table-in-a-card)
- [Colors: states](/colors#states)
