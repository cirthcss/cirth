---
layout: docs.njk
description: Use native buttons for actions, choose an explicit button type, and apply Cirth's color, quiet, focus, disabled, and loading states; give a navigation link a button's appearance with .button.
---


# Button

Use a native `<button>` for an action, such as saving a form, opening a menu,
or dismissing a message. Use a link when activating the text navigates to a
destination. Cirth styles buttons directly, so no `.btn` class is required.

{% demo "buttons" %}

A single button needs no layout class. For several independent commands,
use [`.actions`](/layout/actions) when the surrounding component does not
already arrange them. Use [`.row`](/layout/row) only when equal-width or
full-width stacked controls are intended; [`.group`](/components/group)
visually joins controls instead of separating commands.

## Anatomy and button types

The visible text is the button's accessible name, so write a specific action
such as “Save changes” instead of a vague label such as “OK”. An icon-only
button needs another accessible name, such as `.sr-only` text inside the
button or `aria-label` (see [Screen-reader only](/utilities/sr-only)).

The `type` attribute sets what the button does in a form:

| Type | Browser behavior |
| --- | --- |
| `button` | Performs no built-in form action. Use it for application controls |
| `submit` | Submits the form and runs native constraint validation first |
| `reset` | Restores the form controls to their initial values |

A `<button>` inside a form submits it when `type` is missing. Add
`type="button"` to buttons that must not submit. Your application code
performs the action of a `type="button"` button.

Cirth gives the same base style to `button`, to `input` elements of type
`submit`, `reset` and `button`, to `[role="button"]`, to a link with
[`.button`](#a-link-drawn-as-a-button) and to a file input's selector
button.

## Several buttons together

Put buttons that belong together in a [line of actions](/layout/actions):
`class="actions"` keeps each button at its own width, 8px apart by default,
and wraps them with the same gap. A card footer of commands and a dialog
footer do the same without the class. Order the buttons by weight: one
default button first, a `.secondary` button next, a `.ghost` button or a
link last. Do not write buttons directly in a paragraph: a paragraph is for
text, and the buttons in it wrap with no space between their lines.

## Color modifiers

In class-enabled builds, modifier classes choose the colour group that sets
a button's background, border and text (`--cirth-background-color`,
`--cirth-border-color` and `--cirth-color`):

| Class | Color group |
| --- | --- |
| *(none)* | Primary |
| `.secondary` | Secondary |
| `.contrast` | Contrast |
| `.danger` | Error, filled for a destructive action |
| `.outline` | Primary, on the page surface |
| `.outline.secondary` | Secondary, on the page surface |
| `.outline.contrast` | Contrast, on the page surface |
| `.outline.danger` | Error, on the page surface |
| `.ghost` | Primary, no surface and no border |
| `.ghost.secondary` | Secondary, no surface and no border |
| `.ghost.contrast` | Contrast, no surface and no border |
| `.ghost.danger` | Error, no surface and no border |

Use `.danger` for a destructive action that must look different from the
primary action beside it. It uses the error colours. Its label must still
name the action, because colour alone must not carry the meaning. The label
colour is `--cirth-danger-on-surface`, which aliases
`--cirth-primary-on-surface` (white by default) and can be overridden
independently when a light primary fill needs dark text while danger stays
white. Like the other colour modifiers,
`.danger` is available only in class-enabled builds: the classless builds do
not guess a button's purpose from its text.

### Quiet variants

`.outline` and `.ghost` are the two quiet styles. They differ in one thing:
whether the button has an opaque background.

`.outline` has one. It paints the field surface
(`--cirth-form-element-background-color`, falling back to
`--cirth-surface`), so what is behind the button does not show through, and
it draws a border. `.ghost` has no background and no border. It suits an
icon button in a header or a toolbar, where a border would add one more
line.

On `:hover`, both tint their background with their colour group instead of
becoming filled, so they stay quiet. `.ghost` mixes the tint toward
`transparent`, so it shows over whatever is behind it (a card, a header, a
popover). `.outline` is already opaque, so it mixes the tint toward the
surface it paints (and `.outline.danger` uses `--cirth-error-surface`).

A ghost button keeps a transparent border, so changing from one variant to
the other never moves the layout.

In the classless builds, `[type="reset"]` and a file input's selector button
get the secondary style automatically, because you cannot add `.secondary`
to them.

