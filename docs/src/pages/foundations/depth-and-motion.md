---
layout: docs.njk
tokenTools: true
description: Cirth's depth and motion foundations, the two shadows, the stacking scale and transition timing, with their tokens, values and an override.
---

{% from "foundation-specimens.njk" import specimens %}

# Depth and motion

Depth is two shadows, one per level that rises: a card's contact shadow
and the overlay's wider one for dialogs, popovers and dropdown lists. In
dark the page has little room below it, so shadows are denser and the
overlay is also lighter than what it covers. Motion is one transition
for every state change, and it stops when the reader asks for reduced
motion.

## Shadows, stacking and timing

{{ specimens(foundations.depth, "Depth and motion tokens: sample, token and role, value") }}

A modal dialog opened with `showModal()` sits in the browser's top layer,
above every `z-index`; the stacking scale orders what is not in it.
Every [motion and depth token](/tokens#motion-depth-and-layering) is in
the reference.

## Override

Flat surfaces: set the shadows to a zero shadow rather than `none`, so a
component that composes a shadow from the token still gets a valid value.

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

Under `prefers-reduced-motion: reduce`, Cirth sets transitions to the
instant step whatever you choose here. A busy indicator keeps moving,
because stopping it would say something different. Animations of your own
are yours to reduce.

## Related pages

- [Colors: elevation](/colors#elevation)
- [Customization: motion](/customization#motion)
- [Accessibility and user preferences](/guides/accessibility)
- [Token reference: motion, depth and layering](/tokens#motion-depth-and-layering)
