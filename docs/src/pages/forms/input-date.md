---
layout: docs.njk
description: Use native date, time, month, week and local date-time inputs with Cirth field styling.
---

# Date and time inputs

Use the date and time input types when a person enters a date or a time.
The browser shows its own picker, and the form submits the value in a
standard format.

{% demo "input-date" %}

Use `date` for a calendar date, `time` for a time of day,
`datetime-local` for a date and time without a time-zone offset, `month` for a
year and month, and `week` for a numbered week. The browser may display a
localised format even though form submission uses the type's standard value
format.

## Constraints

`min` and `max` limit the permitted range. `step` controls valid increments;
the time example uses 900 seconds, or 15 minutes. Native constraints are useful
feedback, but the application must still validate submitted values.

For a date range, give both fields explicit labels such as "Start date" and
"End date". Their visual order is not a sufficient name.

## Behaviour

The browser provides the editable parts of the date and the picker. Whether
there is a picker, and how it looks, depends on the type, the browser and
the operating system.

Cirth gives the field the appearance of other fields and adds a calendar or
clock icon. In browsers that show their own picker button, that button stays
clickable over the Cirth icon. Cirth also normalises internal spacing and alignment, supports
right-to-left text, and allows the field to shrink inside flex layouts.

Date and time fields can take the valid or invalid border colours, but Cirth
does not add its usual validation icon, because the picker icon is already
in that place.

## Accessibility

- Label every field and explain any relationship between them.
- State time zones separately when they matter. `datetime-local` contains no
  time-zone information.
- If typed input is expected, explain the accepted value in help text. The
  visible date order differs by locale and browser.
- Do not replace the native picker with an unlabelled text field only to obtain
  a uniform appearance.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-icon-date` | Calendar icon for date-like fields |
| `--cirth-icon-time` | Clock icon for time fields |

The field itself uses the [text input tokens](/forms/text-inputs#tokens).

## Common mistakes

- Treating `datetime-local` as a universal instant. Store or collect the time
  zone separately when the value crosses zones.
- Showing two date fields with no labels for their start and end roles.
- Trusting `min`, `max` or `required` without application validation.

## Related

- [Text inputs](/forms/text-inputs)
- [Validation and states](/forms/validation)
- [Group](/components/group), for visually joined start and end fields.
