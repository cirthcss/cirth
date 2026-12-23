---
layout: docs.njk
description: Decide whether Cirth's semantic HTML, CSS-only delivery, customization model and tested accessibility baseline fit your project.
faq:
  - q: Do I need JavaScript to use Cirth?
    a: >-
      No. Cirth distributes CSS and has no runtime JavaScript. Your
      application can still use JavaScript for data, state and behavior.
  - q: Is a build step required?
    a: >-
      No. You can use the CDN link from
      <a href="/installation/#cdn">Installation</a>. If your project
      already bundles CSS, install the package and import it instead.
  - q: Does Cirth work with my framework?
    a: >-
      Cirth styles the HTML produced by client frameworks, server templates
      and static site generators. See the
      <a href="/framework-guides">framework guides</a> for exact setup.
  - q: Does Cirth make every interface accessible?
    a: >-
      No framework can guarantee that. Cirth tests its own defaults and
      documentation as a baseline. Your content, labels, validation and
      application behavior still need review. See
      <a href="/guides/accessibility">Accessibility</a>.
  - q: What does the package contain?
    a: >-
      Four compiled CSS builds (each includes its print rules), the opt-in
      editorial layer, two token presets (material and metro) and token JSON.
      It contains no runtime JavaScript and no published Sass API. See
      <a href="/package">Package and builds</a>.
  - q: Where can I read about the name and license?
    a: >-
      <a href="/about">About</a> explains the project, its relationship to
      Pico CSS, the name and the Apache 2.0 code license. Brand assets have
      separate terms on the <a href="/brand">Brand</a> page.
---

# Why Cirth

Use this page to decide whether Cirth fits your project. Cirth is a
semantic-first CSS framework for web application interfaces: internal tools,
administration panels, MVPs and screens written directly in HTML. You write
standard elements (`form`, `table`, `dialog`, `details`, `nav`) and load
one stylesheet to get application-density defaults with no component
runtime. A few optional classes add layout primitives and common
application patterns; an opt-in [editorial layer](/editorial) restores
reading typography and measure for text pages.

<div class="overflow-auto docs-table-scroll" tabindex="0" role="region" aria-label="Cirth at a glance">
<table>
<caption>Cirth at a glance</caption>
<tbody>
<tr><th scope="row">API</th><td>Standard HTML, plus a small set of optional classes</td></tr>
<tr><th scope="row">Runtime</th><td>No distributed JavaScript</td></tr>
<tr><th scope="row">Rendering</th><td>Client, server and static output</td></tr>
<tr><th scope="row">Customization</th><td>CSS custom properties in one cascade layer</td></tr>
</tbody>
</table>
</div>

## HTML is the API

Start with the element that describes the content:

```html
<article>
  <header>
    <h2>Invite a teammate</h2>
  </header>

  <label>
    Email
    <input type="email" name="email" autocomplete="email" required>
  </label>

  <footer>
    <button type="submit">Send invite</button>
  </footer>
</article>
```

The `article` groups a self-contained piece of content. Its `header` names
that content, the `label` gives the field an accessible name (the text a
screen reader announces for it), and the `footer` holds its action. The
browser knows these relationships without Cirth. Cirth adds the card
surface, typography, spacing and control styles.

The meaning stays in the markup, so the markup is still useful if you
replace Cirth later.

## Browser features remain browser features

Cirth styles native controls instead of recreating them. A `details`
element expands and collapses because the browser implements that behavior.
A `dialog` can be shown as a modal through the browser's dialog API. A
`popover` can enter the top layer, which is the browser-managed layer above
normal page content.

Cirth adds the appearance and a few behaviors that CSS alone can provide.
It does not manage application state, data submission or business rules.

<span id="pure-css-nothing-to-run"></span>

## No runtime to initialize

The published package has no JavaScript runtime. There is no component tree
to mount and no Cirth state to synchronize with the DOM.

Your application may still need JavaScript. A confirmation dialog, for
example, needs application logic to decide what is being confirmed and what
happens next. Cirth only styles the dialog and its controls.

## Works with different renderers

Cirth styles the elements on the page, whatever tool produced them. A
button rendered by Laravel, Django, React, Vue or a static site generator is
still a `button` in the browser.

This makes Cirth a practical fit for server-rendered applications and for
projects that change rendering tools over time. Stack-specific setup is
limited to loading global CSS. The [framework guides](/framework-guides)
show where that import belongs.

## Customization uses CSS

Cirth exposes `--cirth-*` custom properties for colour, typography,
spacing, borders, motion and the parts of components, such as the card's
radius.
A custom property is a named CSS value that other declarations can reuse.
When you override one in your stylesheet, every style that uses it changes
too.

All of Cirth's rules are in the `cirth` cascade layer. A cascade layer gives
a group of CSS rules an explicit place in the order in which rules apply.
CSS that you write outside a layer normally overrides Cirth, so you do not
need more specific selectors to change it.

[Customization](/customization) explains the model. The
[token reference](/tokens) lists the public properties.

