---
layout: docs.njk
description: Mark a Cirth control or content region as busy with aria-busy and a visible loading indicator.
---

# Loading

Set `aria-busy="true"` while an element is being updated. Cirth adds a visible
spinner, while the ARIA state tells assistive technology that the content is
not ready.

{% demo "loading" %}

`aria-busy` communicates status but does not prevent activation. The buttons
also use the native `disabled` attribute so they cannot be submitted twice.
Remove `disabled` and set `aria-busy="false"`, or remove the ARIA attribute,
when the operation finishes.

## Behavior

Cirth adds `--cirth-icon-loading` as a `::before` mask on busy actionable
controls (`button`, `a`, `[role="button"]`, `summary`) and `:empty`
containers (such as an empty `<section aria-busy="true" aria-label="…">`).
Non-empty structural containers such as `<table>`, `<ul>` or a `<section>`
holding existing content do not receive an injected spinner, so `aria-busy`
never disrupts table or list layout. Keep `:empty` busy containers free of
whitespace and child text (no newlines or spaces between the opening and
closing tags) and name them with `aria-label`, as on the busy section above.
An element with no text shows only the centred spinner, so give it an
`aria-label`, as on the second button above. The icon uses the current text
colour, and a system colour in forced-colours mode (except on button-like
inputs, where it is an image with a fixed colour).

Button-like `input` elements cannot show pseudo-elements, so they get the
spinner as a background image (scheme-aware `--cirth-icon-loading` on
secondary, reset, quiet and disabled inputs, and high-contrast filled
variants on primary and contrast inputs). Prefer `<button type="submit"
aria-busy="true">` whenever you can: a native `<button>` masks the spinner
over `currentColor`, so contrast follows `--cirth-primary-on-surface` in
every preset and adapts automatically to `forced-colors: active`. Other
`input` types, `select`, `textarea`, `html` and `form` get no spinner.

Under `prefers-reduced-motion: reduce`, the embedded SVG spinner pauses its
rotation and remains visible as a static busy indicator, and other Cirth
transitions around it are reduced normally.

When a busy container holds [`.skeleton`](/components/skeleton)
placeholders (`[aria-busy="true"]:has(.skeleton)`), Cirth suppresses the
spinner automatically so the region shows placeholders alone.

## Browser and application responsibility

Assistive technologies may defer announcements from a busy region until the
state becomes false. Application code must set and clear the state, prevent
duplicate work where necessary, replace the pending content and report any
failure. Cirth only shows the spinner.

## Accessibility

- Keep visible status text when space permits.
- Give an icon-only busy control an accessible name.
- Disable a native action if activating it again would be unsafe.
- Do not leave `aria-busy="true"` after success or failure.
- For a task with measurable completion, use a labelled
  [progress](/components/progress) element instead.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-icon-loading` | Spinner artwork |
| `--cirth-spacing` | Gap between spinner and text |

## Common mistakes

- Treating `aria-busy` as a disabled state.
- Removing all text without adding an accessible name.
- Using an indefinite spinner when meaningful progress is available.

## Related

- [Skeleton](/components/skeleton)
- [Progress](/components/progress)
- [Validation and states](/forms/validation)
- [Reduced motion](/guides/accessibility#reduced-motion)
