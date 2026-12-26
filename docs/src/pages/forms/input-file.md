---
layout: docs.njk
description: Use native file selection with a Cirth-styled selector button, accepted-type hints and upload guidance.
---

# File input

Use `input type="file"` to let a person select one or more local files for a
form submission or application upload.

{% demo "input-file" %}

`accept` gives the browser a file-type hint for its picker. It is not a
security check. The application must verify file type, size and content after
selection and again at the upload boundary.

Add `multiple` when several files are allowed. Say so in the label or help
text, because picker interfaces differ across platforms.

## Native behavior and Cirth styling

The browser provides the picker, the text that names the selected files and
the privacy protections around local paths. Cirth draws no field box around
the input and styles `::file-selector-button` as a secondary button. The
whole input keeps the height of other controls (36px at the default text
size, 44px wherever any coarse pointer exists).

Hover and active states use the secondary control colours. Keyboard focus
draws `--cirth-secondary-focus` around the complete file input, not just the
internal button. Invalid (`aria-invalid="true"` or `:user-invalid`) and
valid (`aria-invalid="false"`) states colour the selector button's border
and the input's focus ring without adding an icon inside the control.

## Accessibility

- Provide a visible label and persistent type and size requirements.
- Report rejected files in text and connect the error to the input.
- Do not use `accept` as the only explanation of permitted files.
- If uploading starts after selection, expose progress with a labelled
  [progress](/components/progress) element.

## Tokens

| Token | What it sets |
| --- | --- |
| `--cirth-button-secondary-background-color`, `--cirth-button-secondary-hover-background-color`, `--cirth-button-secondary-border-color`, `--cirth-button-secondary-color` | Selector button surface, border and text |
| `--cirth-secondary-focus` | Input focus ring |
| `--cirth-form-element-spacing-vertical`, `--cirth-form-element-spacing-horizontal` | Internal spacing |

## Common mistakes

- Trusting a filename extension or `accept` value on the server.
- Omitting `multiple` while telling the person to choose several files.
- Replacing the native input with a clickable element that has no keyboard or
  form behavior.

## Related

- [Forms](/forms/)
- [Button](/content/button)
- [Progress](/components/progress)
