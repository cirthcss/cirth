---
layout: docs.njk
description: Build a disclosure-based list of links or actions with Cirth's class-based dropdown component.
---

# Dropdown

Use `<details class="dropdown">` for a compact disclosure containing links or
simple actions. Use a native [select](/forms/select) instead when a person must
choose and submit a form value.

{% demo "dropdown" %}

The browser makes `summary` operable and toggles the parent `details` element's
`open` state. The list items remain ordinary links with their normal keyboard
and navigation behavior.

## Inside a nav

Put the dropdown inside a navigation list item when it belongs to a header or
navigation bar.

{% demo "dropdown-nav" %}

In a nav, Cirth aligns the dropdown's `summary` with the links next to it and
places the list under that `summary`.

## Behavior

Cirth styles a plain `summary` like a form control, adds a chevron and shows
the `ul` directly after it as a panel over the page. The list is visible when
`details` has `open`. Link rows get hover, focus, active and current-page
styles.

The pattern is a disclosure with ordinary content. Cirth does not add ARIA
menu or listbox roles, arrow-key focus management, type-to-select or
application commands. Keep links as links and use native buttons for
actions.

`.dropdown` is available only in class-enabled builds.

## Accessibility

- Make the summary describe what the list contains.
- Keep link destinations and button actions clear.
- Do not add `role="menu"` unless application code also implements the full
  menu keyboard model.
- Do not use this component as a visual replacement for a form select.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-dropdown-background-color` | Menu surface |
| `--cirth-dropdown-border-color` | Menu edge |
| `--cirth-dropdown-color` | Menu text |
| `--cirth-dropdown-hover-background-color` | Interactive row state |
| `--cirth-dropdown-box-shadow` | Overlay elevation |
| `--cirth-icon-chevron` | Trigger marker |

## Common mistakes

- Placing the list somewhere other than immediately after the summary.
- Treating the visual highlight as a selected form value.
- Adding menu roles without the matching keyboard interaction.
- Expecting `.dropdown` in a classless build.

## Related

- [Accordion](/components/accordion)
- [Navigation](/components/nav)
- [Select](/forms/select)
