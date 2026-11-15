---
layout: docs.njk
description: Integrate Cirth with an existing stylesheet, component library or third-party widget by choosing the right build and boundary.
---

# Using Cirth with existing CSS

Use the default build when Cirth styles the whole document. Use a scoped
build when Cirth should style only one region. Use `.no-cirth` for a
component, such as a third-party widget, that Cirth's component styles must
not reach.

These tools solve different problems. A scoped build sets where Cirth
starts. `.no-cirth` excludes part of an area that Cirth already styles.

## Start with the ownership boundary

For a new Cirth page, load the default build:

```js
import "@cirthcss/cirth";
```

For an existing application, load the scoped build and wrap the region that
Cirth should style:

```js
import "@cirthcss/cirth/scoped";
```

```html
<div class="existing-application">
  <main class="cirth">
    <h1>Account</h1>
    <button type="button">Save changes</button>
  </main>
</div>
```

The scoped build's selectors need a `.cirth` ancestor. The class does not
start any JavaScript: it only marks where that build applies.

## What the scoped build contains

The scoped build applies Cirth's rules and theme tokens only inside `.cirth`.
Elements outside that wrapper do not get those rules.

Set regional tokens on the wrapper:

```css
.cirth {
  --cirth-primary: oklch(54% 0.18 255);
  --cirth-font-family: Inter, system-ui, sans-serif;
}
```

A modal dialog or a popover stays where it is in the DOM when the browser
shows it in the top layer, a layer that the browser keeps above the rest of
the page. So the scoped build's selectors still match it.

Some behavior of the document root cannot come from inside a region. The
normal build stops the page from scrolling while a modal `dialog` is open;
the scoped build does not. Test long pages with open dialogs and decide
whether the host application should stop the scrolling.

## Cascade layers

All Cirth rules are in `@layer cirth`, so your ordinary CSS outside a layer
takes priority without more specific selectors. The layer decides which
rules win; the scoped build and `.no-cirth` decide where Cirth's selectors
apply. The [Customization guide](/customization#cascade-layers) explains
layer order, imports and where to load presets.

## Excluding a third-party component

Add `.no-cirth` to the widget's root when its own CSS should control its
content:

```html
<section class="cirth">
  <h2>Location</h2>

  <div class="no-cirth" id="map">
    <!-- Markup owned by the map library -->
  </div>
</section>
```

Cirth's guarded rules (its content, form and component styles) do not match
the element with `.no-cirth` or anything inside it. This applies in the normal, classless,
scoped and classless scoped builds.

The marker removes those styles only. It is not a reset and not complete
isolation. The element and its content can still get:

- inherited font and colour values;
- global reset behavior;
- theme custom properties;
- layout and utility rules;
- accessibility and reduced-motion rules;
- the print rules every build carries.

A selector whose subject is outside the boundary may also react to an
excluded descendant through `:has()`, or to an excluded sibling. Inspect
the integrated result when the widget changes nearby host markup.

There is no marker to turn Cirth back on inside `.no-cirth`. A nested
`.cirth` does not turn those styles back on.

## When to use Shadow DOM

Shadow DOM gives a component a style boundary that the browser enforces. Use
it when a widget needs stronger isolation than `.no-cirth` provides, and the
component can run inside a shadow root.

Cirth styles do not cross into a shadow tree unless that tree loads its own
stylesheet or exposes intentional styling hooks. Likewise, most component
styles inside the shadow tree do not escape to the host page.

Shadow DOM changes more than CSS. Events, focus handling, form participation
and testing may need component-specific work. Do not introduce it only to
avoid one simple override.

## Component libraries

A component library can work beside Cirth when it is clear which one styles
each part of the page:

- Put a Cirth page inside `.cirth` when the library styles the rest.
- Put a library widget inside `.no-cirth` when Cirth styles the page.
- Use the library's supported theme API for its internals.
- Avoid loading two broad element resets over the same unbounded document.

Inspect rendered HTML before choosing a boundary. A library that renders
native `button`, `input` and `table` elements without style isolation
will match a normal Cirth build.

## Classless is not isolation

The classless build removes Cirth's optional layout, component and utility
class selectors. It still styles semantic elements globally. Choose it to
enforce an HTML-first authoring style, not to protect an existing
application from Cirth.

Use a scoped build to limit Cirth to one region. Combine scoped and classless
only if both conditions apply. Exact entry points are on
[Package and builds](/package#screen-builds).

## Common mistakes

### Loading both normal and scoped builds

They overlap and do not compose into a stronger boundary. Load one screen
build.

### Treating `.no-cirth` as browser defaults

The marker stops one documented group of selectors. It does not undo
inheritance, the reset or CSS from other sources.

### Overriding tokens outside a scoped root

The scoped build sets its token values on `.cirth`. Put your overrides on
that wrapper or on an element inside it.

### Solving cascade order with longer selectors

Choose the correct layer order first. Add specificity only when the selector
needs to describe a more precise state or structure.

## Integration checklist

- Decide which stylesheet styles each region of the page.
- Load one Cirth screen build.
- Establish the project's layer order.
- Place scoped token overrides on or inside `.cirth`.
- Use `.no-cirth` only for the documented partial exclusion.
- Test inheritance, focus, forced colours, reduced motion, print and open
  top-layer controls at each third-party boundary.
