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
20px input box frames a 16px visible mark, inside a 24px label target (44px
wherever any coarse pointer exists).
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
  not conveyed by colour alone. Inside `.segmented` the radio is transparent
  and the option shows the choice ([Segmented choice](#segmented-choice)).
- Pointer hover changes the border or the checked fill. Focus draws the same
  ring as on other controls. Radios use the focus state needed to keep arrow-key navigation
  visible across supported browsers.
- A disabled choice uses the disabled surface, edge and text treatment.
- A switch has a rounded track and a thumb at the start when it is off and
  at the end when it is on. With `role="switch"`, assistive technology
  announces the state as on or off; the form control is still a checkbox.
  The thumb slides with the theme's transition (`--cirth-transition`) only
  when the reader has not asked for reduced motion; otherwise it is at its
  end at once. Its side follows the element's text direction (`:dir(rtl)`
  puts "on" at the left).
- In forced colours mode (such as a Windows contrast theme), the switch
  keeps system colours: off is an outlined track with a filled thumb at the
  start, on is a filled track with its thumb at the end, and a disabled
  switch uses the system's grey (`GrayText`) in either state. A checked
  and disabled checkbox or radio keeps its mark there, in the same grey.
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

Give switches a group of their own. A switch is a setting that takes
effect at once, and a checkbox is a choice the form submits, so a reader
should not have to tell them apart within one question. A switch is also
wider than a checkbox: in one group, the switch's label starts further
along the line than the checkbox labels around it.

## Segmented choice

The class-enabled builds can draw a short radio group as a segmented choice:
add `.segmented` to the fieldset. The markup stays a real fieldset with a
legend and labelled radios:

{% demo "segmented" %}

Cirth draws the options as one recessed track, below the legend, and the
chosen option as a raised surface with an edge, in the strong text colour.
Each option is at least 36px tall (44px wherever any coarse pointer exists),
so the track stands as tall as a button
or a field beside it; an option whose label wraps is taller. The radios are
still there: each one covers its option and is transparent (`opacity: 0`),
so a click anywhere on the option chooses it and a screen magnifier follows
the whole option.

The inputs work with the keyboard, with form submission and with assistive
technology as any radio group does. The arrow keys move through the group
and choose; the focus ring goes around the option, outside its surface, so
focus and choice are two different shapes. A disabled option takes the
disabled text colour. A validity state on the radios shows on the option:
`aria-invalid="true"`, or a required group left empty after a submit
attempt (`:user-invalid`), gives the track and the chosen surface the error
edge and the focus ring the error colour; `aria-invalid="false"` gives them
the valid colours. Put `aria-invalid` on the radios, not on the fieldset,
and associate a message with the group: the colour is not the message. In
forced colours mode the chosen surface takes a
wider edge in the system's selection colour, and on paper it keeps its
edge. The classless builds do not include `.segmented`; there the fieldset
is an ordinary radio group.

In browsers that support CSS anchor positioning (`anchor-scope: all`), a
single raised glider slides from the previous choice to the newly checked
option over `--cirth-motion-glide` (280ms) with `--cirth-ease-enter` when
motion is allowed (animated in Chromium and WebKit, positioned directly in
Firefox). Elsewhere, each option fades its own surface over
`--cirth-transition`. Under `prefers-reduced-motion: reduce`, the chosen
option updates immediately without travel.

A segmented group is one row or one column; it never wraps onto several
lines. It stays a row, its track rounded at both ends, while it has at
least 80px of width per option for two or three options, and 88px per
option from four: 240px for three options, 440px for five. More than eight
options count as eight (704px). These are the widths at the default 14px
text; they follow the group's text, so in the
[editorial layer](/editorial), at 16px, they are a seventh larger. This
width is the group's threshold. When
the group is narrower, the options stack in one column, each as wide as the
widest, the track rounded at the top and at the bottom. To hide an option,
put `hidden` on its label (not `hidden="until-found"`, which keeps its box):
the track then ends at the options that are shown, and only those count
toward the threshold.

The group's own width decides, so the same markup is a row on a wide page
and can be a column in a narrow card or on a phone. In a block the group is
as wide as its container. In a flex row or a table cell, where nothing gives
it a width, its width is the threshold when the row has room, and a
narrower flex row makes it a column. In a line of actions (not a
`td.actions` cell) or a toolbar the options share that width, so the next
item follows at the line's gap; in another flex row they keep their own
widths, and space can remain after the last one. When a line of actions or
a toolbar is narrower than the group and the next item together, as on
most phones, the group takes a line of its own: three options stay a row
at their threshold, and four or more become a column as wide as the line.
In a table cell the threshold is also the cell's minimum width and can
widen the table, so put the table in `.overflow-auto`.

In a line of actions or a toolbar, give the group a visually hidden legend
(`class="sr-only"`) when the line's visible text already names the choice:
the line centres its items, and a visible legend above the track moves the
track lower than the button beside it, out of line with it. When nothing
else on the line names the choice, put the group on a line of its own.

The thresholds hold common labels of up to about eight letters, such as
Monthly or Settings, on one line each, in the system font of macOS and in
the wider one of many Linux desktops. At the threshold, a label of two
words, or one with a hyphen, can take two lines inside its option. A longer
word, or text spacing set for reading, can break inside its option at or
near the threshold, and in a line of actions or a toolbar at any page
width, since the group's width is fixed there; the row does not spill over
the control beside it. For many options or long labels, prefer a column of
radios or a `select`.

To keep a group in one row at every width, for example in a toolbar beside
a button, set `container-type: normal` on the fieldset in your own CSS. The
group is then as wide as its options, keeps its words whole and never
becomes a column, so give it enough room: in a narrower container the row
overflows.

## Accessibility

- Keep meaningful text in each label. The fieldset legend names the overall
  question; it does not replace each choice label.
- Use a switch only for an immediate setting. Use a checkbox for a choice that
  is collected and applied when a form is submitted.
- Do not hide native radio inputs with `display: none` or `hidden` to build
  your own segmented control: the browser then removes them from the
  keyboard and from assistive technology. `.segmented` keeps them in place
  and operable, and only makes them transparent.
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
| `--cirth-surface-recessed`, `--cirth-muted-border-color` | Segmented track and its edge |
| `--cirth-surface-raised`, `--cirth-form-element-border-color` | Chosen segmented option and its edge |
| `--cirth-transition` | The switch thumb's slide and the non-glider segmented fade |
| `--cirth-motion-glide`, `--cirth-ease-enter` | The anchored segmented glider duration and curve |

## Common mistakes

- Giving each radio a different `name`, which allows several choices at once.
- Omitting radio values, which submits the browser default instead of a useful
  application value.
- Using a switch for a choice that has no effect until form submission.
- Mixing switches and checkboxes in one group, which puts their labels on
  two lines and mixes settings with choices.
- Styling a non-input element as a checkbox instead of using the native
  control.

## Related

- [Forms](/forms/), for labels, fieldsets and legends.
- [Select](/forms/select), for a longer single-choice list.
