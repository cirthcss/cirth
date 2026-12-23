// Site navigation config.

const siteTitle = "Cirth";
const siteDescription =
	"Semantic-first CSS framework for usable interfaces, with optional layout classes and no shipped JavaScript runtime.";

// "Docs" opens the documentation's own overview, which sends a reader to
// installing, to the reference or to customizing; "Get started" (the home
// page, the footer) skips straight to installing. "Examples" announces the
// application in preparation. "Source" is the repository, the one link here
// that leaves the site.
// `section` marks the link of the section a page belongs to (site-header.njk):
// aria-current="page" on the page a link opens, "true" on the others.
const topNav = [
	{ text: "Docs", link: "/docs/", section: "docs" },
	{ text: "Recipes", link: "/recipes", section: "recipes" },
	{ text: "Examples", link: "/examples" },
	{ text: "Source", link: "https://github.com/cirthcss/cirth", external: true },
];

// The integration guides, from the one list in frameworks.js. Their index is
// separate from the installation quickstart, so choosing a stack never
// interrupts the basic path. A category has no page; its `anchor` is its
// heading on the Framework guides page.
const { groups } = require("./frameworks.js");
const frameworks = groups.map(({ id, text, guides }) => ({
	text,
	id,
	anchor: `/framework-guides/#guides-${id}`,
	items: guides.map(({ name, link }) => ({ text: name, link })),
}));

// The index, read top to bottom: starting, the reference (text and data,
// forms, components, layout and composition, utilities), tasks, the visual
// system and how to change it, guides, the project. Every entry keeps its
// URL; a label names what the page holds, not where it once sat.
//
// An item with `items` is a branch. Foundations is a branch read in order:
// its pages are listed under it and follow one another in the pager.
// Framework guides is an index (`indexOnly`): its guides are chosen on its
// own page, by stack, so the sidebar lists the index alone and a guide
// shows its place in the breadcrumb. `pager: false` keeps a page out of the
// pager: the overview and the reference index offer their destinations
// instead. A group with `reference: true` is part of the reference, and the
// Reference index (pages/reference/index.md) lists its pages from here.
/**
 * @typedef {{ text: string, link: string }} Page
 * @typedef {{ text: string, id: string, anchor: string, items: Page[] }} Category
 * @typedef {Page & {
 *   items?: (Page | Category)[],
 *   indexOnly?: boolean,
 *   after?: Page & { group: string },
 *   pager?: false,
 * }} Item
 * @typedef {{ text: string, items: Item[], reference?: true }} Group
 */
