---
name: API proposal
about: Propose a CSS variable, class, layout primitive, component behavior, or public API change.
title: "[API]: "
type: "🚀 feature"
---

Please search existing and closed issues before opening a new one.

## Proposal

What should Cirth add, remove, or change?

## Use Case

What real interface problem does this solve?

## Markup Or CSS Example

Show the HTML and CSS you expect users to write.

```html

```

```css

```

## Fit With Cirth

Choose the smallest suitable destination: a native default, an existing
composition primitive, an application recipe, or a justified core extension.
Cirth favors good native defaults, few composition primitives and recipes
for application patterns.

For new core API, name concrete use cases and evidence that the need is
general. Explain why native HTML, existing primitives and a small application
recipe do not cover them. The absence of an equivalent HTML tag alone does
not justify a class. Explain the cost in selectors, tokens, combinations,
documentation and tests, and avoid duplicating state or opt-ins.

For a utility, explain how often the need occurs and what repeated author
CSS it avoids. For a removal, explain the usability and maintenance cost
of the replacement. A short equivalent CSS rule or a smaller class count
is not sufficient justification by itself.

## Compatibility

Does this affect existing selectors, CSS custom properties, generated files,
or package usage?

## Alternatives

What alternatives have you considered?
