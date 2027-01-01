---
layout: docs.njk
description: Build a current, accessible modal with the native dialog element, Cirth styling and progressive enhancement.
searchTerms: dialog modal popup overlay lightbox
---

# Dialog

Use a modal dialog when a short interaction must be resolved before the person
continues with the page. The native `dialog` element supplies modal semantics,
focus behavior, keyboard dismissal and the browser's top layer. Cirth supplies
the backdrop and card presentation.

{% demo "modal" %}

The button opens the dialog over this page; Cancel, the close button and
Escape close it. Your own page needs a browser with button commands, or the
script in [Opening and closing](#opening-and-closing); this site supplies an
equivalent script for its live examples.

`aria-labelledby` points to the heading's `id` and gives the dialog an
accessible name. The `section.card` is the visible panel. When opened with
`showModal()` (`dialog:modal`), the dialog box sizes to the panel while
`dialog::backdrop` paints the dimmed overlay, so native `closedby="any"`
light-dismiss clicks outside the panel close the dialog where the browser
supports `closedby` (Cirth does not polyfill it). A non-modal `<dialog open>`
renders in normal document flow without covering the page. When a tall
dialog's content exceeds the viewport height, the panel scrolls internally
while its `header` and `footer` bands stay pinned on viewports at least
`30rem` tall. You can also wrap the dialog's header, body and footer inside a
single `<form>` (either `<dialog><form method="dialog">` or inside
`section.card` / `article`) without resorting to `form="id"`.

The panel is a `section` with `.card` because its `header` and `footer`
must belong to it: inside a plain `div` they would count as the page's
banner and contentinfo landmarks, announced inside the dialog. An unnamed
section adds nothing to the accessibility tree. `article` remains supported, and is the right element when the dialog shows
a self-contained item, such as a preview of a post; alongside a direct
`<form>`, it is the panel element in classless builds, which have no `.card`.

## In the browser

Cirth draws the dialog; the browser makes it modal. A short summary of
what the platform does, with MDN as the reference:

- **`showModal()` and `open` are not the same.** `showModal()` (or the
  `show-modal` command) puts the dialog in the top layer, makes the rest of
  the page inert, moves focus inside and lets Escape close it. The `open`
  attribute, or `show()`, only displays it: the page stays interactive and
  nothing traps focus.
- **Name, focus, a way out.** Name the dialog with `aria-labelledby`.
  Focus goes to the first focusable element, or the one with `autofocus`;
  choose it for the task. The example puts `autofocus` on Cancel, so Enter
  never deletes. Always keep a visible way to close.
- **Commands and the browser floor.** `commandfor` and `command` need
  Chrome 135, Firefox 144 or Safari 26.2, newer than Cirth's floor
  (Chrome 123, Firefox 130, Safari 18.2). Keep the script below as the
  path that works everywhere Cirth does.

MDN:
[`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog),
[`showModal()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal),
[`commandfor`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button#commandfor).

## Opening and closing

`commandfor` connects a button to the `id` of the element it controls.
`command` names the action:

- `show-modal` opens the dialog as a modal.
- `close` closes it directly.
- `request-close` first fires the `cancel` event, then closes the dialog
  unless your code cancels that event.

A form with `method="dialog"` closes its containing dialog instead of sending
a network request. The activated submit button's `value` becomes
`dialog.returnValue`, which application code can inspect in the `close` event.
That value reports the choice; it does not delete data or confirm an operation
by itself.

Button commands are supported in
[Chrome 135](https://developer.chrome.com/release-notes/135),
[Firefox 144](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/144)
and [Safari 26.2](https://webkit.org/blog/17640/webkit-features-for-safari-26-2/).
Those versions are newer than Cirth's browser floor. When opening the modal is
essential, use the widely supported DOM methods as the compatibility path:

```js
// Only where the browser does not run button commands itself, so a
// command never runs twice.
if (!("command" in HTMLButtonElement.prototype)) {
  for (const button of document.querySelectorAll("button[commandfor]")) {
    button.addEventListener("click", () => {
      const dialog = document.getElementById(button.getAttribute("commandfor"));
      if (!(dialog instanceof HTMLDialogElement)) return;
      const command = button.getAttribute("command");
      if (command === "show-modal") dialog.showModal();
      if (command === "close") dialog.close();
      if (command === "request-close") {
        if (typeof dialog.requestClose === "function") dialog.requestClose();
        else dialog.close();
      }
    });
  }
}
```

The script reads the same `commandfor` and `command` attributes, so every
button in the markup, the close icon included, works in both kinds of
browser with one set of markup. Use `showModal()`: setting `open` or
calling `show()` does not make the dialog modal. On older browsers where
`dialog.requestClose` is unavailable, the `dialog.close()` fallback does
not fire the `cancel` event, so any guard that relies on `cancel` must also
handle that path.

A button with `command="close"` or `command="request-close"` is drawn as
the neutral button in every build, including the classless builds, so a
Cancel button in a confirmation dialog does not compete with the primary
confirming action even without `.secondary`. The header close icon
(`.close`, an empty `button` with `command="close"` or `command="request-close"`,
or `a[rel="prev"]`) keeps its transparent icon presentation, and
explicit variants such as `.danger` or `.ghost` still win when added.

## Native browser behavior

`showModal()` puts the dialog in the top layer, a layer that the browser
keeps above the rest of the page. So the overflow of an ancestor cannot clip
the dialog, and no `z-index` can put content above it. While the modal is
open, the rest of the document is inert (it cannot be focused or
activated), and the browser moves focus into the dialog by its own rules.

Escape fires the `cancel` event before the dialog closes. Your code can
cancel that event when closing would be unsafe, but only after a user
activation: if the reader presses Escape again without one, the browser may
close the dialog anyway
([MDN: cancel event](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/cancel_event)).
Always offer another clear way to close the dialog.

## Behavior

When opened with `showModal()`, Cirth centres the `dialog` box sized to its
panel (`--cirth-modal-max-width`, 43.75rem by default) and paints the dimmed
overlay on `dialog::backdrop`. A non-modal `<dialog open>` renders in normal
document flow with card elevation and no backdrop. The panel is never taller
than the viewport; long content scrolls inside it while `header` and `footer`
bands stay pinned on viewports at least `30rem` tall, with
`scroll-padding-block` (`6rem`) keeping focused controls clear of both bands.

The header band uses a flex row, so place `<button class="close">` after the
heading in DOM and screen-reader order (existing markup that places `.close`
first stays aligned at the inline end). A direct subtitle `<p>` following
the heading wraps onto the next row under the title; an `<hgroup>` keeps the
title and subtitle together beside the close button.

A footer that holds only actions, plain `a[href]` links, forms or a
[line of actions](/layout/actions) places them on one line at the end of the
band, 8px apart by default, and wraps them with the same gap when the dialog
is narrow. A footer that also holds text keeps the normal block flow.

A header control with `.close` becomes a close icon. The classless builds,
which have no classes, recognise an empty `button` with `command="close"`
or `command="request-close"` (or a link `a[rel="prev"]`) as the close icon,
leaving labelled close buttons in the footer styled as neutral buttons. Write
the classless close button with no whitespace or child nodes between its tags
(`<button type="button" command="close" aria-label="Close"></button>`), because
CSS `:empty` does not match spaces or line breaks; give it an accessible name
with `aria-label` (or `aria-labelledby`) and a real close action. In
class-enabled builds, `.close` does not depend on `:empty`.

The unscoped builds (default and classless) stop the page from scrolling
with `html:has(dialog:modal)`: `:modal` limits this to a dialog that is really
modal. The scoped builds cannot style the document root, so the application
that hosts them must stop the page from scrolling when needed.

The backdrop fades in and the card moves into place with `@starting-style`.
Browsers differ in their support for an exit animation, because not all of
them keep the dialog in the top layer while it closes. Without the
animation, the dialog still closes at once. When the user asks for reduced
motion, movement stops and the dialog fades over `--cirth-motion-state`
(150ms).

## Presentation and application logic

Cirth styles the dialog. The browser opens and closes it and manages the
modal state. Your application handles the decision that the dialog asks for,
including authorisation, network requests, errors and irreversible work.

For a destructive confirmation, do not perform the action merely because the
dialog closed. Check `returnValue` or the activated control, then run the
operation and report its result.

## Accessibility

- Give every dialog a concise accessible name with `aria-labelledby` or
  `aria-label`.
- Keep at least one obvious close or cancel control.
- Put initial focus on a useful control or explanatory element when the
  browser's default is not suitable. Test the resulting order with a keyboard
  and screen reader.
- Use a modal only when interaction with the background must pause.
- Keep confirmation text specific. State the object and consequence rather
  than asking a vague "Are you sure?".

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-modal-background-color` | Dialog card surface |
| `--cirth-modal-sectioning-background-color` | Dialog header and footer band surface |
| `--cirth-modal-border-radius` | Dialog card corner radius |
| `--cirth-modal-padding` | Dialog card interior padding |
| `--cirth-modal-box-shadow` | Dialog elevation |
| `--cirth-modal-max-width` | Card width cap |
| `--cirth-modal-overlay-background-color` | Viewport backdrop |
| `--cirth-modal-overlay-backdrop-filter` | Backdrop filter |
| `--cirth-icon-close` | Close icon |

## Common mistakes

- Adding the `open` attribute in application markup and expecting modal
  behavior.
- Styling a `div` with `role="dialog"` and expecting the browser to provide
  top-layer, inertness and focus behavior.
- Using invoker commands without a fallback for Cirth's supported older
  browsers.
- Treating `method="dialog"` as the application operation itself.
- Forgetting that with a scoped build, the host page must stop the page from
  scrolling.

## Related

- [Popover](/components/popover), for non-modal transient content.
- [Card](/components/card), for the inner surface and the choice of element.
- [Confirm a destructive action](/patterns/destructive-action)
- [Compatibility](/compatibility)
- [Reduced motion](/guides/accessibility#reduced-motion)