/** @type {Group[]} */
const sidebar = [
	{
		text: "Start",
		items: [
			{ text: "Overview", link: "/docs/", pager: false },
			{ text: "Reference", link: "/reference/", pager: false },
			{ text: "Installation", link: "/installation" },
			{ text: "Why Cirth", link: "/why-cirth" },
			{ text: "Compatibility", link: "/compatibility" },
			{ text: "Package and builds", link: "/package" },
			{
				text: "Framework guides",
				link: "/framework-guides",
				items: frameworks,
				indexOnly: true,
				// Where a guide leads once its stack is set up: the rest of the
				// documentation is the same for every stack.
				after: { text: "Reference", link: "/reference/", group: "Start" },
			},
		],
	},
	{
		text: "Text and data",
		reference: true,
		items: [
			{ text: "Text and headings", link: "/content/typography" },
			{ text: "Link", link: "/content/link" },
			{ text: "Button", link: "/content/button" },
			{ text: "Table", link: "/content/table" },
			{ text: "Description list", link: "/content/description-list" },
			{ text: "Code", link: "/content/code" },
			{ text: "Figure", link: "/content/figure" },
			{ text: "Embedded content", link: "/content/embedded" },
			{ text: "Breaks and hidden content", link: "/content/misc" },
		],
	},
	{
		text: "Forms",
		reference: true,
		items: [
			{ text: "Overview", link: "/forms/" },
			{ text: "Text inputs", link: "/forms/text-inputs" },
			{ text: "Select", link: "/forms/select" },
			{ text: "Textarea", link: "/forms/textarea" },
			{ text: "Validation and states", link: "/forms/validation" },
			{ text: "Checkbox, radio and switch", link: "/forms/checkbox-radio-switch" },
			{ text: "Color", link: "/forms/input-color" },
			{ text: "Date", link: "/forms/input-date" },
			{ text: "File", link: "/forms/input-file" },
			{ text: "Range", link: "/forms/input-range" },
			{ text: "Search", link: "/forms/input-search" },
		],
	},
	{
		text: "Components",
		reference: true,
		items: [
			{ text: "Accordion", link: "/components/accordion" },
			{ text: "Avatar", link: "/components/avatar" },
			{ text: "Badge", link: "/components/badge" },
			{ text: "Card", link: "/components/card" },
			{ text: "Dialog", link: "/components/modal" },
			{ text: "Loading", link: "/components/loading" },
			{ text: "Meter", link: "/components/meter" },
			{ text: "Navigation", link: "/components/nav" },
			{ text: "Notices", link: "/components/notice" },
			{ text: "Pagination", link: "/components/pagination" },
			{ text: "Popover", link: "/components/popover" },
			{ text: "Progress", link: "/components/progress" },
			{ text: "Skeleton", link: "/components/skeleton" },
		],
	},
	// Native structure and containers first, then the primitives that
	// compose them. Group keeps its address under /components/.
	{
		text: "Layout and composition",
		reference: true,
		items: [
			{ text: "Document", link: "/layout/document" },
			{ text: "Landmarks", link: "/layout/landmarks" },
			{ text: "Container", link: "/layout/container" },
			{ text: "Section", link: "/layout/section" },
			{ text: "Grid", link: "/layout/grid" },
			{ text: "Row", link: "/layout/row" },
			{ text: "Actions", link: "/layout/actions" },
			{ text: "Group", link: "/components/group" },
			{ text: "Toolbar", link: "/layout/toolbar" },
			{ text: "Overflow auto", link: "/layout/overflow-auto" },
			{ text: "Application shell", link: "/layout/shell" },
		],
	},
	{
		text: "Utilities",
		reference: true,
		items: [
			{ text: "Screen-reader only", link: "/utilities/sr-only" },
			{ text: "Truncate", link: "/utilities/truncate" },
			{ text: "Breakout", link: "/utilities/breakout" },
			{ text: "Print", link: "/utilities/print" },
		],
	},
	// Tasks rather than parts: when to compose which components, and what
	// the browser, Cirth and the application each do. Recipes is the
	// catalogue of copyable pieces.
	{
		text: "Patterns",
		items: [
			{ text: "Overview", link: "/patterns/" },
			{ text: "Form errors", link: "/patterns/form-errors" },
			{ text: "Filter, sort and paginate a table", link: "/patterns/data-table" },
			{ text: "Report an outcome", link: "/patterns/outcomes" },
			{ text: "Empty, no results, failed to load", link: "/patterns/empty-states" },
			{ text: "Confirm a destructive action", link: "/patterns/destructive-action" },
		],
	},
	// How to change the look, then what it is made of (Foundations, read in
	// order), every token, and the complete alternative looks. Colors keeps
	// its URL.
	{
		text: "Design and customization",
		items: [
			{ text: "Customization", link: "/customization" },
			{
				text: "Foundations",
				link: "/foundations/",
				items: [
					{ text: "Color and surfaces", link: "/colors" },
					{ text: "Type system", link: "/foundations/typography" },
					{ text: "Spacing and layout", link: "/foundations/spacing" },
					{ text: "Borders and radii", link: "/foundations/borders" },
					{ text: "Depth and motion", link: "/foundations/depth-and-motion" },
				],
			},
			{ text: "Token reference", link: "/tokens" },
			{ text: "Colour schemes and themes", link: "/themes" },
			{ text: "Presets", link: "/presets" },
			{ text: "Editorial layer", link: "/editorial" },
		],
	},
	{
		text: "Guides",
		items: [
			{ text: "Accessibility and user preferences", link: "/guides/accessibility" },
			{ text: "Using Cirth with existing CSS", link: "/guides/existing-css" },
			{ text: "Delivery and deployment", link: "/delivery" },
		],
	},
	{
		text: "Project",
		items: [
			{ text: "Upgrading", link: "/upgrading" },
			{ text: "About", link: "/about" },
			{ text: "Contributions", link: "/contributions" },
			{ text: "Brand", link: "/brand" },
			{ text: "Attributions", link: "/attributions" },
			{ text: "Markup comparison", link: "/markup-comparison" },
		],
	},
];

