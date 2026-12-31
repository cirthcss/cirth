---
layout: docs.njk
description: Build understandable, accessible HTML forms with Cirth labels, help text, fieldsets, legends and native controls.
---

# Forms

Use standard HTML form elements: Cirth styles them without classes. Write the
HTML that describes the data you need, and let the browser provide input,
keyboard and submission behavior.

{% demo "forms-structure" %}

This form asks for two account values and one plan. The browser collects
controls that have a `name`. For example, the checked plan produces either
`plan=free` or `plan=team`. Your application still has to receive, validate
and store that data.

## Label, control, help text

A `label` gives a control its accessible name (the text that a screen reader
announces for it), and a click on the label text moves focus to the
control, toggles a checkbox or selects a radio. The
example puts each control inside its label. If you cannot nest them, give the
control an `id` and use the same value in the label's `for` attribute:

```html
<label for="company">Company</label>
<input id="company" name="company" type="text">
```

The attributes have different jobs:

- `id` identifies one element in the page. Labels and ARIA references use it.
- `name` identifies the value when the browser submits the form.
- `value` sets the initial content of a text field; the browser submits
  what the field contains. For radios and checkboxes, `value` is the value
  that the checked choice submits.
- `autocomplete` tells the browser what kind of saved information may fill the
  field. Use a standard token such as `name`, `email` or `postal-code`.
- `required` adds a native constraint: the browser does not submit the form
  while a required field has no value (an empty field, an unchecked
  checkbox, no selected radio), unless the form has `novalidate` or the
  submit button has `formnovalidate`.

Cirth styles a `small` directly after a control as help text. Give the
`small` an `id` and reference it from the control's `aria-describedby`:
assistive technology then announces the help text after the label.
`aria-describedby` adds a description; it does not replace the label.

## Grouping with fieldset and legend

A `fieldset` groups controls that answer one question. Its first `legend`
names that group. This relationship is especially important for radio buttons,
because a label such as "Team" only makes sense after the group question
"Plan" is known.

The browser passes the group and its name to assistive technology. Setting
`disabled` on the `fieldset` disables all its form controls. Cirth removes
the browser's frame around the fieldset and styles the legend as the
group's heading.

## Native behavior and Cirth styling

The browser provides editing, selection, keyboard input, autofill,
constraint validation and form submission. Cirth adds a consistent control
height, background, border, spacing, typography and visible states. It does
not send form data, check business rules or write error messages.

Text fields, `select` and `textarea` fill their container by default. A
form is a column of at most `40rem`, so a wide screen does not stretch its
fields, and an error summary, a pair of fields in a [Row](/layout/row) and
a field joined to a button share the same edges. A filter form, a row of
controls, and a form that holds a table or cards keep the width they are
given. Buttons
are as wide as their text. One-line controls and buttons are at least
2.25rem tall (36px at the default text size, 44px wherever any coarse
pointer exists), so they line up when placed
together.

## Layout

- Stack labels in source order for the clearest reading and keyboard order.
- Use [Row](/layout/row) when related fields need to share a line. It wraps
  when the available width becomes too small. [Grid](/layout/grid) is for
  collections such as cards.
- An input with a `size` attribute keeps the width that the browser gives it
  for that number of characters, instead of filling the row.
- Use [Group](/components/group) when a field and button must form one joined
  control.
- Put each field inside its label, as the examples do. Cirth spaces the
  children of a `form` or a `fieldset`, but not the children of a `div`,
  which may be your own row of controls. In a form, a `div` counts as one
  block: the button, heading or fieldset after it stands apart, but two
  `div` elements in a row touch, so a form built from one `div` per field
  stacks its fields with no space between them. If you need a wrapper per
  field, space the wrappers in your CSS.
- An option (a checkbox or a radio in its label) takes its space below
  it, so options you lay out in a row or a grid stay aligned. After the
  last option of a fieldset or a card, that space adds to the padding. To
  remove it, lay the options out with [Row](/layout/row) or
  [Grid](/layout/grid), or set `margin-block-end: 0` on the last one in your
  CSS.

Do not use the visual position to change the meaning or order of fields.
Keyboards and assistive technology follow the order of the HTML.

### Labels beside their fields

A wide settings form can put its labels beside its fields. This is a
recipe: the CSS in the example is application CSS, not part of Cirth. Below
`36rem`, labels stack above their fields so inputs keep the full width on
narrow screens; from `36rem` up, the longest label sizes the first column
(capped at 40% of the form), each label lays out its text and its field on
the form's two columns with `subgrid`, and help text, options and the button
take the field column.

{% demo "recipe-side-labels" %}

The form is a grid that owns its gaps, three quarters of `--cirth-spacing`
between a label and its field (12px) and the group step between rows
(24px), so it removes its children's margins. Keep labels short: at `36rem`
and wider, a long label widens the first column for every row (and wraps
past 40% of the form).

## Accessibility

- Give every control a visible label. A placeholder is an example or hint; it
  disappears during editing and is not a label.
- Choose an input `type` that matches the data. Browsers can then provide a
  suitable mobile keyboard and native constraints.
- Put persistent instructions in help text connected with
  `aria-describedby`.
- Describe errors in words and associate them with the field. Cirth supplies
  state styling, not the error message or application validation.
- Keep the native element whenever it already represents the interaction.
  Styling a `div` to look like an input does not give it input behavior.

## Controls

<ul class="docs-path-list">
<li><a href="/forms/text-inputs"><strong>Text inputs</strong><span>Text, email, password, URL, phone and number.</span></a></li>
<li><a href="/forms/select"><strong>Select</strong><span>One or several choices from a list.</span></a></li>
<li><a href="/forms/textarea"><strong>Textarea</strong><span>Multi-line text.</span></a></li>
<li><a href="/forms/validation"><strong>Validation and states</strong><span>Valid, invalid, disabled and read-only.</span></a></li>
<li><a href="/forms/checkbox-radio-switch"><strong>Checkbox, radio and switch</strong><span>Toggles, single choices and segmented choices.</span></a></li>
<li><a href="/forms/input-color"><strong>Color</strong><span>The native colour picker.</span></a></li>
<li><a href="/forms/input-date"><strong>Date</strong><span>Date, time, month and week fields.</span></a></li>
<li><a href="/forms/input-file"><strong>File</strong><span>File uploads.</span></a></li>
<li><a href="/forms/input-range"><strong>Range</strong><span>A value on a scale.</span></a></li>
<li><a href="/forms/input-search"><strong>Search</strong><span>A search field.</span></a></li>
</ul>

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-form-element-background-color` | Field fill (raised in light, recessed in dark by default; set to `transparent` so the current host surface shows through) |
| `--cirth-form-element-border-color` | Field edge |
| `--cirth-form-element-color` | Entered text |
| `--cirth-form-element-placeholder-color` | Placeholder text |
| `--cirth-form-element-focus-color` | Focus ring |
| `--cirth-form-element-spacing-vertical`, `--cirth-form-element-spacing-horizontal` | Field padding |
| `--cirth-form-label-font-weight` | Label weight |

[Customization](/customization) explains where to override tokens and how
the overrides take effect in the cascade.

## Common mistakes

- Omitting `name`, which leaves a control out of ordinary form submission.
- Reusing an `id`, which makes `for`, `aria-describedby` and other references
  ambiguous.
- Using a placeholder as the only label.
- Treating browser validation as server validation. Data must still be checked
  by the application.

## Related

- [Validation and states](/forms/validation)
- [Buttons](/content/button)
- [Accessibility and user preferences](/guides/accessibility)
