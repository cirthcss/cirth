---
layout: docs.njk
description: Task-based patterns for server-rendered applications built with Cirth, each with its states and who is responsible for what.
---

# Patterns

Components answer "how does this element look"; patterns answer "what
should happen when someone does this". Each page starts from a task an
application performs, shows the complete markup the server returns at
each step, and says which part the browser handles, which part Cirth
draws and which part is your application's.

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
- **Enhancements are optional and named.** Where JavaScript or
  [htmx](/installation/htmx) improves a step, the page says what changes
  and what stays the server's job. Cirth ships no JavaScript and none of
  these patterns requires it.
- **Examples are real markup, not a backend.** The previews use only
  Cirth's public classes. A preview captioned with a request is the page as
  a server would return it, shown but not operable: this site has no
  server to answer it. HTTP exchanges are written out so you can map them
  to your framework. Links to your application's own pages are written
  `href="#"`, and form actions name an example route.

## Who does what

| | Responsible for |
| --- | --- |
| Browser | Submitting forms, following links, native validation, focus, the accessibility tree, a modal dialog's behaviour |
| Cirth | How the result looks: fields and their invalid state, notices, badges, tables, dialogs, spacing |
| Your application | Validating and saving data, choosing the status code, rendering the right state, messages people can act on, where focus goes after a reload |

[Recipes](/recipes/) is the catalogue of copyable pieces; these pages show
when to combine them and what must happen before and after.
