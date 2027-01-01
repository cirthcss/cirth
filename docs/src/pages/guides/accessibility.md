---
layout: docs.njk
description: What Cirth does for accessibility by default, how it follows increased contrast, forced colors and reduced motion, and what stays the job of the interface you build.
---

# Accessibility and user preferences

Cirth styles native HTML, so the semantics a browser and assistive
technology rely on are the ones you already wrote. On top of that it sets a
checked baseline for contrast, focus and target size, and follows the
preferences a reader sets in their system, with no class, attribute or
script from you.

WCAG means Web Content Accessibility Guidelines. Its success criteria give
teams testable requirements for contrast, focus and target size, but meeting
them does not by itself make a complete interface accessible.

<div class="overflow-auto docs-table-scroll" tabindex="0" role="region" aria-label="Accessibility baseline">
<table>
<caption>Accessibility baseline</caption>
<tbody>
<tr><th scope="row">Contrast</th><td>WCAG 2.2 AA in both schemes and every shipped preset</td></tr>
<tr><th scope="row">Focus</th><td>Always visible, including under forced colors</td></tr>
<tr><th scope="row">Targets</th><td>36px buttons and controls with a mouse (44px touch), 32px rows and nav items (44px touch)</td></tr>
<tr><th scope="row">Preferences</th><td>Increased contrast, forced colors, reduced motion</td></tr>
</tbody>
</table>
</div>

## The baseline

- **Contrast.** Text, icons, control borders and focus rings meet WCAG 2.2 AA
  against the surfaces they sit on, in the light and dark schemes and in
  every shipped preset. Every page of this site is audited with axe
  in each of those, on every push.
- **Focus.** Every interactive element shows a focus ring when it is reached
  from the keyboard. The ring is an `outline`, which forced-colours mode
  keeps and paints in a system colour.
- **Target size.** Buttons, fields and selects are 36px tall with a mouse
  and 44px wherever a touch screen is present (WCAG 2.5.5); navigation
  rows and table rows are 32px and 44px. Every target is well above the
  24px of WCAG 2.5.8.
- **Native behaviour.** Accordions, selects, modals and popovers are
  `<details>`, `<select>`, `<dialog>` and `[popover]`, so keyboard handling,
  focus management and dismissal are the browser's.
- **Validation that waits.** `:user-invalid` shows an error only after the
  reader has interacted with a field, never on load. See
  [Validation and states](/forms/validation).

That is a floor Cirth checks for its own elements and defaults. The
interface you build on top of it still needs its own review: headings in a
sensible order, names for icon-only buttons, labels for every field, and
testing with the assistive technology your readers use.

## Attributes Cirth responds to

A few interaction hints are applied by attribute rather than by class:

- `[aria-controls]` gets `cursor: pointer`, a hint that the element toggles
  something else.
- `[aria-disabled="true"]` and `[disabled]` get `cursor: not-allowed`, and
  buttons and form controls with `aria-disabled="true"` (along with their
  enclosing or preceding labels) also take the neutral disabled surface and
  ink while staying focusable.
