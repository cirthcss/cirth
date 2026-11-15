// The recipes (docs/src/pages/recipes/), as data.
//
// A recipe is a piece of a page, never a page: one parent component, which
// decides the section it is listed under, and a few supporting ones. Each is
// a snippet in docs/src/content/demos/recipe-<slug>.html, and that snippet is
// everything a reader copies. A recipe declares what it needs:
//
//   - "cirth": the snippet is HTML on the shipped stylesheet and nothing
//     else;
//   - "application": the snippet also carries the application's own CSS or
//     script, complete, in a <style> or <script> of the snippet, so it is
//     shown in the code panel and copied with the markup.
//
// Application code in a recipe is the reader's to own and adapt. It is not
// a gap in Cirth, and a recipe alone does not justify a class or a token in
// the library: that takes the scope review in specs/README.md. The docs'
// own CSS never stands in for either kind. A recipe that is not ready is
// listed as "coming-soon" with the issue that says why, and gets no page.
//
// The index, every recipe page and every standalone render under
// /lab/recipes/ read this one list, so adding a recipe is a snippet and an
// entry here.

const fs = require("node:fs");
const path = require("node:path");
const { themeVariants } = require("../../../scripts/lib/docs-site");

/** @param {string} text @param {string} link */
const use = (text, link) => ({ text, link });

const contexts = [
	{ id: "marketing", label: "Marketing" },
	{ id: "application", label: "Application UI" },
	{ id: "ecommerce", label: "E-commerce" },
	{ id: "blog", label: "Blog & articles" },
];

// `preview` is the picture the catalog shows for a ready recipe, taken by
// scripts/capture-recipes.js from its standalone render in the default
// theme: the window it is laid out in (`viewport`), how much of it from the
// starting corner the picture holds (`width`, CSS pixels, at 16:10), how
// far down it starts (`offset`), and
// the picture's text alternative. 640px or less keeps body text at about
// 9px or more in a catalog card 360px wide; a window as wide as the crop
// shows a card whole rather than cut at its side. The recipe itself is never restyled.

/**
 * @typedef {{ text: string, link: string }} Use
 * @typedef {{ viewport: number, width: number, offset?: number, alt: string }} Preview
 * @typedef {{
 *   slug: string,
 *   title: string,
 *   summary: string,
 *   contexts: string[],
 *   uses: Use[],
 *   requires?: "cirth" | "application",
 *   status?: "ready" | "coming-soon",
 *   issue?: number,
 *   preview?: Preview,
 * }} RecipeEntry
 * @typedef {RecipeEntry & { demo: string, section: string, status: "ready" | "coming-soon", requires: "cirth" | "application" }} Recipe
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
				preview: { viewport: 520, width: 520, offset: 215, alt: "A card with a picture of green hills above its title, a short description and a button." },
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
				preview: { viewport: 640, width: 640, alt: "A card with the picture of green hills beside its title and description." },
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
				preview: { viewport: 640, width: 640, alt: "An article card: its linked title, the author and the date, an excerpt and the reading time." },
				title: "Article card",
				summary: "A post's title, byline and excerpt, with its reading time under the excerpt.",
				contexts: ["blog"],
				uses: [use("Card", "/components/card"), use("Typography", "/content/typography")],
			},
			{
				slug: "profile",
				preview: { viewport: 560, width: 560, alt: "A profile card: a name and a role, then the email, the time zone and the membership details." },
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
				preview: { viewport: 1240, width: 600, alt: "Pricing plans side by side, Starter and Team, each with its price, what it includes and a button." },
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
				preview: { viewport: 560, width: 560, alt: "A sign-in card: a greeting, email and password fields and a link to reset the password." },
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
				preview: { viewport: 600, width: 624, alt: "A card holding a table of team members: its title and name filter in the header, then rows of names, roles and seats." },
				title: "Data table",
				summary: "A filterable table in a card, with row headers, badges, a total row and pagination.",
				contexts: ["application"],
				uses: [
					use("Table", "/content/table"),
					use("Badge", "/components/badge"),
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
				preview: { viewport: 600, width: 600, alt: "A navigation bar: the product name, then a link and the signed-in user's menu." },
				title: "Navbar",
				summary: "A brand, the current section and an account menu in one bar.",
				contexts: ["application", "marketing"],
				uses: [use("Nav", "/components/nav"), use("Dropdown", "/components/dropdown")],
			},
			{
				slug: "sidebar",
				preview: { viewport: 980, width: 520, alt: "A sidebar of navigation links, with Orders marked as the current page." },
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
				preview: { viewport: 640, width: 640, alt: "A list of questions, the first one open with its answer." },
				title: "FAQ",
				summary: "An exclusive accordion: when you open one answer, the browser closes the others.",
				contexts: ["marketing", "ecommerce"],
				uses: [use("Accordion", "/components/accordion")],
			},
		],
	},
];

// What each kind of recipe says it needs, on its card and its page.
const requirements = {
	cirth: { label: "Cirth only", note: "HTML and the Cirth stylesheet, nothing else." },
	application: { label: "Cirth and application code", note: "Includes CSS or a script of your own, in the source you copy." },
};

const demosFolder = path.join(__dirname, "../content/demos");
// Whether a snippet carries code of its own: a style or a script element.
/** @param {string} demo */
const carriesCode = (demo) => /<(?:style|script)\b/i.test(fs.readFileSync(path.join(demosFolder, `${demo}.html`), "utf8"));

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
		if (status === "ready" && !entry.preview?.alt) throw new Error(`[recipes] ${entry.slug}: a ready recipe has a preview with its text alternative`);
		if (status === "coming-soon" && !Number.isInteger(entry.issue)) {
			throw new Error(`[recipes] ${entry.slug}: a coming-soon recipe names the issue that blocks it`);
		}
		// The label is held to the snippet: a recipe that says Cirth only has
		// no code of its own, and one that says it has carries it in full.
		const requires = entry.requires ?? "cirth";
		const demo = `recipe-${entry.slug}`;
		if (status === "ready" && carriesCode(demo) !== (requires === "application")) {
			throw new Error(
				requires === "application"
					? `[recipes] ${entry.slug}: an application recipe carries its CSS or script in ${demo}.html`
					: `[recipes] ${entry.slug}: ${demo}.html has a style or a script; declare requires: "application"`,
			);
		}
		return { ...entry, status, requires, demo, section: section.id };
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

module.exports = { contexts, requirements, sections, all, ready, frames };
