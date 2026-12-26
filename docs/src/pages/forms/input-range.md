---
layout: docs.njk
description: Use Cirth's native range input for an approximate value within a known minimum and maximum.
---

# Range

Use `input type="range"` when a person can choose a value on a bounded scale
and exact text entry is not the main task.

{% demo "input-range" %}

`min` and `max` set the ends of the scale, `step` sets the allowed
increments, and `value` sets the initial value; the form submits the value
the person chose. The browser handles pointer, touch and keyboard input.

## Showing the value

A range input does not print its current number. If the exact value matters,
show it in nearby text and update that text when the input changes. Keep the
visible text and any `aria-valuetext` value synchronised in application code.
`aria-valuetext` is useful when the numeric value needs a human description,
such as "60 percent" or "medium".

Use a number input instead when precise entry is more important than quick
adjustment.

## States

- The track fills with `--cirth-range-border-color` and draws an inset border
  using `--cirth-range-active-border-color`, which strengthens on hover,
  focus or drag.
- The thumb uses `--cirth-range-thumb-color`, switches its fill and border
  to `--cirth-range-thumb-active-color` during focus or drag, and grows
  while being dragged (unless reduced motion is active).
- Focus draws the standard primary ring around the complete control.
- A disabled range uses the disabled thumb and muted track, then stops pointer
  interaction.
- Cirth leaves range controls out of automatic valid and invalid styling.

## Native behavior and Cirth styling

The browser handles the value and the interaction. Cirth replaces the default
appearance with a 6px track and a 20px round thumb, inside a control 36px
tall like the other controls (44px wherever any coarse pointer exists, all
at the default text size). When the user asks for reduced motion, colour
changes happen without a transition and the thumb does not scale while
dragged.

## Accessibility

- Give the range a visible label.
- Expose the current value in text when a person needs to compare or confirm
  it.
- Explain units in the label or value text.
- Do not encode important named steps only as unlabelled tick marks.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-range-border-color` | Track at rest |
| `--cirth-range-active-border-color` | Active track |
| `--cirth-range-thumb-color` | Thumb at rest |
| `--cirth-range-thumb-active-color` | Active or focused thumb |
| `--cirth-range-thumb-border-color` | Thumb edge |

## Common mistakes

- Omitting `min` and `max` while expecting an application-specific scale.
- Showing a value once but not updating it as the range changes.
- Using a range for a value that must be entered precisely.

## Related

- [Meter](/components/meter), for a measurement rather than an input.
- [Progress](/components/progress), for task completion.
- [Accessibility and user preferences](/guides/accessibility#reduced-motion)
