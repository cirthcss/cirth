---
layout: docs.njk
description: Show loading placeholders with .skeleton while asynchronous content arrives, preserving line height and table column layout.
searchTerms: skeleton placeholder shimmer loading ghost
---

# Skeleton

Use `.skeleton` to show placeholder shapes while asynchronous content loads
after the initial page render, such as a `fetch` request, an HTMX or Turbo
partial update or a streamed section. Do not add skeletons to content the
server already renders in the initial HTML. The class is available in
class-enabled builds only.

{% demo "skeleton" %}

## How `.skeleton` works

- **Busy region and native state:** put `aria-busy="true"` on the region
  being loaded and `aria-hidden="true"` on the placeholder rows or blocks.
  When a busy region contains `.skeleton` elements
  (`[aria-busy="true"]:has(.skeleton)`), Cirth automatically hides the
  `aria-busy` spinner so the region shows one loading indicator instead of
  both.
- **Text lines without layout shift:** place representative text inside a
  text placeholder (`<span class="skeleton">Ada Lovelace</span>`). Cirth
  hides the text colour, masks each line to a `1em` band inside its `1lh`
  line box, and hides any descendant elements (`visibility: hidden`) so
  invented text stays out of the tab order. In a table, give each cell
  representative placeholder text matching the expected column width so
  columns do not jump when real data arrives.
- **Blocks and avatars:** an empty element such as
  `<div class="skeleton" style="block-size: 5rem"></div>` renders as a
  rounded block using your height or `aspect-ratio`. Combine
  `<span class="avatar skeleton"></span>` (kept empty) for circular avatar
  placeholders.
- **Non-interactive elements only:** apply `.skeleton` to non-interactive
  elements (`<span>`, `<p>`, `<div>`, `<strong>`, `<code>`). Do not apply
  `.skeleton` directly to an `<a href>` or `<button>` inside
  `aria-hidden="true"`, because interactive elements remain focusable by
  keyboard.
- **Motion and forced colours:** a lighter shimmer crosses placeholders
  every 1.5s inside `prefers-reduced-motion: no-preference` and stops under
  `prefers-reduced-motion: reduce`. In `forced-colors: active`, Cirth draws
  each placeholder as a static `Canvas` box with a 1px `GrayText` outline
  and keeps placeholder text invisible.

## Loader responsibilities and announcements

CSS only draws the placeholder shapes. Your application's loader must:

1. set `aria-busy="true"` on the loading container and insert the
   `aria-hidden="true"` placeholders before starting the request;
2. replace the placeholders with the loaded content when the request
   succeeds, or replace them with an error message (such as a `.notice.error`
   with a retry action) if the request fails;
3. clear `aria-busy` (`removeAttribute("aria-busy")` or `aria-busy="false"`)
   in **both** success and failure paths so the region is never stuck busy;
4. announce the outcome or error in a persistent status region already in
   the DOM (for example `<p role="status" class="sr-only"></p>` outside the
   busy container), because placeholders carry `aria-hidden="true"` and
   announce nothing on their own.

```html
<!-- Persistent status region already in the page DOM -->
<p id="members-status" role="status" class="sr-only"></p>

<section id="members-panel" class="card" aria-busy="true" aria-labelledby="members-heading">
  <header><h2 id="members-heading">Members</h2></header>
  <p class="skeleton" aria-hidden="true">Loading member directory entries...</p>
</section>
```

> **Note on assistive technology testing:** test live-region announcements
> with real screen readers (VoiceOver, NVDA or JAWS) in your application
> before relying on specific wording or timing; automated DOM checks cannot
> verify how a screen reader announces asynchronous updates.

## Common mistakes

- Leaving placeholders on screen or keeping `aria-busy="true"` after a
  failed request.
- Putting `.skeleton` on an `<a href>` with `aria-hidden="true"`, which
  leaves a hidden link in the tab order.
- Using identical short placeholder text across every table column, causing
  columns to jump when real data loads.
- Adding skeletons to pages that already arrive complete from the server.

## Related pages

- [Loading](/components/loading)
- [Avatar](/components/avatar)
- [Empty, no results, failed to load](/patterns/empty-states)
- [Report an outcome](/patterns/outcomes)
