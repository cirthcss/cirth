---
layout: docs.njk
description: Present native and application validation, invalid messages, disabled controls and read-only values consistently in Cirth.
---

# Validation and states

HTML can check simple constraints such as a missing required value or a malformed
email address. Your application must still validate every submitted value and
explain errors that HTML cannot decide.

{% demo "forms-validation" %}

`aria-invalid="true"` tells assistive technology that the value is invalid.
`aria-describedby` points to the message that explains why. Neither attribute
performs validation or prevents submission; application code must keep the
state and message accurate.

## Valid and invalid, set by you

- `aria-invalid="true"` uses the invalid edge, focus ring and icon. An
  immediately following `small` uses the error text colour.
- `aria-invalid="false"` uses the valid edge, focus ring and icon. Use it only
  when explicitly confirming success helps the task.
- An explicit `aria-invalid` value takes precedence over native validity
  styling.

Set `aria-invalid` when the error is shown, not before the person has had an
opportunity to enter a value. Remove it when the error is resolved. If a
server rejects a submission, return focus to a useful summary or the first
invalid field according to the needs of the form. An
[error summary](/components/notice#an-error-summary) lists the problems at the
top of the form and links each one to its field.

## Invalid, found by the browser

Native constraints include `required`, input types such as `email`, and
attributes such as `pattern`, `min`, `max` and `maxlength`.

{% demo "forms-validation-native" %}

Cirth styles `:user-invalid`, which browsers apply only after the person has
interacted with a field that has a constraint, or has tried to submit the
form. So an untouched form does not
appear as a page of errors. A value that passes the native constraints stays
neutral, because a value in the right format is not necessarily correct
for your application.

Range inputs are excluded from automatic validity styling because browsers
normalise their value into the permitted range. A required select also remains
neutral while it has focus.

## Disabled and read-only

`disabled` prevents interaction and excludes a control from ordinary form
submission. A disabled `fieldset` applies that behavior to its descendant form
controls. Cirth paints disabled controls with the shared disabled surface,
edge and text colours.

`readonly` works on text controls that support it. The field can still
receive focus, and its value can be selected and is submitted, but it cannot
be edited. Cirth gives it a dashed border, so it looks different from both
editable and disabled fields. A read-only number field
also hides its step buttons.

## Focus

An editable field with focus keeps its normal background and border, and
Cirth draws a ring outside it in `--cirth-form-element-focus-color`. On a
valid or invalid field, the ring takes the colour of that state.

## Browser behavior and application responsibility

The browser can stop a native form submission that violates its HTML
constraints and may show a platform message. It cannot check whether an email
exists, a username is available or a value is authorised. Always repeat
validation on the server or other trusted application boundary.

Cirth only shows the states that the HTML or the ARIA attributes already
declare. It does not decide when to validate, write messages or announce
errors that arrive later.

## Accessibility

- State the error in words. Colour and the Cirth icon are supporting cues.
- Connect the message with `aria-describedby`, and keep `aria-invalid` in step
  with it.
- Do not use `aria-invalid="false"` as a default on every untouched control.
- Prefer `readonly` when a value should remain readable, copyable and
  submittable. Use `disabled` when the control is unavailable.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-form-element-invalid-border-color` | Invalid edge |
| `--cirth-form-element-invalid-focus-color` | Invalid focus ring |
| `--cirth-form-element-valid-border-color` | Valid edge |
| `--cirth-form-element-valid-focus-color` | Valid focus ring |
| `--cirth-error-text`, `--cirth-success-text` | Adjacent help text in each explicit state |
| `--cirth-icon-invalid`, `--cirth-icon-valid` | State icons |
| `--cirth-disabled-surface`, `--cirth-disabled-color` | Disabled surface and text |

The state colours derive from `--cirth-error` and `--cirth-success`; see
[Colors](/colors#states).

## Common mistakes

- Using `aria-invalid` without an understandable error message.
- Assuming ARIA changes validation behavior.
- Disabling a field whose value must be submitted.
- Relying only on client-side checks for trusted data.

## Related

- [Forms](/forms/)
- [Text inputs](/forms/text-inputs), [Select](/forms/select) and
  [Textarea](/forms/textarea)