- `[hidden]` keeps an element from rendering, and its controls out of the Tab
  order, whatever display a component, control or layout class of Cirth
  gives it. Cirth leaves `hidden="until-found"` to the browser
  ([Breaks and hidden content](/content/misc#hidden-content)). Adding
  `aria-hidden="false"` does not show a hidden element.
- `[aria-current]` (any value but `"false"`) marks the current link of a
  navigation, a breadcrumb or a pagination. `aria-selected` does not: it
  belongs to tabs, options and grid cells, and a link does not support it
  ([Navigation](/components/nav#accessibility)).
- `[dir="rtl"]` sets `direction: rtl`. Components that draw icons or
  directional spacing (breadcrumbs, switches, form icons, accordions) follow
  `:dir(rtl)` so mixed-direction subtrees mirror accurately; each component
  page notes its own behaviour.

For text that only assistive technology should read, use the
[screen-reader only](/utilities/sr-only) utility, or with a classless build
the same rule in your own CSS.

## Increased contrast

Under `prefers-contrast: more`, in both schemes, Cirth keeps its palette but
uses it for clarity instead of subtle differences:

- **Text goes to WCAG AAA (7:1 or more).** Body text reaches 14.3:1 in light
  and 13.2:1 in dark on the surface level with the least contrast, and the
  six heading colours become that same colour.
- **Secondary text reaches 7.7:1 in light and 7.6:1 in dark**: muted text,
  code and visited links stay less prominent without becoming faint.
- **Thin lines become clearly visible.** Table lines, card and blockquote
  borders, `<hr>`, accordion dividers and field borders go well past the 3:1
  minimum for non-text elements. Card borders, which are transparent by
  default in both schemes, become a clear line.
- **Link underlines lose their tint.**
- **State-bearing fills strengthen**: the unchecked switch track, the
  progress track, and the valid and invalid field borders.

Sizes do not change: no border gets wider and no control changes size. A
thicker border would make every control taller, so the extra contrast comes
from colour only.

Each preset of Cirth has its own version of these rules, because a preset
sets the same tokens again after Cirth and would otherwise bring back the
normal values. If you write your own theme, set the colour tokens that you
override again inside the same media query:

```css
@media (prefers-contrast: more) {
  :root {
    --cirth-muted-border-color: #595f6b;
  }
}
```

To give the two schemes different values, write the pair with `light-dark()`
as described in [Themes](/themes#light-and-dark).

## Forced colors

`forced-colors: active` (Windows contrast themes) is a different mechanism:
the operating system replaces the page's colours. Cirth keeps edges, icons,
focus rings and the state of checkboxes, radios, switches and segmented
choices visible there:

- Focus rings are an `outline`, so the system keeps them and paints them in
  a system colour.
- Icons drawn with a mask (the checkbox tick, the accordion chevron, the
  modal's close control) are painted in `CanvasText`, and the
  loading spinner falls back to it too.
- `<mark>` uses the system's `Mark` and `MarkText` colours.
- The segmented choice keeps its track's edge, and its chosen option a wider
  edge in the system's selection colour, so the choice does not depend on a
  fill that the system removes.
- The switch is drawn in system colours: off is an outlined track with a
  filled thumb at the start, on a filled track with its thumb at the end,
  disabled the same in the system's grey
  ([Checkbox, radio and switch](/forms/checkbox-radio-switch#states)).
- Cards, dialogs, popovers, select pickers and neutral or ghost buttons
  restore explicit `CanvasText` or `ButtonText` borders (`GrayText` when
  disabled), and `<progress>` and `<meter>` draw `Highlight` bars so their
  fill stays visible.
- A card that is one link takes the system's link colour on its edge, so it
  stays apart from a passive card
  ([Card](/components/card#a-card-that-is-one-link)).

Cirth's checks of forced colours run in browser emulation. Test your own
interface with a Windows contrast theme as well: an emulation does not
prove what the operating system paints.

| Preference | Who sets the colours | What Cirth does |
| --- | --- | --- |
| `prefers-contrast: more` | Cirth | Strengthens its own colours |
| `forced-colors: active` | The operating system | Keeps edges, icons, focus rings and choice states visible |

## Reduced motion

Under `prefers-reduced-motion: reduce`, every element except one with
`aria-busy="true"` gets:

- animations collapsed to effectively instant (`animation-duration: 1ms`,
  one iteration);
- transitions collapsed to `--cirth-duration-instant` (`0ms`), and
  `--cirth-transition` itself pointed at that duration;
- `scroll-behavior: auto` and `background-attachment: initial`.

Cirth keeps three targeted behaviours clear under `reduce`:

- **Loading spinners** (`[aria-busy="true"]`) pause their embedded SVG
  rotation and remain visible as a static indicator.
- **Dialogs, popovers and styled select pickers** drop all travel and scale
  movement and keep a short opacity fade (`--cirth-motion-state`, 150ms) so
  overlays do not flash abruptly.
- **Indeterminate progress bars** (`<progress>` without `value`) stop their
  sweep animation and draw a static centred bar, so the busy state stays
  visible without motion.

Cirth declares movement that only accompanies a change of state under
`prefers-reduced-motion: no-preference`: the press of a button or of a card
link, the slide of a switch's thumb, the segmented glider, accordion height
transitions and the range thumb's active scale. Under `reduce`, the new
state appears at once without travel.

Changing `--cirth-transition` is what reaches inside native controls whose
engine pseudo-elements (such as the range thumb) cannot be listed in one
universal selector across browsers. Any transition you write with
`--cirth-transition` follows the preference automatically; transitions
written directly against `--cirth-motion-*` tokens must be wrapped in
`@media (prefers-reduced-motion: no-preference)`.

## Print

Printing is a user preference too. Every Cirth build includes its print
rules; [Print](/utilities/print) explains what they change.

## Testing the preferences

- **macOS**: System Settings → Accessibility → Display → Increase contrast,
  and Reduce motion.
- **Windows**: Settings → Accessibility → Contrast themes (this triggers
  `forced-colors: active`), and Visual effects → Animation effects.
- **Chrome DevTools**: the Rendering panel emulates `prefers-contrast`,
  `prefers-reduced-motion`, `prefers-color-scheme` and `forced-colors`.
