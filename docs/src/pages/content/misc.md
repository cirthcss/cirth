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

The native [`hidden`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden)
attribute tells the browser that an element is not relevant now. The
browser does not render it, and its controls are not in the Tab order.
Cirth keeps that true for every element it lays out: an element with a
component, form control or layout class is not displayed when it has
`hidden`, in every build.
Remove the attribute and the element takes its layout back.

CSS of yours outside the `cirth` cascade layer wins over Cirth's rules. If
your rule sets `display` on an element that you hide with `hidden`, add
`:not([hidden])` to it, for example `.panel:not([hidden]) { display: flex; }`.

```html
<p id="saved-message" hidden>Your changes were saved.</p>
```

Your application can remove the attribute when the message becomes
relevant. Do not use `hidden` for content that must remain available to
screen readers; use [`.sr-only`](/utilities/sr-only) for visually hidden
text.

`hidden="until-found"` is a separate browser feature. The browser keeps the
element's box but does not render its content, and find-in-page or a link to
a fragment inside it can reveal it: the browser removes the attribute. Cirth
leaves that value, in any letter case, to the browser, so the feature keeps
working. Browsers that do not support it, such as Firefox before version 139
(versions 139 to 147 support it partially) and Safari before 18.4
([MDN compatibility data](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden#browser_compatibility)),
treat it as the ordinary hidden state; there Cirth still hides the
element's content, but a component's box can stay visible, empty. The box
stays in supporting browsers too, so put `hidden="until-found"` on a plain
wrapper, such as a `div` around the component. If your project depends on
the feature, test it in the browsers you support.

`aria-hidden="false"` does not show an element that has `hidden`.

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