// Pages that moved when the documentation was reorganised. Each old path
// still builds a page (docs/src/pages/moved.njk) that names the new one,
// points a canonical link at it and forwards the reader there, so a
// bookmark or a search result from before the move still lands. `anchors`
// maps a fragment whose content moved to a different page; any other
// fragment is carried across unchanged.
const redirects = [
	// The dropdown left the core (specs/dropdown-removal.md): a choice is a
	// select, whose picker Cirth styles.
	{
		from: "/components/dropdown/",
		to: "/forms/select/",
		title: "Select",
	},
	{
		from: "/get-started/",
		to: "/installation/",
		title: "Installation",
		anchors: {
			"excluding-a-third-party-component":
				"/guides/existing-css/#excluding-a-third-party-component",
		},
	},
	{
		from: "/deploy/",
		to: "/delivery/",
		title: "Delivery and deployment",
		anchors: {
			"what-a-smaller-stylesheet-actually-buys": "/delivery/#compression",
		},
	},
	{
		from: "/utilities/accessibility/",
		to: "/guides/accessibility/",
		title: "Accessibility and user preferences",
		anchors: {},
	},
	{
		from: "/utilities/high-contrast/",
		to: "/guides/accessibility/#increased-contrast",
		title: "Accessibility and user preferences",
		anchors: {},
	},
	{
		from: "/utilities/reduce-motion/",
		to: "/guides/accessibility/#reduced-motion",
		title: "Accessibility and user preferences",
		anchors: {},
	},
	// The CDN guide repeated the Installation page's first section. The
	// quickstart lives there now, while advanced delivery and build selection
	// have their own authoritative pages.
	{
		from: "/installation/cdn/",
		to: "/installation/#cdn",
		title: "Installation",
		anchors: {
			"1-link-it": "/installation/#cdn",
			"2-write-html": "/installation/#minimal-page",
			"choosing-a-build": "/package/#screen-builds",
			"print-and-presets": "/package/#companion-files",
		},
	},
	// For a while the JavaScript guides were one page with a section each.
	// Each tool has its own page again; a link to a section of the old page
	// lands on that tool's page.
	// Remix v2 continues as React Router v7, whose guide covers it.
	{
		from: "/installation/remix/",
		to: "/installation/react-router/",
		title: "Install Cirth for React Router",
		anchors: {},
	},
	// Spring Boot had one guide for Thymeleaf and one for JSP; both are now
	// sections of a single guide.
	{
		from: "/installation/spring-boot-thymeleaf/",
		to: "/installation/spring-boot/#thymeleaf",
		title: "Install Cirth for Spring Boot",
		anchors: {},
	},
	{
		from: "/installation/spring-boot-jsp/",
		to: "/installation/spring-boot/#jsp",
		title: "Install Cirth for Spring Boot",
		anchors: {},
	},
	{
		from: "/installation/javascript/",
		to: "/framework-guides/",
		title: "Framework guides",
		anchors: {
			vite: "/installation/vite/",
			react: "/installation/react/",
			vue: "/installation/vue/",
			nuxt: "/installation/nuxt/",
			sveltekit: "/installation/sveltekit/",
			astro: "/installation/astro/",
			"1-install": "/installation/vite/#1-install",
			"2-import-it": "/installation/vite/#2-import-it",
			"3-set-the-css-target": "/installation/vite/#3-set-the-css-target",
			"4-write-html": "/installation/vite/",
		},
	},
];

