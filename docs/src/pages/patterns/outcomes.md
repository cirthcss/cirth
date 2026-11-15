---
layout: docs.njk
description: Report success, failure and unavailability on the page with notices, choosing where the message goes and whether it is announced.
---

# Report an outcome

Use this after the reader has done something: sent an invoice, imported a
file, started an export. Say what happened in words, where the reader will
look, and give the next step. [`.notice`](/components/notice) sets how the
message looks; how the message reaches the page decides whether assistive
technology announces it.

## Where the message goes

| Outcome | Where | How it arrives |
| --- | --- | --- |
| It worked | At the top of `main`, on the page the action redirected to | A new page after `303 See Other`: read with the page, no live role |
| It failed, and the reader can retry | At the top of `main`, or above the form that failed | A new page: read with it; or, with a script, inserted into a live region that already exists |
| The service cannot do it now | Where the action would start, before the reader tries | Rendered with the page, from the server's own state |
| A field is wrong | Under the field, and in a summary | See [Form errors](/patterns/form-errors) |

Feedback next to a control is for that control (a field's error, a
"copied" next to a copy button). A page notice is for the task as a
whole. Do not use a toast that disappears: a message that removes itself
can be gone before it is read.

## Success

{% demo "pattern-outcome-saved" %}

Name the object and the result ("Invoice INV-2041 sent"), and offer the
next step if there is one. Success is a notice, not a page of its own.

## Failure

{% demo "notice-outcome" %}

Say what failed, what was kept, and how to try again. A retry is a real
link (here to the page that resumes the upload) or a form that repeats the
request; a button that only closes the message does not help.

## Unavailable

{% demo "pattern-outcome-unavailable" %}

When a feature is down, say so before the reader starts, with the time it
comes back if you know it. If the request itself fails because of it,
answer **503 Service Unavailable** with a `Retry-After` header and the
same message in the page.

## Announcements

A notice that is part of a page load is read with the page, and needs no
role. A message inserted while the page stays open (after a `fetch`, an
htmx swap) needs a live region: a `role="status"` element present in the
page from the start, into which the script writes the message. `role="alert"`
interrupts; keep it for failures that need immediate attention. Cirth's
classes add no role; none of these announcements has been verified with a
screen reader in this documentation, so test them with the ones your
users rely on.

## Who does what

| | |
| --- | --- |
| Browser | Follows the redirect, loads the new page, passes live regions to assistive technology |
| Cirth | The notice and its severities, links that stay readable on each tint, spacing |
| Your application | Choosing the status code and the redirect, writing the message, placing it, adding a live region when the page does not reload |

## Related pages

- [Notices](/components/notice)
- [Form errors](/patterns/form-errors)
- [Empty, no results, failed to load](/patterns/empty-states)