## A tested accessibility baseline

Cirth provides visible focus styles, contrast-aware palettes, reduced-motion
handling and styles for semantic HTML controls. The project runs automated
accessibility checks across its built documentation, colour modes and tested
states.

That evidence applies to the shipped styles and specimens. It does not prove
that every interface built with Cirth is accessible. Authors must still
choose correct elements, provide labels and alternatives, communicate
errors, manage application behavior and test real user flows.

Read [Accessibility and user preferences](/guides/accessibility) for the
verified baseline and the responsibilities that remain with the application.

{% set benchCirth = benchmark.implementations[0] -%}
{% set benchUtility = benchmark.implementations[1] -%}
{% set benchClasses = benchmark.metrics[0] -%}
{% set benchBytes = benchmark.metrics[1] -%}

## Less markup, measured

The project maintains one controlled sign-in-card comparison to demonstrate
the effect of putting visual decisions in CSS rather than repeating them as
classes. It is evidence for that narrow positioning claim, not a general
ranking of frameworks.

| Metric | {{ benchCirth.label }} | {{ benchUtility.label }} | Reduction |
| --- | --: | --: | --: |
| {{ benchClasses.label }} | {{ benchClasses.values.cirth | grouped }} | {{ benchClasses.values.utility | grouped }} | {{ benchClasses.reduction }}% |
| {{ benchBytes.label }} | {{ benchBytes.values.cirth | grouped }} B | {{ benchBytes.values.utility | grouped }} B | {{ benchBytes.reduction }}% |
| Elements | {{ benchCirth.elements }} | {{ benchUtility.elements }} | none |

Both fixtures use the same element count and requirements. The comparison
measures HTML only, so it does not claim that Cirth always produces a smaller
total download. Read the [fixtures, method and limitations](/markup-comparison)
before using the figures in a decision.

## Where Cirth fits

Cirth is a strong option when:

- forms, dense tables, dialogs, disclosures and navigation make up most of
  the interface (internal tools, admin panels, dashboards and MVPs);
- backend developers, small teams or AI agents generate semantic HTML and
  need a consistent application baseline without maintaining a component
  library;
- server-rendered or progressively enhanced HTML is central to the project;
- avoiding a framework-specific runtime is useful;
- an existing page needs an opt-in styled region through the scoped build,
  or a text page needs reading rhythm through the [editorial layer](/editorial).

## Where another approach may fit better

Consider a bespoke design system, a component library or a utility workflow
when:

- the product is designed from custom components that do not map closely to
  native elements;
- you need a large catalogue of complex widgets with application behavior;
- strict visual reproduction matters more than semantic defaults;
- the team already has a coherent system and Cirth would duplicate it;
- the required browsers fall below Cirth's support floor.

## Components Cirth does not ship

Cirth styles HTML and ships no JavaScript. A component whose value is a
behavior that neither HTML nor the browser provides is left out of it, even
when a stylesheet could draw its look: a look without the behavior would
promise a component it is not.

| Component | The behavior it needs | Use instead |
| --- | --- | --- |
| Tabs | Panels switched in the page, a selected tab, arrow keys (the ARIA tab pattern) | Separate pages linked from a [navigation](/components/nav); [disclosures](/components/accordion) for sections a reader opens |
| Toasts and notifications | When a message appears, how long it stays, how messages queue, how one is dismissed and announced | A [notice](/components/notice) in the page; a [popover](/components/popover) your application opens |
| Menus with roving focus | One tab stop, arrow keys between items, type-ahead (the ARIA menu pattern) | A list of links or buttons in a [popover](/components/popover) |
| Comboboxes and autocomplete | Filtering while typing, a listbox, keyboard and focus management | A [`select`](/forms/select), or an `input` with a `datalist` |
| Data grids | Sorting, paging, editing and selecting records | A [table](/content/table) Cirth styles, with the sort and selection controls your application runs |

A separate library of web components, an add-on to Cirth, is planned for
the most used of them, so their behavior comes with them and the core stays
CSS. Until then, an application builds them, or takes them from a library
of its choice and styles them with Cirth's tokens.

## Tradeoffs

Cirth reduces the amount of framework-specific markup, but its defaults are
intentionally opinionated. Native elements bring useful browser behavior,
but browser support still determines which advanced behaviors are available.
A global semantic stylesheet is convenient on a new page, but an established
application may need the scoped build or explicit exclusion boundaries.

Review [Compatibility](/compatibility) for environment limits and
[Package and builds](/package) for the available isolation choices.

## Common questions

{% for item in faq %}
<details name="faq">
<summary>{{ item.q }}</summary>
<p>{{ item.a | safe }}</p>
</details>
{% endfor %}

## Next steps

- [Compatibility](/compatibility) checks browsers, CSS processing and
  coexistence constraints.
- [Installation](/installation/) adds the default build and verifies that it
  loaded.
- [Patterns](/patterns/) shows how to build common application flows
  from native elements and Cirth.
