---
layout: docs.njk
tokenTools: true
description: Cirth's depth and motion foundations, the two shadows, the stacking scale and transition timing, with their tokens, values and an override.
---

{% from "foundation-specimens.njk" import specimens %}

# Depth and motion

Cirth uses two shadows, one for each raised level: a card's close shadow,
and a wider one for overlays such as dialogs, popovers and a select's picker.
In the dark scheme a shadow is harder to see, so shadows are denser and an
overlay is also lighter than what it covers. Motion is one transition for
every change of state, and it stops when the reader asks for reduced
motion.

## Shadows, stacking and timing

{{ specimens(foundations.depth, "Depth and motion tokens: sample, token and role, value") }}

A modal dialog opened with `showModal()` is in the browser's top layer,
above every `z-index`; the stacking scale orders everything else.
Every [motion and depth token](/tokens#motion-depth-and-layering) is in
the reference.

## Override

For flat surfaces, set the shadows to a transparent shadow of zero size
rather than `none`, so a component that builds a shadow from the token still
gets a valid value.

```css
:root {
  --cirth-card-box-shadow: 0 0 0 transparent;
  --cirth-box-shadow: 0 0 0 transparent;
}
```

Quicker state changes:

```css
:root {
  --cirth-transition: var(--cirth-duration-fast) var(--cirth-ease-out);
}
```

The override reaches every Cirth transition built on the token, such as
those of buttons, links and fields, the switch's thumb, a segmented
option's fade and a card link's press.

Under `prefers-reduced-motion: reduce`, Cirth makes transitions instant,
whatever you choose here. A busy indicator keeps moving, because stopping it
would suggest that nothing is happening. Reduce your own animations
yourself.

## Related pages

- [Colors: elevation](/colors#elevation)
- [Customization: motion](/customization#motion)
- [Accessibility and user preferences](/guides/accessibility)
- [Token reference: motion, depth and layering](/tokens#motion-depth-and-layering)
