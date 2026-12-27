---
layout: docs.njk
description: Use a labelled native search input with Cirth's search icon and shared form states.
---

# Search input

Use `input type="search"` for a search query. It works much like a text
field; browsers can add a search key on the on-screen keyboard and a button
that clears the field.

{% demo "input-search" %}

`name="q"` identifies the query when the surrounding form is submitted. The
placeholder gives example topics; the label remains the field's accessible
name.

A search field has the same corners as every other field, the control
radius. It is not drawn as a pill.

## Search forms

Put a site or application search in `<form class="group" role="search">` to
create a search landmark and join the field and button into one row (in
classless builds, `role="search"` joins them without `.group`).
[Group](/components/group#search-group) shows the full pattern.

```html
<form class="group" role="search" aria-label="Documentation">
  <label class="sr-only" for="docs-query">Search documentation</label>
  <input id="docs-query" type="search" name="q">
  <button type="submit">Search</button>
</form>
```

Your application submits the query, filters the results and announces
updates.

## States

Cirth adds a search icon at the start of the field. With `aria-invalid`, the
search icon and the validation icon are at opposite ends. Both change sides
in right-to-left documents. Focus, disabled and
read-only behavior is shared with [text inputs](/forms/text-inputs#states).

## Native behavior and Cirth styling

The browser provides text editing and any clear button. Cirth gives the field
the background, size and states of other inputs and adds a decorative search
icon. The icon does not name the field.

## Accessibility

- Keep a label, even if the design visually hides it with
  [`.sr-only`](/utilities/sr-only).
- Use `role="search"` for the form landmark, not for the input itself.
- When results update without navigation, application code must announce the
  result count or other useful change without moving focus unexpectedly.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-icon-search` | Search icon for the current colour scheme |
| `--cirth-border-radius` | Shared field radius |

The remaining field values come from the
[text input tokens](/forms/text-inputs#tokens).

## Common mistakes

- Using the icon or placeholder as the only name.
- Adding `role="search"` to every search input instead of the containing form.
- Filtering a live result list without communicating the update.

## Related

- [Group](/components/group#search-group)
- [Navigation](/components/nav), for search inside navigation.
