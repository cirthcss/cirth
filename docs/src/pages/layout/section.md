---
layout: docs.njk
description: Divide a page into titled subjects with the semantic section element and Cirth's content-flow spacing.
---

# Section

Use `<section>` for a separate subject within a page when that subject needs
a heading. The element adds structure to the document; Cirth adds the
vertical space between the section and the content around it.

{% demo "section" %}

## Native meaning

A section is one part of the document, about one subject. Its heading gives
it a name that browsers and assistive technologies can use when they present
the structure of the page.

Choose the heading level from the document hierarchy. In the example, both
sections are children of the page's `<h1>`, so each starts with `<h2>`. Do not
choose `<h4>` merely because its default appearance seems smaller. Use CSS for
appearance and keep heading levels meaningful.

A `<div>` is more appropriate when a wrapper exists only for layout or
styling and does not introduce a new subject.

## What Cirth adds

A section that follows another element in a block container gets
`--cirth-flow-section` above it, one and a half times `--cirth-spacing` by
default. Consecutive sections that are direct children of `<main>` get the
larger `--cirth-flow-chapter`, twice `--cirth-spacing` by default. The first section after the page's
introduction (a `header` that is a direct child of `<main>`) gets
`--cirth-flow-section`: the same distance that an `h2` keeps from the
paragraph before it on a page without sections.

The space depends on the element before the section. A section at the
start of its container has no space above it.

## Removing the section gap

A layout of full-width bands that touch each other may need no space between
sections. Remove it in that layout, in your application CSS:

```css
.landing :where(section) {
  margin-block-start: 0;
}
```

## Common mistakes

- Do not use `<section>` as a general wrapper when a `<div>` describes the
  content more accurately.
- Do not leave a section unnamed when a heading can state its subject.
- Do not skip heading levels to obtain a smaller visual style. The heading
  structure and the type scale solve different problems.

## Related pages

- [Text and headings](/content/typography#headings)
- [Landmarks](/layout/landmarks)
- [Document](/layout/document)
