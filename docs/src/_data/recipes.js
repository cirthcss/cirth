// The recipes (docs/src/pages/recipes/), as data.
//
// A recipe is a piece of a page, never a page: one parent component, which
// decides the section it is listed under, and a few supporting ones. Each is
// a snippet in docs/src/content/demos/recipe-<slug>.html built from the
// shipped stylesheet alone. A recipe that cannot be built that way cleanly
// has found a gap in Cirth: it is listed as "coming-soon" with the issue
// that records the gap, and gets no page until the gap is fixed.
//
// The index, every recipe page and every standalone render under
// /lab/recipes/ read this one list, so adding a recipe is a snippet and an
// entry here.

const { themeVariants } = require("../../../scripts/lib/docs-site");

/** @param {string} text @param {string} link */
const use = (text, link) => ({ text, link });

const contexts = [
	{ id: "marketing", label: "Marketing" },
	{ id: "application", label: "Application UI" },
	{ id: "ecommerce", label: "E-commerce" },
	{ id: "blog", label: "Blog & articles" },
];

/**
 * @typedef {{ text: string, link: string }} Use
 * @typedef {{
 *   slug: string,
 *   title: string,
 *   summary: string,
 *   contexts: string[],
 *   uses: Use[],
 *   status?: "ready" | "coming-soon",
 *   issue?: number,
 * }} RecipeEntry
 * @typedef {RecipeEntry & { demo: string, section: string, status: "ready" | "coming-soon" }} Recipe
 * @typedef {{ id: string, title: string, doc: string, recipes: Recipe[] }} Section
 */

/** @type {{ id: string, title: string, doc: string, recipes: RecipeEntry[] }[]} */
const entries = [
	{
		id: "card",
		title: "Card",
		doc: "/components/card",
		recipes: [
			{
				slug: "card-vertical",
				title: "Vertical card",
				summary: "An image in a figure above a title, a short description and one action.",
				contexts: ["marketing", "blog"],
				uses: [
					use("Card", "/components/card"),
					use("Figure", "/content/figure"),
					use("Button", "/content/button"),
				],
			},
			{
				slug: "card-horizontal",
				title: "Horizontal card",
				summary: "The image beside the text, stacking above it when the card is narrow.",
				contexts: ["marketing", "blog"],
				uses: [
					use("Card", "/components/card"),
					use("Row", "/layout/row"),
					use("Figure", "/content/figure"),
				],
			},
			{
				slug: "card-article",
				title: "Article card",
				summary: "A post's title, byline and excerpt, with its reading time in the footer band.",
				contexts: ["blog"],
				uses: [use("Card", "/components/card"), use("Typography", "/content/typography")],
			},
			{
				slug: "profile",
				title: "Profile card",
				summary: "Account details as a description list, and a share popover with no script.",
				contexts: ["application"],
				uses: [
					use("Card", "/components/card"),
					use("Description list", "/content/description-list"),
					use("Popover", "/components/popover"),
				],
			},
			{
				slug: "pricing",
				title: "Pricing plans",
				summary: "Three plan cards that wrap onto one column on a phone.",
				contexts: ["marketing", "ecommerce"],
				uses: [
					use("Card", "/components/card"),
					use("Grid", "/layout/grid"),
					use("Button", "/content/button"),
				],
			},
		],
	},
	{
		id: "form",
		title: "Form",
		doc: "/forms/",
		recipes: [
			{
				slug: "sign-in",
				title: "Sign in",
				summary: "A card with a title band, two fields, a switch and a footer link.",
				contexts: ["application"],
				uses: [
					use("Card", "/components/card"),
					use("Text inputs", "/forms/text-inputs"),
					use("Switch", "/forms/checkbox-radio-switch"),
				],
			},
		],
	},
	{
		id: "table",
		title: "Table",
		doc: "/content/table",
		recipes: [
			{
				slug: "data-table",
				title: "Data table",
				summary: "A filterable table with a caption, row headers, a footer total and pagination.",
				contexts: ["application"],
				uses: [
					use("Table", "/content/table"),
					use("Overflow auto", "/layout/overflow-auto"),
					use("Search", "/forms/input-search"),
					use("Nav", "/components/nav"),
				],
			},
		],
	},
	{
		id: "navigation",
		title: "Navigation",
		doc: "/components/nav",
		recipes: [
			{
				slug: "navbar",
				title: "Navbar",
				summary: "A brand, the current section and an account menu in one bar.",
				contexts: ["application", "marketing"],
				uses: [use("Nav", "/components/nav"), use("Dropdown", "/components/dropdown")],
			},
			{
				slug: "sidebar",
				title: "Sidebar",
				summary: "A vertical list of sections with the current one marked, in an aside.",
				contexts: ["application"],
				uses: [use("Nav", "/components/nav"), use("Landmarks", "/layout/landmarks")],
			},
		],
	},
	{
		id: "accordion",
		title: "Accordion",
		doc: "/components/accordion",
		recipes: [
			{
				slug: "faq",
				title: "FAQ",
				summary: "An exclusive accordion: open one answer and the others close, by the browser.",
				contexts: ["marketing", "ecommerce"],
				uses: [use("Accordion", "/components/accordion")],
			},
		],
	},
];

const contextIds = new Set(contexts.map(({ id }) => id));
const slugs = new Set();

/** @type {Section[]} */
const sections = entries.map((section) => ({
	...section,
	recipes: section.recipes.map((entry) => {
		if (slugs.has(entry.slug)) throw new Error(`[recipes] duplicate slug: ${entry.slug}`);
		slugs.add(entry.slug);
		for (const context of entry.contexts) {
			if (!contextIds.has(context)) throw new Error(`[recipes] ${entry.slug}: unknown context "${context}"`);
		}
		const status = entry.status ?? "ready";
		if (status === "coming-soon" && !Number.isInteger(entry.issue)) {
			throw new Error(`[recipes] ${entry.slug}: a coming-soon recipe names the issue that blocks it`);
		}
		return { ...entry, status, demo: `recipe-${entry.slug}`, section: section.id };
	}),
}));

const all = sections.flatMap((section) => section.recipes);

// A context chip with nothing behind it would filter the index down to an
// empty page.
for (const { id } of contexts) {
	if (!all.some((recipe) => recipe.contexts.includes(id))) {
		throw new Error(`[recipes] context "${id}" has no recipe`);
	}
}

const ready = all.filter((recipe) => recipe.status === "ready");

// Every ready recipe on its own, in each build a recipe is held to and each
// theme the docs are tested in. The mode is left to prefers-color-scheme.
const builds = [
	{ name: "default", stylesheet: "cirth-lab-default.css" },
	{ name: "scoped", stylesheet: "cirth-lab-scoped.css" },
];
const frames = ready.flatMap((recipe) =>
	builds.flatMap((build) =>
		themeVariants.map((theme) => ({
			recipe,
			build: build.name,
			theme: theme.name,
			stylesheet: build.stylesheet,
			preset: theme.name === "default" ? null : theme.name,
		})),
	),
);

module.exports = { contexts, sections, all, ready, frames };
