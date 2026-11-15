---
layout: docs.njk
description: Use native select controls in Cirth for one or several choices, including prompts and option groups.
---

# Select

Use `select` when a form value must come from a known list. The browser opens
the list and provides its keyboard, touch and platform-specific picker
behavior. Cirth makes the closed control look like the fields around it.

{% demo "forms-select" %}

Each `option` has a visible label and a `value` that the form submits. If
`value` is missing, the browser submits the option's text. `optgroup` adds a
labelled group inside a long list; the group itself cannot be selected.

## A placeholder option

HTML has no placeholder attribute for `select`. A common prompt is an empty
first option that is `selected` at first and `disabled`, so the person
cannot choose it again. When the `select` is `required`, the empty value
does not meet the constraint.

Cirth gives the prompt text the placeholder colour at once (`select:invalid`).
The invalid border and ring wait until the person has interacted with the
select, and a required select stays neutral while it has focus.

## Multiple selection and size

`multiple` lets the person select more than one option. `size` sets how many
rows are visible. Either attribute changes the control from a compact menu
into a list, so Cirth removes the chevron. Selected options use
`--cirth-form-element-selected-background-color`.

Multiple selection gestures differ by platform. For a small set of independent
choices, checkboxes are usually easier to discover and operate.

## States

A select has the focus, disabled and validation states described in
[Validation and states](/forms/validation). It fills its container, can grow
to fit long option text and is never shorter than the other controls:
2.75rem (44px at the default text size).

## Native behavior and Cirth styling

The browser provides the menu or picker, the movement between options and
the selection of a value. Cirth styles the closed field, adds a chevron to a
single-row select and styles the selected rows in a list. Cirth does not
style the open menu, which can look different on each operating system.

## Accessibility

- Label every select.
- Use concise option labels. Put categories in labelled `optgroup` elements
  when they help scanning.
- Use radios when two or three choices should remain visible for comparison.
- Explain a multiple select if the required selection gesture may not be
  obvious, or choose checkboxes instead.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-icon-chevron` | Chevron on a single-row select |
| `--cirth-form-element-selected-background-color` | Selected option in a visible list |
| `--cirth-form-element-placeholder-color` | Empty prompt text |

The background, border and focus tokens are listed on
[Text inputs](/forms/text-inputs#tokens).

## Common mistakes

- Using a dropdown component in place of a form select. A disclosure menu does
  not submit a value and does not have the keyboard behavior of a select.
- Omitting explicit option values when display labels may change.
- Marking the prompt `selected` without `required`, then assuming the browser
  will reject it.

## Related

- [Checkbox, radio and switch](/forms/checkbox-radio-switch)
- [Dropdown](/components/dropdown), for links and actions rather than a value.
- [Validation and states](/forms/validation)
