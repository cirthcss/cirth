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
