---
layout: docs.njk
title: Documentation
description: "Where to start with Cirth: install it, look up an element, see and change its visual system, or build an application flow."
searchTerms: docs overview start index contents
wide: true
---

# Documentation

Cirth styles the semantic HTML you write; add a class or change a token only
where your interface needs more.

{# Each destination is one link, a card link (a.card), whose name is its
    title, its sentence and "Learn more": the spaces between them keep the
    words apart in that name, and the arrow is not read. `id="reference"`
    keeps the address of the reference links this page once held: a link
    to /docs/#reference arrives on the Reference card, which :target marks
    (style.css). #}
<ul class="grid docs-destinations">
  <li><a class="card" href="/installation"><strong>Get started</strong> <span>Load Cirth and check your first page.</span> <span class="docs-destination-more">Learn more <span aria-hidden="true">→</span></span></a></li>
  <li id="reference"><a class="card" href="/reference/"><strong>Reference</strong> <span>Find the page for an HTML element, a form control, a component, a layout class or a utility.</span> <span class="docs-destination-more">Learn more <span aria-hidden="true">→</span></span></a></li>
  <li><a class="card" href="/foundations/"><strong>Foundations</strong> <span>See the colour, type, spacing, borders and motion that Cirth applies.</span> <span class="docs-destination-more">Learn more <span aria-hidden="true">→</span></span></a></li>
  <li><a class="card" href="/customization"><strong>Customization</strong> <span>Change tokens, choose a preset and set the colour scheme.</span> <span class="docs-destination-more">Learn more <span aria-hidden="true">→</span></span></a></li>
  <li><a class="card" href="/patterns/"><strong>Patterns</strong> <span>Plan common tasks: form errors, table filters, outcome messages, empty states and confirmations.</span> <span class="docs-destination-more">Learn more <span aria-hidden="true">→</span></span></a></li>
  <li><a class="card" href="/recipes"><strong>Recipes</strong> <span>Copyable compositions for application interfaces, built from Cirth's defaults and layout primitives.</span> <span class="docs-destination-more">Learn more <span aria-hidden="true">→</span></span></a></li>
</ul>
