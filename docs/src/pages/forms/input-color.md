---
layout: docs.njk
description: Use the browser's native colour input with Cirth field styling and a rounded swatch.
---

# Color input

Use `input type="color"` when a person should choose a colour with the
platform picker.

{% demo "input-color" %}

`value` sets the initial colour. The form submits the chosen colour as a
text value, such as `#336699`. The picker looks different in each browser
and operating system.

## Native behavior and Cirth styling

The browser provides the picker, the keyboard interaction and the value.
Cirth gives the input a compact natural swatch width (`56px` at the default
base, meeting the 44px touch target floor), the height and border of other
fields, removes extra inner padding and rounds the colour swatch. It styles
the swatch in WebKit, Chromium and Firefox, but not the picker window.

## Accessibility

- Keep a visible label that says what the colour controls.
- Do not rely on the swatch alone to communicate an exact value. Offer a text
  value or preview when precision matters.
- Validate the selected colour's contrast in the context where the application
  will use it. The input only chooses a colour.

## Tokens

The swatch radius is half of `--cirth-border-radius`. The outer field uses the
shared [text input tokens](/forms/text-inputs#tokens).

## Common mistakes

- Omitting `name`, which leaves the value out of form submission.
- Assuming every platform presents the same picker or colour controls.
- Treating a chosen colour as proof that text or controls will have sufficient
  contrast.

## Related

- [Forms](/forms/)
- [Colors](/colors), for Cirth colour tokens.
