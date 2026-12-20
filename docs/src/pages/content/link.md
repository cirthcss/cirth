---
layout: docs.njk
description: Create native links for navigation, understand their interaction states, and use Cirth's optional color modifiers.
---

# Link

Use an `<a>` element with an `href` when activating the text should navigate
to another page, file, or location. The `href` is the destination. Use a
native `<button>` instead when the control performs an action on the current
page.

{% demo "links" %}

A visited link takes `--cirth-link-visited-color`. Follow
<a href="/content/button/">this link to the Button page</a> and come back:
it will be shown in
<span class="docs-visited-swatch">--cirth-link-visited-color</span>, the
colour shown here.

## Native browser behavior

An `<a href>` can receive keyboard focus, works with the browser's link
commands, shows its destination, and can be copied or opened in another tab.
An `<a>` without `href` has none of this link behavior.

Browsers limit how a page can style visited links, to protect privacy. They
allow only a few colour changes and hide the visited colour from page
scripts. As a result, a visited link can keep its original underline colour
while its text colour changes.

## What Cirth adds

- Ordinary links use the primary text and underline color roles.
- `:hover`, `:active`, `:focus`, and a true `[aria-current]` use the active
  roles and show an underline.
- `:focus-visible` draws the standard focus outline.
- Visited links in running content use `--cirth-link-visited-color`.
  Navigation links, current links, links with a colour modifier and links
  that are or wrap cards keep the colour of their context.
- In class-enabled builds, a link with `.button` takes a button's
  appearance and keeps a link's behavior
  ([Button](/content/button#a-link-drawn-as-a-button)), and a link with
  `.card` is a whole card that leads to one place
  ([Card](/components/card#a-card-that-is-one-link)).
- An anchor with `role="button"` also receives button styling. The role does
  not make it a correct replacement for `<button>`.
- A link with `target="_blank"` ends with a small arrow
  ([below](#links-that-open-a-new-tab)).

`aria-current` identifies the link for the page or step currently being
shown. For example:

```html
<nav aria-label="Documentation">
  <a href="/installation/" aria-current="page">Installation</a>
  <a href="/compatibility">Compatibility</a>
</nav>
```

The browser exposes `aria-current="page"` to assistive technology. Cirth adds
the visual active treatment. Set it only on the current item.

## Links that open a new tab

A link with `target="_blank"` shows an arrow after its last word:

```html
<p>
  Read the <a href="https://example.com/guide" target="_blank"
  rel="noopener">deployment guide<span class="sr-only"> (opens in a new
  tab)</span></a> before a rollout.
</p>
```

- The arrow never wraps onto a line by itself: it stays with the link's
  last word.
- It takes the link's colour, and in forced colours mode (such as a
  Windows contrast theme) the system's link colour.
- It is silent: assistive technology reads the link's text only. Say that
  the link opens a new tab in its text, or in visually hidden text as
  above. `.sr-only` exists in class-enabled builds; in the classless build,
  write it in the visible text.
- A link drawn as a button or as a card, and a link that holds an image or
  an `svg`, show no arrow.
- The arrow is not mirrored in a right-to-left page. In a `.truncate` link
  it is clipped with the text.

The arrow's shape is `--cirth-icon-external`, a mask. Setting it to `none`
does not remove the arrow: it leaves a filled block. Cirth has no switch to
turn the arrow off; links that draw their own icon should drop it in favour
of the arrow.

## Modifiers

The class-enabled build provides `.secondary` and `.contrast` when a link
needs the corresponding color role:

```html
<a href="/settings" class="secondary">Account settings</a>
<a href="/release-archive" class="contrast">Release archive</a>
```

Use the default style for most links. Use colour to support the hierarchy
of the interface, not to carry a meaning that the text does not state.

## Custom links

`role="link"` tells assistive technology that an element is a link, and
Cirth styles it as a link. It does not add a destination or the browser's
link behavior: the application must make the element focusable, activate it
with Enter and navigate. Prefer `<a href>` whenever the destination is a URL.

## Common mistakes

- Do not use `href="#"` as a placeholder action. It changes the URL and can
  move focus to the top of the page.
- Do not add `role="button"` to a link merely to change its appearance: use
  `.button` (class-enabled builds). Link and button interaction differ,
  including Space-key behavior.
- Do not open a new tab without a clear reason and appropriate context for the
  user.
- Do not remove the focus outline unless an equally visible replacement is
  present.

## Related pages

- [Button](/content/button)
- [Navigation](/components/nav)
- [Accessibility guide](/guides/accessibility)
