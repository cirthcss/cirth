// The screens of the Atlas example (/examples/crud/): each one is a static
// page that loads nothing but Cirth, built from the snippet named in `file`
// (docs/src/content/demos/), the same file the Examples page prints as its
// source. Links and forms move between them where a server would answer.
module.exports = {
	screens: [
		{ path: "", file: "crud-list", title: "Projects", summary: "The list: a search, a table of projects with their owner and status, and a way to start a new one." },
		{ path: "no-results/", file: "crud-no-results", title: "No results", summary: "What the list says when a search finds nothing (any search does, in this walkthrough), and the way back to every project." },
		{ path: "new/", file: "crud-new", title: "New project", summary: "A form for a new project, filled in as an example, with help text and the primary and secondary actions." },
		{ path: "edit/", file: "crud-edit", title: "Edit a project", summary: "A filled form whose owner address lacks its domain, the way back in a breadcrumb, and a separate section for deleting." },
		{ path: "edit-error/", file: "crud-edit-error", title: "A field the server rejected", summary: "The same form returned with a summary of the error and the field marked invalid." },
		{ path: "saved/", file: "crud-saved", title: "Saved", summary: "The list again, with a status message about the change." },
		{ path: "created/", file: "crud-created", title: "Created", summary: "The list with the new project in it, and a status message that names it." },
		{ path: "confirm-delete/", file: "crud-confirm-delete", title: "Confirm a deletion", summary: "A page that asks before deleting, with the safe choice beside the destructive one." },
		{ path: "deleted/", file: "crud-deleted", title: "Deleted", summary: "The list without the deleted project, and a status message that says what went with it." },
	],
};
