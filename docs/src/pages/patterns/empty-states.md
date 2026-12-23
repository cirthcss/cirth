---
layout: docs.njk
description: Tell an empty list, a filter that matches nothing and a list that failed to load apart, each with its own message and next step.
---

# Empty, no results, failed to load

A list with no rows can mean three different things, and each needs a
different message. Say which one it is; an empty table with no
explanation leaves the reader guessing whether to create something, change
the filter or try again.

| State | What happened | Status | Next step to offer |
| --- | --- | --- | --- |
| Empty | Nothing exists yet | 200 | Create the first one |
| No results | Things exist, none match the filter | 200 | Change or clear the filter |
| Failed to load | The server could not get the data | 500 or 503 | Try again, with the filter kept |

## Empty

{% demo "pattern-empty-first" %}

No table and no filter: there is nothing to filter. A sentence says what
will appear here and how; a link in the footer starts it, laid out as a
line of actions with no class. The card keeps the title, so the page has
the same shape as when it fills up.

### Centred empty state (application recipe)

When an empty view fills a whole panel rather than a header-and-footer
card, centre a decorative 24px icon (`aria-hidden="true"`), a short
heading, one sentence of guidance and a single primary action inside a
`.card` using a few lines of application CSS:

{% demo "pattern-empty-centered" %}

The `.empty-state` rules in the example are application CSS, not a Cirth
class: Cirth provides the `.card`, typography, spacing tokens and `.button`,
while your application chooses the centred layout and copy. Keep the icon
decorative (`aria-hidden="true"`) and offer one clear next action.

## No results

{% demo "pattern-empty-filtered", "still", "GET /deployments?state=rolled-back" %}

Keep the count, the filter with its values and the card, and put the
message where the table would be. Say what was searched for and how to see
everything again. The page is a normal `200` response for that address.

## Failed to load

{% demo "pattern-empty-failed", "still", "GET /deployments?state=rolled-back, answered with 503 Service Unavailable" %}

An error [message](/components/notice) (`.notice`) in place of the table, saying what
failed and that the filters are kept, with a link that repeats the same
request. Answer with an error status, so monitoring and caches know.

## Who does what

| | |
| --- | --- |
| Browser | Follows the link that creates, clears or retries |
| Cirth | The card and its bands, the notice, the footer's line of actions |
| Your application | Knowing which of the three states it is in, the status code, the counts and messages, keeping the filter in the retry link |

## Related pages

- [Filter, sort and paginate a table](/patterns/data-table)
- [Report an outcome](/patterns/outcomes)
- [Table](/content/table#a-data-table-in-a-card)