## States

* `:hover` / `:active` / `:focus` / `[aria-current]` switch to the
  hover background and hover border tokens.
* `:focus-visible` draws one opaque ring in `--cirth-primary-focus` (or the
  matching `-focus` token of the button's colour group), at
  `--cirth-outline-offset` from the edge, so it never merges with a fill of
  the same colour.
* `[aria-pressed="true"]` marks a toggle button as active: primary, `.contrast`
  and `.danger` buttons darken to their active fill with semibold text and a
  subtle inset highlight, neutral and quiet variants switch to the filled
  primary surface so the toggled state clears 4.5:1 contrast, and forced
  colours frame the active button in `Highlight` / `HighlightText`. Your
  application is responsible for toggling `aria-pressed` in response to clicks
  or keyboard activation.
* `button[command="close"]`, `button[command="request-close"]` and
  `button[command="hide-popover"]` receive the neutral secondary presentation
  automatically in every build.
* `[disabled]` and `[aria-disabled="true"]` give every variant the same
  neutral state: the `--cirth-disabled-surface` wash and the
  `--cirth-disabled-color` label, with no opacity and no accent. `[disabled]`
  also removes pointer events; `[aria-disabled="true"]` keeps the control
  focusable with `cursor: not-allowed` so your application can explain why
  the action is unavailable.
* After the reader leaves a field invalid (`:user-invalid`), the form's
  submit button (`[type="submit"]`, or a `button` without `type`, which
  submits by default) loses its colour (`filter: grayscale(1)`). It stays
  **operable**: Cirth does not disable it or remove pointer events. A
  disabled submit button cannot be activated, so it cannot show the
  browser's validation messages, and screen-reader users get no reason why
  nothing happens. An operable button lets a click or Enter show the
  browser's message, such as "Please fill in this field", without
  JavaScript. A required field that the reader has not touched yet does not
  match `:user-invalid`, so the button keeps its colour until the reader
  changes a field and leaves it invalid, or tries to submit the form.
* Combine with [Loading](/components/loading) (`aria-busy="true"`) to show a
  spinner while a button's action is pending. Add the native `disabled`
  property separately if the action must not run twice.

## Native behavior first

Prefer a native `<button>` for actions. Cirth styles `[role="button"]`, but
the style does not make an element focusable or add Enter or Space
activation. The application must provide those behaviors, the disabled
state and any form behavior. Use the ARIA role only when native HTML cannot
represent the control, and only with its complete keyboard interaction.

For navigation, keep the link a link. Do not add `role="button"` to an
`<a href>` only to change its appearance: assistive technology announces a
link differently from a button, the two respond to different keys, and CSS
cannot fix that difference. In class-enabled builds, add `.button` to the
link instead.

## A link drawn as a button

When a control navigates, such as "New project" opening a creation page,
keep it a link and add `.button` to it. The `.button` class is available in
class-enabled builds, on an `<a>` with an `href`.

{% demo "button-links" %}

The link takes a button's size, colours, focus ring and press, and the
modifiers above: `.secondary`, `.contrast`, `.danger`, `.outline` and
`.ghost`. It stays a link: assistive technology announces it as a link,
Enter follows it, and the browser can show its address or open it in a new
tab. Space does not follow a link; in most browsers it scrolls the page.

A link has no disabled state. Cirth does not draw `disabled` on a link, and
a disabled `fieldset` does not stop it. To show that a destination is not
available, remove the link or replace it with text, or use a
`<button disabled>` when the control is an action. On a link with
`aria-disabled="true"`, Cirth changes the cursor to `not-allowed` and
removes the press movement; the link keeps its colours. Your application
must still stop the navigation.

## Common mistakes

- Do not omit `type="button"` from a non-submit button inside a form.
- Do not use a disabled button as the only explanation for why an action is
  unavailable. Provide nearby text when the reason is not obvious.
- Do not place an interactive element, such as a link, inside a button.
- Do not use color alone to identify a destructive action. Keep an explicit
  label such as “Delete project”.
- Do not add `role="button"` to a generic element unless the application also
  implements focus, Enter and Space activation, and disabled-state behavior.
- Do not add `.button` to a link that performs an action on the page, such
  as deleting an item. Use a `<button>`.

## Related pages

- [Link](/content/link)
- [Forms](/forms/)
- [Loading](/components/loading)
