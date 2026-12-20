---
layout: docs.njk
description: Lay out two groups of filters, commands or status on one line, the first at the start and the second at the end, wrapping as units.
---

# Toolbar

Use `.toolbar` for two groups that belong to the same content but do
different jobs: a filter beside the commands that act on a list, a
selection status beside the bulk actions, a title beside its search. The
first group is at the start of the line, the second at the end, each at its
own width, 16px apart. When the line is too short, they wrap as whole
groups, and a group alone on a line starts it, as the first group does. A
`search` that holds a search field grows beside the other group; its
field stops at `40rem`, and its filter keeps to the end of the line. Beside a `search`, the title sits on the line of
the fields' text, so a filter with visible labels does not leave it above
them; other toolbars centre their groups.

{% demo "toolbar" %}

`.toolbar` sets only the layout. It adds no padding, border, background,
type or role, and it styles nothing inside its groups, with one exception:
the filter form of a `search` keeps to the end of its line. The controls,
the forms and their labels look and work as they do anywhere else.

## Anatomy

```html
<div class="toolbar">
  <search>
    <form method="get">
      <div class="group">
        <label for="query" class="sr-only">Find releases</label>
        <input type="search" id="query" name="q">
        <button type="submit" class="secondary">Search</button>
      </div>
    </form>
  </search>
  <div class="actions">
    <a href="/releases/new" class="button">New release</a>
  </div>
</div>
```

- The **first child that the browser renders** is the start group, and the
  **second** is the end group. A child that is not normally shown
  (`template`, `script`, a hidden element, a `dialog`) takes no place, so a
  group that your application hides with `hidden` does not move the other
  ([Breaks and hidden content](/content/misc#hidden-content)).
- A group lays out its own content with what Cirth already has:
  [`.actions`](/layout/actions) for a line of separate buttons and links, a
  [`.group`](/components/group) for a field joined to its button, or a
  form's normal flow, with its visible label above its field. Cirth does not
  turn a form in a toolbar into a horizontal filter bar; a filter with
  several fields on one line needs your application's own layout.
- A single group stays at the start. The class does not lay out more than
  two groups: nest them in two.

## Behavior

- A row that wraps, with the free space between the two groups, and a gap
  of half of `--cirth-spacing` in both directions
  (`calc(var(--cirth-spacing) * 0.5)`, 8px by default).
- Groups have no margin, keep their own width and shrink only to fit their
  line. Cirth never stretches controls to equal widths.
- The toolbar does not narrow, clip or resize anything inside a group. A
  group shrinks to fit its line, so in a `.group`, a select narrower than
  its value shows the value cut short by the browser, as it would outside
  the toolbar; in Safari the hidden part can also widen the page. Keep
  option labels shorter than the narrowest line, or give the select a line
  of its own.
- The reading and Tab order follow the document, in both text directions and
  when the groups wrap; nothing is reordered visually.
- On a card's `header` or `footer` (`<header class="toolbar">`), the band
  keeps its padding and background, and the toolbar places the two
  groups. In a
  [table card](/components/card#a-table-as-the-body) the band's text starts
  where the cells' does.

## Choosing the element

- `div` for a layout of commands, `form` when the group submits, `nav`
  only when the links are navigation.
- Do not add `role="toolbar"`. That role tells users to expect arrow-key
  navigation and a single Tab stop, which CSS cannot provide. The controls
  in a `.toolbar` are ordinary Tab stops.

## In tables

A toolbar is the bar above a list of records: the title and the filter in
a card's header, the selection status beside the bulk actions, or the
position beside the pager in its footer. Put it outside the table and its
scrolling region. The application decides which commands are available and
announces changes in the count; [selected rows](/content/table#selected-rows)
and [a data table in a card](/content/table#a-data-table-in-a-card) show the
markup.

## Common mistakes

- Using `.toolbar` for a single line of actions: that is
  [`.actions`](/layout/actions).
- Using `.row` for two groups: `.row` gives its children equal tracks.
- Reordering the groups with CSS `order` to put the primary command first
  visually; change the markup instead.

The class is available only in class-enabled builds. If your own CSS
already uses a `.toolbar` class, review it: Cirth now lays it out.

## Related pages

- [Actions](/layout/actions)
- [Row](/layout/row)
- [Table](/content/table)
- [Forms](/forms/)
