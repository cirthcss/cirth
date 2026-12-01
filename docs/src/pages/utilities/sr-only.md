---
layout: docs.njk
description: Hide text visually and keep it available to screen readers with .sr-only, or show a focusable element, such as a skip link, when it receives focus.
---

# Screen-reader only

Use `.sr-only` for text that screen readers need but that does not need to
be visible. Screen readers read the page from the **accessibility tree**, a
version of the page that the browser builds for assistive technology
([MDN: accessibility tree](https://developer.mozilla.org/en-US/docs/Glossary/Accessibility_tree)).
`.sr-only` hides the text on screen and keeps it in that tree.

A common example is a button that shows only an icon:

{% demo "sr-only" %}

The × symbol is visible, and `aria-hidden="true"` hides it from assistive
technology. The `.sr-only` text, "Close", becomes the button's **accessible
name**: the text that a screen reader announces for the button. Put the
hidden text inside the button. Text outside the button does not name it.

The example also starts with a skip link, hidden until it receives focus:
press Tab in the preview to show it. [Focusable content](#focusable-content)
explains it.

## What the utility does

`.sr-only` makes the element a one-pixel box, takes it out of the normal
layout, clips what it would paint and stops its text from wrapping. The
text stays in the document and in the accessibility tree.

This is different from the `hidden` attribute, `display: none` and
`visibility: hidden`, which normally remove the content from the
accessibility tree as well as from the screen.

The utility is available only in class-enabled builds. With a classless
build, write the same rule in your own stylesheet, under a class name of
your choice. This rule is your application's CSS, not part of Cirth:

```css
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}
```

This rule keeps a focused element hidden too. For a skip link, which must
show when it receives focus, write it as
`.visually-hidden:not(:focus, :focus-within) { … }` instead, and give the
focused link a visible style of your own.

## Focusable content

Add `.sr-only-focusable` to `.sr-only` when an element should stay hidden
until it, or one of its descendants, receives focus. The usual example is a
skip link, which lets keyboard users jump past repeated content to the main
content:

```html
<a href="#main" class="sr-only sr-only-focusable skip-link">Skip to main content</a>

<main id="main" tabindex="-1">
  <h1>Dashboard</h1>
</main>
```

The link appears when it receives focus, for example when a keyboard user
presses Tab to reach it. Activating the link moves to the element with the
id `main`. `tabindex="-1"` lets a script or the link's fragment move focus
to that element, without adding it as an extra stop when people press Tab
([MDN: tabindex](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/tabindex)).

The visible link stays absolutely positioned, so it does not push the page
down. Cirth gives it the page's background and text colour, padding, a
radius and a z-index that puts it above elements that use Cirth's sticky
z-index and below its modal layers, so its text is readable over the content
around it.

Cirth does not set where the link appears (its insets, such as `top` and
`left`): it appears where it sits in the page, inside its nearest positioned
ancestor. To show a site-wide
skip link in a corner of the viewport, position it in your application
CSS. `skip-link` is your own class, not one of Cirth's:

```css
.skip-link:focus {
  position: fixed;
  inset-block-start: var(--cirth-space-3);
  inset-inline-start: var(--cirth-space-3);
}
```

## Choosing visible or hidden text

Prefer a visible label whenever it can help everyone. Use `.sr-only` when
the meaning is already clear on screen, for example from an icon, but a
screen reader needs words. Do not hide instructions, errors or changes of
state: sighted keyboard users and people with low vision need them too.

If `aria-label` already gives the complete name, you do not need hidden
text with the same words. Hidden text is often a better choice when it
should be translated and maintained with the visible markup.

## Common mistakes

- Do not put interactive elements inside a plain `.sr-only` wrapper. A
  focusable control must become visible when it receives focus.
- Do not use `.sr-only` for content that should be unavailable to every
  user. Use `hidden` instead.
- Do not hide important validation messages only from sighted users.
- Do not create a skip link whose target id does not exist.
- Do not remove the background that Cirth gives the visible link without
  checking its text against every background it can appear over.

## Related pages

- [Breaks and hidden content](/content/misc#hidden-content)
- [Button](/content/button)
- [Accessibility guide](/guides/accessibility)
