---
layout: docs.njk
description: Submit a form, return it with errors and the reader's values, and confirm the save, using server-rendered HTML.
---

# Form errors

Use this when a form saves data and the server can reject it. The reader
submits, the server checks, and either the data is saved or the same form
comes back with what is wrong, every value still in place. Validating in
the browser first saves a round trip, but the server's check is the one
that counts.

## The request cycle

1. `GET /settings` returns the form, filled with the saved values.
2. `POST /settings` with the form's data.
3. If anything is invalid: **422 Unprocessable Content**, and the same page
   with an error summary at the top, each invalid field marked, and every
   value the reader typed.
4. If it is valid: save, then **303 See Other** to `GET /settings`, which
   shows a success notice. Redirecting after the `POST` means a reload
   does not submit twice.

```http
POST /settings HTTP/1.1
Content-Type: application/x-www-form-urlencoded

name=Atlas&email=team%40atlas

HTTP/1.1 422 Unprocessable Content
Content-Type: text/html; charset=utf-8
```

## The form, returned with errors

{% demo "pattern-form-errors", "still", "POST /settings, answered with 422 and the form" %}

- **Summary first.** A `section.notice.error` titled with the number of
  problems, each a link to its field. `tabindex="-1"` and `autofocus` move
  focus to it when the page loads, so a keyboard or screen-reader user
  starts at the list of problems, not at the top of the page. The links
  move focus to the field. See [Notices](/components/notice).
- **Each field.** `aria-invalid="true"` draws the invalid state and tells
  assistive technology about it. The message is a `small` linked with
  `aria-describedby`, and says what to do ("Enter an email address
  like…"), not an error code.
- **A group.** For radios, mark each radio invalid and describe the
  `fieldset`. With native radios, `required` on one member makes choosing
  one of the group required: the browser checks the whole group by name.
- **Values kept.** Every field is rendered with what the reader sent,
  except secrets: a password field comes back empty.

## The form, after a successful save

{% demo "pattern-form-saved", "still", "GET /settings, after 303 See Other" %}

The notice comes first in `main`. It carries no live role: after a
redirect the whole page is new, and a screen reader starts reading it from
the top, notice included. Move focus to it (`tabindex="-1"` and
`autofocus`) only if the page is long and the confirmation would otherwise
be missed.

## Native validation first

`required`, `type="email"`, `min`, `pattern` and similar attributes let the
browser stop a clearly incomplete submission before it is sent, with
messages in the reader's language. Cirth styles a field the browser finds invalid
only after the reader has interacted with it (`:user-invalid`), so an
empty form does not open in red. See
[Validation and states](/forms/validation). Native messages cannot be
styled and differ between browsers; the server's summary is what every
reader gets.

## With JavaScript or htmx

Optional. An htmx form can post and swap only the form with the server's
response (`hx-post="/settings" hx-target="this" hx-swap="outerHTML"`): the
server returns the same markup as above, with the summary and the invalid
fields. Move focus to the summary after the swap, because no page load
will do it. Keep the plain `POST` working: it is what runs when the
script does not.

## Who does what

| | |
| --- | --- |
| Browser | Submits the form, checks native constraints, follows the 303, focuses the `autofocus` element on load, moves focus to a field from a summary link |
| Cirth | The invalid state of fields and groups, the error and success notices, spacing between the summary and the form |
| Your application | Validates, chooses 422 or 303, re-renders values and messages, writes messages that say how to fix the problem |

## Related pages

- [Validation and states](/forms/validation)
- [Sign in recipe](/recipes/sign-in/)
- [Notices](/components/notice)
- [Checkbox, radio and switch](/forms/checkbox-radio-switch)
