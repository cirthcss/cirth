---
layout: docs.njk
title: Reference
description: Every reference page of Cirth, by group, from text, forms and components to layout classes and utilities.
searchTerms: reference index elements components classes utilities contents
---

# Reference

Cirth styles HTML elements without classes. Choose the element that fits
your content; add a class only when the page needs it.
The tokens are listed in the [Token reference](/tokens), and the visual
system they set in [Foundations](/foundations/).

{#- The groups the sidebar marks `reference` (nav.js), in its order and
    with its labels: one list to keep, not two. Out of the sidebar's
    context, "Overview" names its group. #}
{%- for group in nav.sidebar %}{% if group.reference %}

## {{ group.text }}

<ul class="docs-reference-index">
{%- for item in group.items %}
  <li><a href="{{ item.link }}">{{ group.text + " overview" if item.text == "Overview" else item.text }}</a></li>
{%- endfor %}
</ul>
{%- endif %}{% endfor %}
