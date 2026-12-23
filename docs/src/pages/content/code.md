---
layout: docs.njk
description: Mark up source code, keyboard input, program output, and preformatted blocks with the matching native HTML elements.
---

# Code

Use these elements for source code, input from the user and output from a
program. HTML has a separate element for each. Cirth gives them all
its code font and keeps their different meanings.

{% demo "code" %}

## Choosing the element

| Element | Use it for |
| --- | --- |
| `<code>` | A fragment of source code, a command, a file name, or another machine-readable identifier |
| `<kbd>` | Input the user should enter with a keyboard, voice command, or other input device |
| `<samp>` | Output produced by a program or system |
| `<var>` | A variable or placeholder in a formula, command, or piece of prose |
| `<pre>` | Text whose spaces and line breaks must be preserved, usually a block of code or output |

`<pre>` preserves whitespace but does not identify its contents as source
code. Nest `<code>` or `<samp>` when that meaning matters.

## Native browser behavior

Browsers keep the spaces and line breaks inside `<pre>`. Inline elements
such as `<code>` stay part of the sentence around them. These elements do
not run code, copy it or add syntax highlighting: those features need your
application's code or another stylesheet.

By default a long line in `<pre>` does not wrap, so the block scrolls
horizontally. Add `tabindex="0"` when a `<pre>` block can scroll, so keyboard
users can focus it and scroll it.

## What Cirth adds

- All five elements use Cirth's code font; `<code>`, `<samp>`, `<var>` and
  `<pre>` use `--cirth-code-color`, while `<kbd>` uses
  `--cirth-code-kbd-color` (`--cirth-ink-strong`).
- Inline `<code>` and `<samp>` can break long tokens without widening the
  document.
- `<kbd>` is a key cap: the raised surface with the control's edge, light
  in the light scheme and dark in the dark one, as tall as the line less
  2px, so a line or a table row never grows. A key is at least square, and
  a combination of nested `<kbd>` draws one cap per key, none around them.
- `<var>` is italicized without a surrounding chip.
- `<pre>` receives a recessed surface, border, horizontal scrolling, and a
  visible focus outline.
- A direct `<code>` or `<samp>` inside `<pre>` becomes a padded block without
  a second background or font-size adjustment.

The main surface tokens are `--cirth-code-background-color`,
`--cirth-code-color`, `--cirth-code-kbd-background-color`, and
`--cirth-code-kbd-color`.

## Common mistakes

- Do not use `<code>` only to obtain a monospace font. Use it when the text is
  code or a machine-readable token.
- Do not put raw angle brackets inside an HTML example. Escape them as
  `&lt;` and `&gt;` so the browser displays them as text.
- Do not assume a scrollable `<pre>` is keyboard-reachable. Add
  `tabindex="0"` when overflow is possible.
- Do not use `<pre>` to align ordinary page content with spaces.

## Related pages

- [Text and headings](/content/typography)
- [Overflow auto](/layout/overflow-auto)
- [Print](/utilities/print)
