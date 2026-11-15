---
layout: docs.njk
description: Task-based patterns for server-rendered applications built with Cirth, each with its states and who is responsible for what.
---

# Patterns

Use a pattern page when your application handles a task, such as showing
form errors or filtering a table. Component pages say how an element looks; pattern pages
say what should happen when someone does something. Each page starts from
the task, shows the complete markup that the server returns at each step,
and says what the browser does, what Cirth draws and what your application
does.

| Task | Page |
| --- | --- |
| Submit a form, and come back with errors and the values kept | [Form errors](/patterns/form-errors) |
| Filter, sort and paginate a list of records | [Filter, sort and paginate a table](/patterns/data-table) |
| Tell someone an action worked, failed, or cannot run now | [Report an outcome](/patterns/outcomes) |
| Tell an empty list apart from no results and from a failure | [Empty, no results, failed to load](/patterns/empty-states) |
| Ask before deleting something | [Confirm a destructive action](/patterns/destructive-action) |

## How these pages are written

- **Server-rendered first.** Every pattern works with HTML forms, links
  and full page responses: `GET` for anything that only reads, `POST` for
  anything that changes data, a redirect after a successful `POST`. That
  path needs no JavaScript and is the one to build first.
- **Enhancements are optional, and each page names them.** Where JavaScript
  or [htmx](/installation/htmx) improves a step, the page says what changes
  and what the server still does. Cirth includes no JavaScript, and none of
  these patterns needs it.
- **Examples are real markup, not a backend.** The previews use only
  Cirth's public classes. A preview with a request as its caption shows the
  page as a server would return it; you cannot operate it, because this
  site has no server to answer. HTTP exchanges are written out so you can map them
  to your framework. Links to your application's own pages are written
  `href="#"`, and form actions name an example route.

## Who does what

| | Responsible for |
| --- | --- |
| Browser | Submitting forms, following links, native validation, focus, the accessibility tree, a modal dialog's behaviour |
| Cirth | How the result looks: fields and their invalid state, notices, badges, tables, dialogs, spacing |
| Your application | Validating and saving data, choosing the status code, rendering the right state, messages people can act on, where focus goes after a reload |

[Recipes](/recipes/) lists compositions that you can copy; each one says
whether it needs your application's code. These pages show when to combine
them and what must happen before and after.
