---
layout: docs.njk
description: Present non-modal transient content with the native popover attribute and Cirth's overlay surface.
---

# Popover

Use the HTML `popover` attribute for content that appears over the page for a
short time and does not block the rest of it, such as a hint, a list of
actions or a small form. The browser shows the element in the top layer,
can close it, and connects it to the button that opens it. Cirth styles the
panel.

{% demo "popover" %}

`popovertarget` points to the popover's `id`. The button opens and closes the
popover with the pointer or the keyboard. `aria-describedby` points to the
same text, so assistive technology can announce it as a description of the
button. That is useful for a hint like this one, but not every popover needs
it.

## Browser behavior and the top layer

An open popover is in the top layer, a layer that the browser keeps above the
rest of the page. An ancestor's overflow cannot clip it, and it does not
need a larger `z-index` than the rest of the page. Unlike a modal dialog, it
leaves the rest of the page usable.

`popover` without a value means `popover="auto"`. An auto popover closes when
the person clicks outside it or presses Escape ("light dismiss"). The
browser also manages the link with the button that opens it and the
`:popover-open` state.

`popovertargetaction` can be `show`, `hide` or `toggle`; `toggle` is the
default. Your code can also use `showPopover()`, `hidePopover()` and
`togglePopover()`.

A popover is not a dialog: it does not trap focus or make the page inert,
and it is not announced as a dialog unless you give it that role. Use a
[modal](/components/modal) when the reader must answer before going on.
See MDN on the
[`popover` attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/popover)
and the
[Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API).

## Command menus with `<menu>`

Cirth styles native `<menu>` lists inside a popover (`<menu popover>` or
`<div popover><menu>...</menu></div>`) as vertical command menus with no menu
classes: tight 4px popover padding when `<menu>` is the popover itself or its
only child (matching `select::picker(select)`), no list bullets, full-width
start-aligned button and link rows (32px tall on fine pointers, 44px on coarse
pointers), `--cirth-secondary-surface` hover fills and subtle `<hr>` dividers.
In class-enabled builds, `.danger` tints destructive commands in error ink:

```html
<button type="button" class="secondary" popovertarget="row-actions">Actions</button>

<menu id="row-actions" popover>
  <li><button type="button">Edit</button></li>
  <li><a href="/duplicate">Duplicate</a></li>
  <li><hr></li>
  <li><button type="button" class="danger">Delete</button></li>
</menu>
```

A filter panel can contain an ordinary form:

```html
<button type="button" popovertarget="filters">Filters</button>

<form id="filters" popover>
  <label>
    Status
    <select name="status">
      <option value="">Any</option>
      <option value="open">Open</option>
    </select>
  </label>
  <label><input type="checkbox" name="mine"> Only mine</label>
  <button type="submit">Apply</button>
</form>
```

These remain a list of buttons and links, and a form. The `popover` attribute
does not turn their contents into an ARIA menu or dialog. Outside a command
`<menu>`, `<button command="hide-popover">` and
`<button popovertargetaction="hide">` receive the neutral secondary button
treatment automatically in every build.

## Popover modes and status families

Cirth styles these neutral modes in every build:

- an empty value, as produced by the bare `popover` attribute;
- `popover="auto"`;
- `popover="hint"`.

A bare `popover="manual"` stays unstyled so application chrome and tooling
overlays are not redecorated. In class-enabled builds, adding a status
family (`.success`, `.warning` or `.error`) opts **any** popover mode,
`popover="manual"` included, into the tinted popover surface (opaque tint,
family edge and family link colour, matching [Notices](/components/notice)).

{% demo "popover-families" %}

- **Always name the status in words:** in forced colours (`forced-colors: active`)
  and print, every popover draws the same `Canvas` box. Start the message
  with the outcome word ("Saved.", "Queued.", "Failed.") so meaning never
  depends on colour alone.
- **Not an announcement:** adding `.success`, `.warning` or `.error` styles
  the surface and does not announce the popover to screen readers. When an
  asynchronous action finishes, announce the outcome through a persistent
  status region (`role="status"` or `aria-live="polite"`) already present in
  the DOM rather than relying on a popover opening. Test announcements with
  real screen readers in your application.

