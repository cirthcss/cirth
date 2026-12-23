---
layout: docs.njk
description: Display a person's portrait or initials inline with text, tables or flex rows using Cirth's .avatar class.
searchTerms: avatar portrait initials user photo
---

# Avatar

Use `.avatar` on an `<img>` or a `<span>` of initials to represent a person
in a table row, comment, menu or header. The class is available in
class-enabled builds only.

{% demo "avatar" %}

## Sizing and alignment

By default `.avatar` is a 24px circle (`aspect-ratio: 1`,
`border-radius: 50%`) with `object-fit: cover` for images. Its block margins
offset the 24px box against the surrounding line height so a default avatar
never makes a line of text or a table row taller.

- **In flex or grid rows:** `.avatar` sets `align-self: center` and
  `flex-shrink: 0`, so it stays circular and centred even beside long text
  in a narrow column.
- **Larger images:** set `width` and `height` attributes on `<img class="avatar">`
  (for example `width="40" height="40"`). Cirth drops the default 24px width
  when `width` is present.
- **Larger initials:** set `inline-size` and your own `font-size` on the
  `<span>`. The default initials size (`10.8px` at 14px base text) scales
  with `--cirth-base-size`, not with the avatar's custom width. Add
  `margin-block: 0` when placing a larger avatar flush inside a tight
  container, since the default negative block margin still applies.
- **Loading state:** combine `.avatar.skeleton` on an empty `<span>` with
  `aria-hidden="true"` to keep the circular placeholder while data loads.
  Keep an avatar placeholder empty so text line masks do not clip the
  circle. See [Skeleton](/components/skeleton).

## Accessibility

Give every avatar the right text alternative for its context:

- **Image beside a visible name:** use an empty `alt=""` so screen readers
  do not announce the person's name twice.
- **Standalone image:** put the person's name in `alt` (for example
  `alt="Ada Lovelace"`).
- **Initials beside a visible name:** add `aria-hidden="true"` to the
  `<span>` so assistive technology skips the repeated initials.
- **Standalone initials:** add `role="img"` and `aria-label` with the
  person's full name (`<span class="avatar" role="img" aria-label="Grace Hopper">GH</span>`).
  A plain `<span>` has a generic role and cannot carry an accessible name
  without `role="img"`.

In forced-colours mode (`forced-colors: active`), Cirth adds a 1px
`CanvasText` border to non-image avatars so the circle remains visible when
background fills are replaced.

## Common mistakes

- Putting `aria-label` on a plain `<span class="avatar">` without
  `role="img"`.
- Repeating the person's name in `alt` when the name is already written
  right next to the image.
- Increasing an initials avatar's width without increasing its `font-size`.
- Leaving text inside `<span class="avatar skeleton">`, which clips the
  circle.

## Related pages

- [Skeleton](/components/skeleton)
- [Table](/content/table)
- [Badge](/components/badge)
