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

Cirth redraws checkboxes and radios while keeping their native input behavior.
The 24px input box is the pointer target. A smaller visible mark sits inside
it. Labels that begin with a checkbox or radio use a hanging indent, so wrapped
text aligns with the first word instead of the mark.

The label remains part of the clickable target. If custom CSS changes that
label to `display: flex` or `grid`, reset its `padding-inline-start` and
`text-indent` because a flex or grid layout does not need the hanging indent.

## States

- A checked checkbox uses the primary surface and displays the check icon.
- The `indeterminate` state displays a dash. It is a JavaScript property, not
  an HTML attribute, and does not change the submitted value by itself.
- A checked radio uses the primary surface and a visible dot, so selection is
  not conveyed by colour alone.
- Pointer hover changes the edge or active surface. Focus draws the shared
  control ring. Radios use the focus state needed to keep arrow-key navigation
  visible across supported browsers.
- A disabled choice uses the disabled surface, edge and text treatment.
- A switch uses a pill track and moving thumb. `role="switch"` changes the
  announced state to on or off; the underlying form control remains a
  checkbox.
- `aria-invalid="true"` and `aria-invalid="false"` use the shared validation
  colours. See [Validation and states](/forms/validation).

## Grouping choices

Wrap related radios in a `fieldset` and put the question in its `legend`.
The browser exposes that group relationship to assistive technology and uses
the common `name` for single selection. A related set of checkboxes can use the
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

The inputs stay available to keyboards, form submission and assistive
technology. Arrow keys move through the radio group, and focus appears around
the active segment. `.segmented` is not emitted by classless builds; there the
fieldset remains an ordinary radio group.

A segmented group is one row or one column, never a line that wraps. It
stays a row, its four outer corners rounded, while it is at least 6.5rem wide
per option, 7.5rem from four options (19.5rem for three, 37.5rem for five);
narrower, the options
stack in one column of equal segments, the first one's top corners and the
last one's bottom corners rounded. The group's own width decides, so the
same markup is a row on a wide page and a column in a narrow card or on a
phone. The group is as wide as its container; in a flex row or a table cell,
where nothing gives it a width, it keeps a row as wide as that threshold,
so wrap a table that holds one in `.overflow-auto`. The threshold assumes
short labels: above it, a long label wraps between its words inside its
segment. For many options or long labels, prefer a column of radios or a
`select`.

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