Browsers support `hint` more recently than `auto`; check
[Compatibility](/compatibility) before you depend on it. On browsers at
Cirth's floor that do not support `popover="hint"`, the browser falls back
to `popover="manual"`, so the popover does not light-dismiss; use
`popover="auto"` or include an explicit Dismiss button if you target those
browsers. `dialog[popover]` keeps the dialog component's presentation.

## Toast-like placement (application recipe)

Cirth provides the tinted surface (`<div popover="manual" class="success">`)
and nothing else: timing, queueing, dismissal and screen-reader
announcements belong to your application. To place a manual status popover
in the end corner of the viewport instead of the centre, add your own
application CSS and pair the popover with a persistent status region in the
page DOM:

```html
<!-- Keep this region in the DOM on load; update its text when the toast opens. -->
<div id="app-status" role="status" class="sr-only"></div>

<div id="save-toast" popover="manual" class="success app-toast">
  <p><strong>Saved.</strong> Deployment settings updated.</p>
  <button type="button" popovertarget="save-toast" popovertargetaction="hide" class="secondary">
    Dismiss
  </button>
</div>
```

```css
/* Application CSS, not part of Cirth. */
.app-toast[popover="manual"] {
  inset-block: auto var(--cirth-space-4);
  inset-inline: auto var(--cirth-space-4);
  margin: 0;
  inline-size: min(24rem, calc(100% - var(--cirth-space-4) * 2));
}

@media print {
  .app-toast[popover="manual"] {
    display: none;
  }
}
```

Keep a visible Dismiss button inside `popover="manual"` because manual
popovers do not light-dismiss. On narrow screens (390px and 320px), a
bottom-corner toast can sit over the lower controls of a screen: reserve
matching bottom space on `main` (or place toasts away from sticky footers)
so a focused control is never obscured (WCAG 2.4.11).

## Behavior

Cirth hides the popover modes it styles until `:popover-open`, also in a
browser that does not know the attribute. So extra content never appears in
the page by accident; for the same reason, keep essential instructions
outside the popover too.

An open popover gets the panel background, the container radius, a border,
padding, a shadow and a maximum width, `--cirth-popover-max-width`. The text
size and the layout inside do not change. Cirth centres the panel with
`inset: 0` and automatic margins. To place it next to the button that opens
it, add your own positioning rules.

Where browsers support it, the panel fades in and moves into place, and
fades out. A `hint` grows from its top edge, the side that faces a button
above it. When the user asks for reduced motion, it only fades.

## Positioning

Cirth centres every popover and adds no placement of its own. The centred
placement works for a small panel, but a hint can cover the button that
opens it. Where your target browsers support anchor positioning, a popover
opened by a `popovertarget` button is anchored to it, and one line places
it below:

```css
[popover="hint"] {
  position-area: block-end;
  margin: var(--cirth-space-1) 0 0;
}
```

When you change the placement, set the popover's inset or anchor
properties and its margins together, so that other layout rules do not
leave one side automatic and move the panel.

Cirth is in a cascade layer, so a rule of your application outside a layer
wins. Make sure that broad rules, such as `:last-child { margin-bottom: 0 }`,
do not match popovers, unless you want to move the panel.

## Accessibility

- Keep hint content supplementary. Essential instructions belong in the page.
- Add `aria-describedby` when a hint describes its trigger. Do not add it to a
  menu or form merely because they use a popover.
- Use `type="button"` for an invoker inside a form unless it should also submit.
- Give a separate trigger to supplementary information instead of attaching
  `popovertarget` to a destructive or submit action.
- Keep the semantics of the content inside. Links, buttons and form controls
  still need their normal labels and behavior.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-popover-background-color` | Overlay surface |
| `--cirth-popover-border-color` | Surface edge |
| `--cirth-popover-color` | Text colour |
| `--cirth-popover-box-shadow` | Overlay elevation |
| `--cirth-popover-max-width` | Width cap |
| `--cirth-popover-border-radius` | Surface radius (defaults to `--cirth-card-border-radius`) |

## Common mistakes

- Assuming `popover` makes content modal.
- Using a hidden popover for instructions required to complete a form.
- Styling or scripting a manual popover as if it had auto light-dismiss.
- Adding menu roles without implementing the corresponding keyboard model.
- Expecting Cirth to anchor the panel to its trigger.

## Related

- [Dialog](/components/modal), for a blocking interaction.
- [Select](/forms/select), for a choice among values; its picker takes the
  same overlay surface where the browser lets a page style it.
- [Compatibility](/compatibility)
