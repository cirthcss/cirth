---
layout: docs.njk
description: Use thematic breaks and native hidden states with the small normalization rules Cirth applies to them.
searchTerms: hr horizontal rule thematic break hidden
---

# Breaks and hidden content

Use `<hr>` to mark a change of subject, and the `hidden` attribute for
content that is not relevant yet. Cirth makes small adjustments to both.

{% demo "misc" %}

## Thematic break

`<hr>` represents a change of subject or theme within the surrounding
content. It is not only a decorative line. Assistive technology may announce
it as a separator.

Cirth draws the element as a single line in `--cirth-muted-border-color`,
with the usual space between elements above and below it. When you need a
line only for decoration, and the content does not change subject, use a CSS
border on a layout element instead.

## Hidden content

The native `hidden` attribute tells the browser that an element is not
relevant now. Cirth sets `display: none` on an element with `hidden`. CSS
of yours outside the `cirth` cascade layer wins over this rule: if your rule
sets `display` on an element that you hide with `hidden`, add
`:not([hidden])` to it, for example `.panel:not([hidden]) { display: flex; }`.

```html
<p id="saved-message" hidden>Your changes were saved.</p>
```

Your application can remove the attribute when the message becomes
relevant. Do not use `hidden` for content that must remain available to
screen readers; use [`.sr-only`](/utilities/sr-only) for visually hidden
text.

A known limit of this version: some Cirth rules set their own `display` and
win over this one. An element with `.actions`, `.badge` or `.group`, a
`role="search"` element, and in the classless builds a `role="group"`
element stay visible when they have `hidden`. Hide an element around it
instead, or remove the element from the page.

`hidden="until-found"` is a separate browser feature. In browsers that
support it, the browser's find-in-page can still find the content and show
it when it matches. Cirth leaves that value out of its `display: none` rule
on purpose, so the feature keeps working. If your project depends on it,
test it in the browsers you support.

## Common mistakes

- Do not use `<hr>` as a spacer between unrelated layout boxes.
- Do not use `hidden` to communicate a state while leaving an interactive
  descendant reachable.
- Do not combine `hidden` with CSS that forces the element to display.
- Do not assume `hidden="until-found"` behaves identically in every browser.

## Related pages

- [Screen-reader only](/utilities/sr-only)
- [Section](/layout/section)
- [Accessibility guide](/guides/accessibility)
