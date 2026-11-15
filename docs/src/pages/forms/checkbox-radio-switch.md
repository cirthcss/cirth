---
layout: docs.njk
description: Use native checkboxes, radio groups, switches and segmented choices with Cirth.
---

# Checkbox, radio and switch

Use a checkbox for an independent yes-or-no choice and radios for one choice
from a set. Add `role="switch"` to a checkbox when it represents a setting
that takes effect as soon as it is toggled.

{% demo "checkbox-radio-switch" %}

The shared radio `name` makes the two delivery controls one native group, so
selecting either one clears the other. Each `value` is the text submitted for
that choice. An unchecked checkbox is normally omitted from form data, so the
application must decide how to interpret its absence.

## The mark

Cirth redraws checkboxes and radios and keeps their native behavior. The
24px input box is the pointer target, with a smaller visible mark inside it.
A label that begins with a checkbox or radio has a hanging indent, so
wrapped text lines up with the first word, not with the mark.

A click on the label still operates the control. If your CSS changes that
label to `display: flex` or `grid`, reset its `padding-inline-start` and
`text-indent`, because a flex or grid layout does not need the hanging
indent.

## States

- A checked checkbox uses the primary surface and displays the check icon.
- The `indeterminate` state displays a dash. It is a JavaScript property, not
  an HTML attribute, and does not change the submitted value by itself.
- A checked radio uses the primary surface and a visible dot, so selection is
  not conveyed by colour alone.
- Pointer hover changes the border or the checked fill. Focus draws the same
  ring as on other controls. Radios use the focus state needed to keep arrow-key navigation
  visible across supported browsers.
- A disabled choice uses the disabled surface, edge and text treatment.
- A switch has a rounded track and a thumb that moves to the side of its
  state. With `role="switch"`, assistive technology announces the state as
  on or off; the form control is still a checkbox.
- In forced colours mode, the switch's thumb can take the colour of its
  track, so the switch may not show its state there. This is a current
  limit of Cirth: show the result near the switch, in visible text or with
  another cue that does not depend on colour.
- `aria-invalid="true"` and `aria-invalid="false"` use the shared validation
  colours. See [Validation and states](/forms/validation).

## Grouping choices

Wrap related radios in a `fieldset` and put the question in its `legend`.
The browser passes that group to assistive technology, and the shared
`name` makes only one radio selectable. A related set of checkboxes can use the
same structure even though each checkbox remains independent.

The browser does more for radios than drawing them:

- Radios with the same `name` in the same form are one group: checking one
  unchecks the others, and only the checked one's `value` is submitted.
- `required` on any member makes a choice in the whole group required.
  Native validation then stops a submission with nothing chosen.
- The group is one tab stop; the arrow keys move between its members and
  check them. Safari, by default, moves Tab only between text fields and
  reaches radios with Option+Tab, or with "Press Tab to highlight each
  item" turned on. A radio cannot be unchecked by clicking it again.
- With nothing `checked`, nothing is submitted for the group: check a
  sensible default when there is one.

These are HTML rules, not advice from a component library, and they hold
in every Cirth build. See MDN on
[`<input type="radio">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/radio)
and [`<fieldset>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/fieldset).
For a group's error, see [Form errors](/patterns/form-errors).

## Segmented choice

The class-based builds can draw a compact radio group as joined segments. The
markup stays a real fieldset with labelled radios:

{% demo "segmented" %}

The inputs still work with the keyboard, with form submission and with
assistive technology. The arrow keys move through the radio group, and the
focus ring appears around the active segment. The classless builds do not
include `.segmented`; there the fieldset is an ordinary radio group.

A segmented group is one row or one column; it never wraps onto several
lines. It stays a row, with its four outer corners rounded, while it has at
least 6.5rem of width for each option, or 7.5rem for each from four options
(19.5rem for three options, 37.5rem for five). When it is narrower, the
options stack in one column of equal segments, with the first segment's top
corners and the last segment's bottom corners rounded.

The group's own width decides, so the same markup is a row on a wide page
and a column in a narrow card or on a phone. The group is as wide as its
container. In a flex row or a table cell, where nothing gives it a width, it
stays a row as wide as that threshold, so put a table that holds one in
`.overflow-auto`. The threshold assumes short labels: when the group is wider
than its threshold, a long label wraps between its words inside its
segment. For many options or
long labels, prefer a column of radios or a `select`.

## Accessibility

- Keep meaningful text in each label. The fieldset legend names the overall
  question; it does not replace each choice label.
- Use a switch only for an immediate setting. Use a checkbox for a choice that
  is collected and applied when a form is submitted.
- Do not hide native radio inputs to build a segmented control. The Cirth
  pattern deliberately leaves them operable.
- If the switch thumb colour is customised, preserve at least 3:1 contrast
  against both track states.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-primary-surface`, `--cirth-primary-border` | Checked fill and edge |
| `--cirth-icon-checkbox`, `--cirth-icon-minus` | Checkbox marks |
| `--cirth-switch-background-color` | Off track |
| `--cirth-switch-checked-background-color` | On track |
| `--cirth-switch-color` | Switch thumb |

## Common mistakes

- Giving each radio a different `name`, which allows several choices at once.
- Omitting radio values, which submits the browser default instead of a useful
  application value.
- Using a switch for a choice that has no effect until form submission.
- Styling a non-input element as a checkbox instead of using the native
  control.

## Related

- [Forms](/forms/), for labels, fieldsets and legends.
- [Select](/forms/select), for a longer single-choice list.
