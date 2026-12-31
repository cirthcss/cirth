---
layout: docs.njk
description: Messages about the page or the task (information, success, a warning or an error) drawn with .notice, without tying their look to how they are announced.
searchTerms: notice notices message alert banner callout notification
---

# Notices

Use `.notice` for a message about the page or the task the reader is on:
that maintenance is coming, that a project was created, that seats are
running out, that a payment failed. A notice is neutral, or has a severity:
`.success`, `.warning` or `.error`.

You decide three things separately. The **class** sets how the message
looks. The **element** says what it is: a `div` or a `p` for a message, a
`section` with a heading for an error summary. The **announcement**, if
there is one, depends on where and how your page inserts the message (a
live region, focus), never on the class.

{% demo "notice" %}

## When to use it

| What you have | Use |
| --- | --- |
| A message about the page or the task | `.notice`, with the severity that matches the outcome |
| Several problems after a form is submitted | An [error summary](#an-error-summary), then the fields |
| A problem with one value | `aria-invalid` on the [field](/forms/validation) and its help text |
| Self-contained content a reader could act on later | A [card](/components/card) |
| A short state in a table or a list | A [badge](/components/badge) |

## Anatomy

- **A title** that names the outcome in words: the first heading or a
  `strong` at the start, in the heading colour, at the body size. The
  colour of the notice only repeats it.
- **An explanation**, and when there is one, **a way to recover**: a link
  in the text, or a [line of actions](/layout/actions).
- **A frame**: a light fill and a thin border on all four sides. A neutral
  notice uses the raised surface of a card; a severity tints both in the
  colours of its family (success, warning or error).
- **An icon**, optional: an inline `svg` as the first child appears beside
  the title in the family's colour. Mark it `aria-hidden="true"` and
  `focusable="false"`, because the title already says what it means. Use any
  icon set that draws with `currentColor`, not an `<i>` element or an icon
  font.

Cirth spaces these parts as one message, not as a section, and gives its
links the family's colour.

`.notice` is available only in class-enabled builds.

## The result of an action

{% demo "notice-outcome" %}

When a message offers a way to recover, put the action inside the message,
at its own width. A `.secondary` button stays readable on every tinted
background, also when it is hovered or pressed. A link is enough when
recovering means going to another page.

## An error summary

When a submitted form comes back with errors, list them at the top, link
each one to its field, and mark the fields themselves.

{% demo "notice-summary" %}

On the page your server returns, give the summary `autofocus` as well, so
focus starts on it:

```html
<section class="notice error" tabindex="-1" autofocus aria-labelledby="errors-title">
```

Each link moves focus to the field it names. The fields still show their own
state: `aria-invalid="true"` draws the invalid border and icon, and the help
text under each field, linked with `aria-describedby`, says what to change.
The summary keeps its list inside its padding, and its border is much
lighter than a field's, so it does not look like one more invalid field.
See [Validation](/forms/validation).

## Semantics and announcement

The class does not change what assistive technology announces. You decide
that where the message appears. MDN explains the two live roles:
[`status`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role)
waits for a pause,
[`alert`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role)
interrupts. Cirth has not verified any of the announcements
below with a screen reader: the table says what each pattern is meant to
do, and you should test it with the screen readers your users rely on.

| Message | Markup | Meant to |
| --- | --- | --- |
| Present when the page loads, part of its content | `<div class="notice">` and no role | Be read in order, like any text |
| The result of an action, inserted without a reload | An empty element with `role="status"` already on the page, the notice put inside it | Be announced politely, after what is being read |
| An error that stops the task, inserted without a reload | The same with `role="alert"` | Be announced at once; use it rarely |
| A summary of errors after a reload | A `section` named by its heading, with `tabindex="-1"` and `autofocus` | Receive focus, so it is the first thing read |

A live region is announced when its content changes, so it has to exist
before the message arrives; one that loads already filled is announced
unreliably, or not at all. `autofocus` moves focus when the page loads, in
Chromium, Firefox and WebKit as tested for this page, but not when the
address ends in a fragment that targets another element, or when something
has already taken focus.

Do not add a close button unless your application removes the notice when
the button is pressed. Removing a notice that the reader no longer needs is
a task for your application, not for CSS.

## Customization

A message uses roles the theme already defines: `--cirth-card-background-color`
and `--cirth-muted-border-color` for the neutral one, and for a severity its
`--cirth-<family>-surface`, `--cirth-<family>-border` and
`--cirth-<family>-text`, where the family is `success`, `warning` or
`error`. Change those, or the inputs `--cirth-success`, `--cirth-warning`
and `--cirth-error`, to change every message.

Inside a message, the parts are 8px apart by default, a first heading is at
the body size, and form fields use the message's background.

To check your own colours, this is how Cirth mixes the frame. In the light
scheme, the fill is the family's surface mixed 50% into `--cirth-canvas` and
darkened by 0.012 in OKLCH lightness; in the dark scheme, it is the family's
surface mixed 40% into the card's surface. The border is the family's border
mixed into that fill: 55% in light and 45% in dark. With the default colours, the fill
has a contrast of 1.05–1.14:1 against a light page and the border 2–3.5:1;
on the fill, a link has 7:1 or more and an icon 3.6:1 or more. An invalid
field's border stays at least twice as strong as a message's. These are
design values, not WCAG requirements: the title gives the meaning. If you
change a family's colours, check the text and the links again, as
[Colors](/colors) explains for any custom colour.

## Accessibility

- Name the outcome in the title: "Payment failed", "Almost out of seats",
  "Settings saved". In forced colours, the browser replaces the fill with
  the system background and draws the border and any icon in the system
  text colour, so every message is the same 1px box and only the words give
  the severity. In print, too, every message is a thin box.
- Keep a message short. A long message is easier to scan as a heading, a
  sentence and one action.
- Do not use `.notice` for something that is not a message, only to obtain
  a coloured box, and do not use `blockquote` or `aside` to get one.

## Related pages

- [Validation](/forms/validation)
- [Actions](/layout/actions)
- [Card](/components/card)
