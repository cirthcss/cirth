---
layout: docs.njk
description: Style HTML text, email, password, URL, telephone and number inputs with Cirth, and choose the input type and autocomplete token for each value.
---

# Text inputs

Use an `input` for a single line of text. Choose its `type` for the value
that the person enters: the browser uses the type to decide how editing,
the on-screen keyboard and validation work. Cirth gives all single-line
fields the same appearance.

{% demo "forms-text-inputs" %}

Give each input a visible label. In this example each input is inside its
`label`; you can also put the label beside the input and match the label's
`for` to the input's `id`. Either way the label gives the input its
accessible name, the text that a screen reader announces, and selecting the
label moves focus to the input
([MDN: label](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/label)).

`name` identifies the value when the form is submitted. `autocomplete`
tells the browser which saved data it can offer, such as a username or an
email address. `required` lets the browser check that the field is not
empty before the form is submitted. It does not tell the person why the
value is needed, and it does not replace validation on the server.

## Choosing a type

| Type | Use it for | What the browser can provide |
| --- | --- | --- |
| `text` | General single-line text | Plain text editing |
| `email` | An email address, or several with `multiple` | An email keyboard on touch devices and address validation |
| `password` | A secret value | Hidden characters and password-manager support |
| `url` | A web address | A URL keyboard on touch devices and URL validation |
| `tel` | A telephone number | A telephone keypad on touch devices |
| `number` | A quantity that can go up or down | Numeric limits and step buttons |

For identifiers that look like numbers, such as card numbers, postcodes or
one-time codes, use `type="text"`. They are not quantities, can start with
zero and should not have step buttons. To show a numeric keyboard for them,
add `inputmode="numeric"`, an attribute that only changes the on-screen
keyboard
([MDN: inputmode](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode)).
The example's postcode field has no `inputmode`, because many postcodes
contain letters.

## Autocomplete

Use a standard `autocomplete` token when one describes the value, such as
`username`, `email`, `tel`, `url` or `postal-code`. Browsers and password
managers can use the token to fill the field. The example's password field
uses `new-password`, which lets browsers and password managers suggest a new
password instead of filling in a saved one. The full list of tokens is on
[MDN: autocomplete](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete).

## Sizing

Text inputs fill the width of their container. A single-line input is at
least 36px tall at the default text size (44px wherever any coarse pointer
exists). Add a `size` attribute
to give a field a width based on the number of characters you expect,
instead of the full width. `size` does not limit how many characters the
field accepts; use `maxlength` for that limit.

To place related fields side by side, use [Row](/layout/row), as the
example does. A row fills each line and wraps its fields when there is not
enough space. [Grid](/layout/grid) is for collections, such as cards.

## Suggestions with datalist

When a text input should offer known suggestions while still allowing free
entry, pair `list` on the `input` with a native `<datalist>`:

```html
<label>
  Time zone
  <input type="text" name="timezone" list="timezone-options" placeholder="Start typing…">
</label>
<datalist id="timezone-options">
  <option value="UTC"></option>
  <option value="Europe/Rome"></option>
  <option value="America/New_York"></option>
  <option value="Asia/Tokyo"></option>
</datalist>
```

The browser handles filtering, keyboard navigation and rendering the
suggestion popup
([MDN: datalist](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/datalist)),
while Cirth styles the input itself. Use `<select>` when
the person must choose strictly from a closed set of values. Rich combobox
widgets with custom asynchronous search or multi-select chips require
JavaScript and remain application-owned.

## States

Placeholder text uses `--cirth-form-element-placeholder-color`. Text inputs
share the focus, read-only, disabled and validation states of the other
fields. [Validation and states](/forms/validation) explains what the
browser does in each state and how Cirth shows it.

## Native behavior and Cirth styling

The browser provides text editing, selection, hidden password characters,
number steps, autofill and constraint validation. Cirth replaces the
browser's default appearance and adds the field's background, border,
radius, padding, focus ring and state colours.

Under a coarse pointer (`any-pointer: coarse`), Cirth keeps the text in
fields at 16px or larger, because iOS browsers can zoom the page when a
person selects a field with smaller text. With a fine pointer, fields use
the 14px default text size.

## Accessibility

- Keep a visible label. Placeholder text disappears when the person types,
  so it does not work as a lasting name.
- Use a standard [`autocomplete` token](#autocomplete): it helps browsers
  and assistive tools fill the form.
- Explain format requirements before the person submits the form. Link
  instructions that stay on the page with `aria-describedby`; see
  [Forms](/forms/#label-control-help-text).
- Do not block pasting into password, email or confirmation fields.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-form-element-background-color` | Field fill (raised in light, recessed in dark by default; set to `transparent` so the host surface shows through) |
| `--cirth-form-element-border-color` | Border at rest |
| `--cirth-form-element-color` | Entered text |
| `--cirth-form-element-placeholder-color` | Placeholder text |
| `--cirth-form-element-focus-color` | Focus ring |
| `--cirth-form-element-spacing-vertical`, `--cirth-form-element-spacing-horizontal` | Padding |
| `--cirth-border-radius` | Corner radius |

## Common mistakes

- Choosing `number` only to show a numeric keyboard.
- Using `value` as a label. `value` sets the field's initial content, and
  the browser submits whatever the field contains.
- Expecting `size` to limit the number of characters.
- Inventing an `autocomplete` value instead of using a standard token.

## Related

- [Forms](/forms/), for labels, names and help text.
- [Search](/forms/input-search) and [Date and time](/forms/input-date), which
  add their own native behavior.
- [Group](/components/group), to attach a button to a field.