// Where a reader goes next, not a second index of the reference: the
// sidebar is that. Three paths: starting, the project, and the people.
const footerLinks = [
	{
		title: "Start",
		items: [
			{ text: "Get started", link: "/installation" },
			{ text: "Documentation overview", link: "/docs/" },
			{ text: "Why Cirth", link: "/why-cirth" },
			{ text: "Recipes", link: "/recipes" },
			{ text: "Examples", link: "/examples" },
			{ text: "Customization", link: "/customization" },
		],
	},
	{
		title: "Project",
		items: [
			{ text: "About", link: "/about" },
			{ text: "Brand", link: "/brand" },
			{ text: "Contributions", link: "/contributions" },
			{ text: "Changelog", link: "https://github.com/cirthcss/cirth/blob/master/CHANGELOG.md" },
			{ text: "npm", link: "https://www.npmjs.com/package/@cirthcss/cirth" },
		],
	},
	{
		title: "Community",
		items: [
			{ text: "GitHub", link: "https://github.com/cirthcss/cirth" },
			{ text: "Discussions", link: "https://github.com/orgs/cirthcss/discussions" },
			{ text: "Issues", link: "https://github.com/cirthcss/cirth/issues" },
			{ text: "Contributors", link: "https://github.com/cirthcss/cirth/graphs/contributors" },
		],
	},
];

const footer = {
	message: "Released under the Apache License 2.0.",
	copyright: "Copyright © 2025-present Riccardo Pastori",
};

// Page URLs end in "/" and the links above do not.
/** @param {string} link */
const withSlash = (link) => (link.endsWith("/") ? link : `${link}/`);

// The order each group is read in, which is not the whole sidebar: the
// pager leads from a page to its neighbours in its own group and stops at
// the group's ends, so Next never presents another part of the reference
// as the following step. A branch read in order (Foundations) reads within
// its group; the guides of an index and a page kept out of the pager do
// not.
/** @typedef {{ text: string, link: string, group: string }} PagerEntry */
/** @param {Group} group @returns {PagerEntry[]} */
const groupOrder = (group) =>
	group.items.flatMap(({ text, link, items, indexOnly, pager }) => [
		...(pager === false ? [] : [{ text, link, group: group.text }]),
		...(items && !indexOnly ? items.map((child) => ({ text: child.text, link: "link" in child ? child.link : "", group: group.text })) : []),
	]);
const groupOrders = sidebar.map(groupOrder);

// Every page the pager reaches, group after group.
const readingOrder = groupOrders.flat();

// What the pager offers on each page, keyed by URL. A guide is a step out
// of its index: it goes back to the index and on to the branch's `after`,
// so every guide returns to the same place and none leads to another. A
// category inside an index has no route and is never a destination.
/** @type {Record<string, { prev?: PagerEntry, next?: PagerEntry }>} */
const pager = {};
for (const order of groupOrders) {
	order.forEach((page, index) => {
		pager[withSlash(page.link)] = { prev: order[index - 1], next: order[index + 1] };
	});
}
for (const group of sidebar) {
	for (const item of group.items) {
		if (!item.items || !item.indexOnly) continue;
		const parent = { text: item.text, link: item.link, group: group.text };
		for (const child of item.items.flatMap((entry) => ("items" in entry ? entry.items : [entry]))) {
			pager[withSlash(child.link)] = { prev: parent, next: item.after };
		}
	}
}

module.exports = {
	siteTitle,
	siteDescription,
	topNav,
	sidebar,
	frameworks,
	redirects,
	footerLinks,
	footer,
	readingOrder,
	pager,
};
