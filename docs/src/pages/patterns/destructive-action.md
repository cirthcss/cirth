---
layout: docs.njk
description: Ask before a destructive action with a server-rendered confirmation, optionally enhanced with a modal dialog, and report the result.
---

# Confirm a destructive action

Use this when an action cannot be undone: deleting a record, revoking
access, cancelling a subscription. The confirmation must say exactly what
will be lost; "Are you sure?" says nothing. When the action can be undone,
prefer doing it straight away and offering Undo: a confirmation that is
always answered "yes" stops being read.

## The request cycle

1. The Delete link goes to `GET /deployments/184/delete`, a page that
   describes the consequences and holds a `POST` form.
2. `POST /deployments/184/delete` deletes, then **303 See Other** to the
   list, which shows a success notice.
3. Cancelling is a link back to where the reader was. Nothing is deleted
   by a `GET`.

## The confirmation page

{% demo "pattern-delete-confirm", "still", "GET /deployments/184/delete" %}

- The heading names the object. The text says what goes and what stays.
- The destructive button is `.danger` and says the verb and the object;
  the way back is a plain link, just as easy to reach.
- The form posts to the server. A `method="dialog"` form only closes a
  dialog; it deletes nothing.

## After the deletion

{% demo "pattern-delete-done", "still", "GET /deployments, after 303 See Other" %}

## With a dialog

Optional, and only as an enhancement of the page above. Keep the link to
the confirmation page as the path that always works, and open a modal
dialog with the same content when the browser supports button commands
(`command` and `commandfor`) or a script is available. Put
the same `POST` form in the dialog's footer, and make Cancel close the
dialog:

```html
<dialog id="delete-184" aria-labelledby="delete-184-title">
  <section class="card">
    <header><h2 id="delete-184-title">Delete deployment RQ-184?</h2></header>
    <p>The deployment record and its 42 log files are removed for everyone.</p>
    <footer>
      <button type="button" class="secondary" commandfor="delete-184" command="close">Keep it</button>
      <form method="post" action="/deployments/184/delete">
        <button type="submit" class="danger">Delete deployment</button>
      </form>
    </footer>
  </section>
</dialog>
```

This listing needs the server endpoint and, before Chrome 135, Firefox 144
and Safari 26.2, a few lines of script to open and close the dialog: see
[Dialog](/components/modal#opening-and-closing). Focus goes to the first
control, Keep it, so Enter does not delete.

## Who does what

| | |
| --- | --- |
| Browser | Opens the modal dialog, makes the rest of the page inert, closes on Escape, submits the form |
| Cirth | The confirmation card, the danger button, the dialog panel and backdrop, the success notice |
| Your application | Authorising the action, deleting, the 303, the result message, never deleting on a `GET` |

## Related pages

- [Dialog](/components/modal)
- [Report an outcome](/patterns/outcomes)
- [Button](/content/button)
