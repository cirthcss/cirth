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
{%- if group.text == "Layout and composition" %}

<table>
  <caption>Choosing a layout primitive</caption>
  <thead>
    <tr>
      <th scope="col">Primitive</th>
      <th scope="col">Use when</th>
      <th scope="col">Behavior</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><a href="/layout/grid"><code>.grid</code></a></td>
      <td>Placing a collection of cards, tiles or panels into aligned columns</td>
      <td>Auto-fit CSS grid with <code>--cirth-grid-min-column</code> (256px) and <code>--cirth-grid-max-columns</code> (3 by default); items stretch to equal row height</td>
    </tr>
    <tr>
      <td><a href="/layout/row"><code>.row</code></a></td>
      <td>Laying out form fields or controls in equal-width lines that fill every wrapped row</td>
      <td>Flex row where each child grows from <code>--cirth-row-min-column</code> (192px) and wraps to fill the line cleanly when space runs out</td>
    </tr>
    <tr>
      <td><a href="/layout/actions"><code>.actions</code></a></td>
      <td>Grouping buttons or links at their natural label width</td>
      <td>Flex row with 8px gap, start-aligned, wrapping onto new lines without stretching buttons</td>
    </tr>
    <tr>
      <td><a href="/layout/toolbar"><code>.toolbar</code></a></td>
      <td>Placing a heading or count at the start and controls or filters at the end</td>
      <td>Flex bar with <code>justify-content: space-between</code>, wrapping cleanly when content exceeds the line</td>
    </tr>
  </tbody>
</table>
{%- endif %}
{%- endif %}{% endfor %}
