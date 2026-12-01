---
layout: docs.njk
framework: htmx
description: Use Cirth with htmx. Link it once in the page htmx swaps into; every fragment the server returns is styled on arrival.
---
{% from "guide.njk" import checkIt, nextSteps %}

htmx asks the server for HTML and swaps it into the page. Cirth's rules
apply to every matching element in the document, including HTML that htmx
adds later. Link the stylesheet once in the `<head>` of the
initial full document. Fragments returned later reuse that global CSS and
need no stylesheet link of their own.

## 1. Link it

In the layout the server renders, next to htmx:

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="/css/cirth.min.css">
  <script src="/js/htmx.min.js" defer></script>
</head>
```

Serve the file the way your backend serves static files (see its guide, or
the [CDN link](/installation/#cdn)). With `hx-boost`, htmx swaps the body and
keeps the head, so the stylesheet loads once for the whole visit.

## 2. Return plain fragments

A fragment is ordinary HTML, with the states Cirth reads written as
attributes:

```html
<article>
  <header>Subscribe</header>
  <label>
    Email
    <input type="email" name="email" aria-invalid="true" aria-describedby="email-error">
    <small id="email-error">That address bounced.</small>
  </label>
</article>
```

Cirth colours the `<small>` as an error because it follows the invalid
field directly.

Cirth draws a spinner on an element while it has `aria-busy="true"`. Set
the attribute on the element a request updates (a region or the button,
not a form or a field, where Cirth draws no spinner) when the request
starts, and
remove it when the response arrives, for example from htmx's
`htmx:beforeRequest` and `htmx:afterRequest` events. Do not leave it on an
element that htmx only hides, such as an `htmx-indicator`: assistive
technology would read that element as loading all the time
([Loading](/components/loading)).

## 3. Check it

{{ checkIt() }}

Swap the same markup in with `hx-get`: it arrives styled.

{{ nextSteps() }}
