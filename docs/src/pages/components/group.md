---
layout: docs.njk
description: Join related Cirth form controls and buttons into one visual group while preserving labels and form behavior.
---

# Group

Use a group when related controls should look like one joined row, such as
an email field with its submit button.

{% demo "group" %}

`role="group"` tells assistive technology that the controls are related.
`aria-labelledby` points to the `id` of the text that names that group. It
does not label the email input by itself, so the regular `label for` connection
is still present.

In a class-enabled build, `.group` joins the controls visually, and
`role="group"` adds the meaning when the controls belong together. In a
classless build, which has no `.group`, use an element that is not a
`fieldset` with `role="group"`: there the role also joins the controls.

## Search group

`role="search"` creates a search landmark, which screen-reader users can jump
to. In class-enabled builds, pair it with `.group` (`<form class="group"
role="search">`) to join the search input and submit button into one row. In
the classless build, `[role="search"]` without a nested `<form>` joins its
direct children automatically.

{% demo "group-search" %}

Use an accessible name such as `aria-label` when the page has more than one
search landmark. The visually hidden label still names the field itself.

A search group has the same shape as any other group: its outer corners use
the control radius, and the field inside it matches them.

## Text add-ons

Direct `<span>` and `<output>` children (excluding `[hidden]`, and `.sr-only`
in class-enabled builds) inside `.group` (or `[role="group"]` / `[role="search"]`
in classless builds) render as prefix or suffix add-ons: use `<span>` for
static units, currency symbols or URL schemes, and `<output>` for live
computed values. They keep their natural content width (`flex: 0 0 auto`),
match the adjacent control's height and border, use a recessed surface,
collapse inner corners and overlap shared borders cleanly:

```html
<label for="domain">Domain</label>
<div class="group">
  <span>https://</span>
  <input id="domain" type="text" placeholder="example.com">
  <span>.org</span>
</div>
```

## Behavior

Cirth places the visible children in a row, removes the rounded corners where
they meet and overlaps their shared borders. Text fields grow to fill the
space; buttons keep the width of their text. A group can wrap when its
container is too narrow.

Hidden elements and hidden inputs do not change which visible child gets the
outer corners. A direct `small` becomes full-width help text below the row.
Connect it to the relevant field with `aria-describedby`.

When a child receives keyboard focus, Cirth raises that control above its
neighbours (`z-index: 3`) and draws its own focus ring in its primary,
secondary, contrast, danger or validation focus colour, so keyboard
navigation always identifies which control in the group has focus.

## Accessibility

- Every form control still needs its own label.
- Name a semantic group with `aria-labelledby` or `aria-label` when its purpose
  is not already clear.
- Keep DOM order equal to the expected reading and keyboard order.
- Use `fieldset` and `legend` for a question with several radio buttons or
  checkboxes. That semantic pattern is different from this visual join.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-group-box-shadow` | Group shadow |
| `--cirth-border-radius` | Outer corners |
| `--cirth-primary-focus` | Default group focus ring |

Validation and button variants reuse their own focus tokens.

## Common mistakes

- Adding `.group` without labels or a form submission purpose.
- Assuming `role="group"` labels the child inputs.
- Using `<fieldset role="group">` to join controls in a classless build.
  Cirth does not join a `fieldset`, on purpose.
- Placing unrelated actions in one joined row.

## Related

- [Forms](/forms/)
- [Search input](/forms/input-search)
- [Buttons](/content/button)
