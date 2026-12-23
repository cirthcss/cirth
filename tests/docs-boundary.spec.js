const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { assertDocsBuilt, createServer, docsDist, startServer } = require("../scripts/lib/docs-site");

// A component inside a docs demo must look exactly as Cirth alone draws it.
// Each case renders a demo's own markup a second time, in a page that loads
// nothing but the docs build of Cirth, at the demo's width, and compares
// the computed look of every element, at rest and in its states. A preview
// paints the page canvas of its scheme, as the pasted page does, so nothing
// is carried over.
// scripts/check-demo-boundary.js checks the same boundary statically.
//
// Lengths are compared to a tenth of a pixel, colours exactly: two pages
// can carry the same length through a calc() with a different last digit
// (an optical tracking at a 13.33px mark gave 0.0666667px against
// 0.0666668px in Chromium, a -0.1875em margin -2.5px against -2.4844px in
// WebKit), which no reader sees.

assertDocsBuilt("docs-boundary.spec");

/** @type {import("node:http").Server} */
let server;
/** @type {string} */
let origin;

test.beforeAll(async () => {
	server = createServer();
	origin = await startServer(server);
});

test.afterAll(() => {
	server.close();
});

const properties = [
	"color",
	"background-color",
	"background-image",
	...["top", "right", "bottom", "left"].flatMap((side) => [`border-${side}-color`, `border-${side}-style`, `border-${side}-width`, `padding-${side}`]),
	...["top-left", "top-right", "bottom-right", "bottom-left"].map((corner) => `border-${corner}-radius`),
	"box-shadow",
	"font-family",
	"font-size",
	"font-style",
	"font-weight",
	"line-height",
	"letter-spacing",
	"text-transform",
	"outline-color",
	"outline-style",
	"outline-width",
	"outline-offset",
	"appearance",
	"accent-color",
];

/**
 * @typedef {{
 *   name: string,
 *   url: string,
 *   container: string,
 *   exclude?: string,
 *   classes?: string,
 *   extraProperties?: string[],
 *   targets: { selector: string, states: ("hover" | "active" | "focus" | "click")[] }[],
 * }} Case
 */

/** @type {Case[]} */
const cases = [
	{
		name: "the copyable catalog card",
		url: "/components/card/",
		container: ".docs-demo:has(> .docs-demo-frame > .docs-demo-preview > .docs-demo-body > article > header > figure) .docs-demo-body",
		targets: [{ selector: "h3 > a", states: ["hover", "focus"] }],
	},
	{
		name: "the card with header and footer",
		url: "/components/card/",
		container: ".docs-demo-body",
		targets: [{ selector: "button", states: ["hover", "focus"] }],
	},
	{
		name: "the story's ticket on the home page",
		url: "/",
		container: ".docs-story-result",
		targets: [
			{ selector: "button", states: ["hover", "active", "focus"] },
			{ selector: "input[type='radio']:not(:checked)", states: ["hover", "focus", "click"] },
		],
	},
	{
		name: "the hero's sign-in card",
		url: "/",
		container: ".docs-hero-render",
		targets: [],
	},
	{
		name: "the first button demo",
		url: "/content/button/",
		container: ".docs-demo-body",
		targets: [
			{ selector: "button", states: ["hover", "active", "focus"] },
			{ selector: "button[disabled]", states: ["hover"] },
		],
	},
	{
		name: "the first checkbox demo",
		url: "/forms/checkbox-radio-switch/",
		container: ".docs-demo-body",
		targets: [{ selector: "input[type='checkbox']", states: ["hover", "focus", "click"] }],
	},
	{
		name: "the first text input demo",
		url: "/forms/text-inputs/",
		container: ".docs-demo-body",
		targets: [{ selector: "input", states: ["hover", "focus"] }],
	},
];

/**
 * Every element's look under `root`, in document order.
 * @param {import("@playwright/test").Locator} root
 * @param {string | undefined} exclude
 * @param {string[] | undefined} extraProperties
 */
const lookOf = (root, exclude, extraProperties) =>
	root.evaluate(
		(element, { names, exclude }) =>
			[...element.querySelectorAll("*")].filter(node => !exclude || !node.matches(exclude)).map((node) => {
				const style = getComputedStyle(node);
				return `${node.tagName.toLowerCase()} ${names.map((name) => `${name}=${style.getPropertyValue(name).replace(/-?\d+\.\d+px/g, (n) => `${Math.round(Number.parseFloat(n) * 10) / 10}px`)}`).join("; ")}`;
			}),
		{ names: [...properties, ...(extraProperties ?? [])], exclude },
	);

/**
 * One element's look after putting it in a state.
 * @param {import("@playwright/test").Page} page
 * @param {import("@playwright/test").Locator} target
 * @param {"hover" | "active" | "focus" | "click"} state
 */
const lookIn = async (page, target, state) => {
	await target.scrollIntoViewIfNeeded();
	// WebKit hit-tests a disabled control as its parent, so the pointer is
	// moved over it without waiting for it to receive events.
	const force = await target.isDisabled();
	if (state === "hover") await target.hover({ force });
	if (state === "active") {
		await target.hover({ force });
		await page.mouse.down();
	}
	if (state === "focus") {
		await page.keyboard.press("Shift");
		await target.focus();
	}
	if (state === "click") await target.click();
	const look = await target.evaluate(
		(element, names) => names.map((name) => `${name}=${getComputedStyle(element).getPropertyValue(name).replace(/-?\d+\.\d+px/g, (n) => `${Math.round(Number.parseFloat(n) * 10) / 10}px`)}`).join("; "),
		properties,
	);
	if (state === "active") await page.mouse.up();
	await page.mouse.move(0, 0);
	await target.evaluate((element) => /** @type {HTMLElement} */ (element).blur());
	return look;
};

// --- The full HTML a reader copies reproduces the preview -----------------
//
// The reader's path, not the preview's innerHTML: press the explorer's
// copy button, paste what it copied into a page that loads only
// the distributed dist/cirth.min.css, and compare that page with the
// preview: the same elements with the same attributes, the same computed
// look and the same boxes, within a pixel. The pasted code sits in a box as
// wide as the preview, a section like the preview's body: a block container,
// as the body the code is pasted into is (specs/application-layout.md), on
// the page canvas the preview paints too; the
// default build at 1280 and 390px. Every
// demo on every page of the built site is covered, and a dialog is compared
// open too; the build refuses a markup listing written right after a demo
// (docs/eleventy.config.js).

const siteRoot = path.join(__dirname, "../docs/dist");
const distributed = fs.readFileSync(path.join(__dirname, "../dist/cirth.min.css"), "utf8");
const distributedScoped = fs.readFileSync(path.join(__dirname, "../dist/cirth.scoped.min.css"), "utf8");
const archives = new Set(fs.readdirSync(path.join(__dirname, "../docs/versions")));

/** @param {string} dir @returns {string[]} the URL of every page with a demo */
const pagesWithDemos = (dir = siteRoot) =>
	fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const file = path.join(dir, entry.name);
		const relative = path.relative(siteRoot, file);
		if (entry.isDirectory()) return archives.has(relative) || relative === "lab" ? [] : pagesWithDemos(file);
		if (entry.name !== "index.html") return [];
		return fs.readFileSync(file, "utf8").includes('<figure class="docs-demo') ? [`/${path.dirname(relative)}/`.replace("/./", "/")] : [];
	});

/**
 * Every element under `root`: its tag and attributes, its computed look and
 * its box relative to the root, in document order.
 * @param {import("@playwright/test").Locator} root
 */
const rendered = (root) =>
	root.evaluate((element, names) => {
		const origin = element.getBoundingClientRect();
		const style = getComputedStyle(element);
		const left = origin.left + Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.borderLeftWidth);
		const top = origin.top + Number.parseFloat(style.paddingTop) + Number.parseFloat(style.borderTopWidth);
		return [...element.querySelectorAll("*")].map((node) => {
			const box = node.getBoundingClientRect();
			const look = getComputedStyle(node);
			return {
				markup: `${node.tagName.toLowerCase()} ${[...node.attributes].map((a) => `${a.name}="${a.value}"`).sort().join(" ")}`,
				look: names.map((name) => `${name}=${look.getPropertyValue(name).replace(/-?\d+\.\d+px/g, (n) => `${Math.round(Number.parseFloat(n) * 10) / 10}px`)}`).join("; "),
				// A closed option, a hidden popover or a <style> has no box: its
				// rectangle is the viewport's origin on both pages, not a place.
				box: node.getClientRects().length === 0 ? "none" : [box.left - left, box.top - top, box.width, box.height].map(Math.round).join(","),
			};
		});
	}, [...properties, "display", "position", "margin-top", "margin-right", "margin-bottom", "margin-left"]);

/**
 * The pasted page against the preview: elements, look and boxes.
 * @param {Awaited<ReturnType<typeof rendered>>} pasted
 * @param {Awaited<ReturnType<typeof rendered>>} inDocs
 * @param {string} label
 */
const expectSame = (pasted, inDocs, label) => {
	expect(pasted.map((node) => node.markup), `${label}: elements and attributes`).toEqual(inDocs.map((node) => node.markup));
	expect(pasted.map((node) => node.look), `${label}: computed look`).toEqual(inDocs.map((node) => node.look));
	expect(pasted.map((node) => node.box === "none"), `${label}: rendered elements`).toEqual(inDocs.map((node) => node.box === "none"));
	for (const [position, node] of pasted.entries()) {
		if (node.box === "none") continue;
		const [x, y, w, h] = node.box.split(",").map(Number);
		const [dx, dy, dw, dh] = inDocs[position].box.split(",").map(Number);
		expect(Math.max(Math.abs(x - dx), Math.abs(y - dy), Math.abs(w - dw), Math.abs(h - dh)), `${label}: box of ${node.markup}`).toBeLessThanOrEqual(1);
	}
};

/** @param {import("@playwright/test").Locator} dialog */
const openModal = (dialog) =>
	dialog.evaluate((element) => {
		const box = /** @type {HTMLDialogElement} */ (element);
		box.showModal();
		// showModal() focuses the first control; whether its ring shows depends
		// on how the page was last used, not on the stylesheet, so neither page
		// keeps that focus for the comparison.
		/** @type {HTMLElement | null} */ (document.activeElement)?.blur();
		const rect = box.getBoundingClientRect();
		return [rect.left, rect.top, rect.width, rect.height].map(Math.round).join(",");
	});

// Both schemes on a desktop and a phone in light.
/** @typedef {{ scheme: "light" | "dark", width: number, build: "default" | "scoped" }} ParityRun */
/** @param {string} url @returns {ParityRun[]} */
const parityRuns = (url) => {
	/** @type {ParityRun[]} */
	const runs = [
		{ scheme: "light", width: 1280, build: "default" },
		{ scheme: "dark", width: 1280, build: "default" },
		{ scheme: "light", width: 390, build: "default" },
	];
	return runs;
};

for (const url of pagesWithDemos().sort()) {
	for (const { scheme, width: viewport, build } of parityRuns(url)) {
		test(`the full HTML copied from ${url} reproduces its previews (${scheme}, ${viewport}px, ${build})`, async ({ browser }) => {
			const context = await browser.newContext({ colorScheme: scheme, reducedMotion: "reduce", viewport: { width: viewport, height: 900 } });
			await context.addInitScript(() => {
				/** @type {string[]} */
				const copied = [];
				Object.defineProperty(window, "copied", { value: copied });
				Object.defineProperty(navigator, "clipboard", { value: { writeText: async (/** @type {string} */ text) => void copied.push(text) } });
			});
			const docs = await context.newPage();
			await docs.goto(`${origin}${url}`, { waitUntil: "networkidle" });
			const alone = await context.newPage();
			await alone.goto(`${origin}/404.html`, { waitUntil: "load" });

			const figures = docs.locator("figure.docs-demo");
			const count = await figures.count();
			expect(count).toBeGreaterThan(0);
			// One source band per demo, and no hand-written listing after a demo
			// where it could read as its source (docs/eleventy.config.js).
			expect(await docs.locator("figure.docs-demo > .docs-demo-frame > .docs-demo-source").count()).toBe(count);
			expect(await docs.locator("figure.docs-demo + pre:has(> code.language-html)").count()).toBe(0);
			for (let index = 0; index < count; index += 1) {
				const figure = figures.nth(index);
				// The explorer's own copy button, in its toolbar, while the
				// preview is the view on screen.
				await figure.locator(".docs-explorer-toolbar [data-explorer-copy]").click();
				const code = await docs.evaluate(() => /** @type {any} */ (window).copied.at(-1));
				const preview = figure.locator(".docs-demo-preview");
				const width = await preview.evaluate((element) => {
					const style = getComputedStyle(element);
					return element.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight);
				});

				await alone.setContent(
					build === "scoped"
						? `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${distributedScoped}</style></head><body><div class="cirth" data-theme="${scheme}"><main><section id="root" style="inline-size: ${width}px">${code}</section></main></div></body></html>`
						: `<!doctype html><html lang="en" data-theme="${scheme}"><head><meta charset="utf-8"><style>${distributed}</style></head><body><main><section id="root" style="inline-size: ${width}px">${code}</section></main></body></html>`,
					{ waitUntil: "load" },
				);
				// An autofocus target (an error summary) takes focus in the pasted
				// page, never in a still preview, which is inert: focus is state,
				// not the look under comparison.
				await alone.evaluate(() => /** @type {HTMLElement | null} */ (document.activeElement)?.blur());
				// The preview stands for the page's root and its one child for the
				// body (scripts/lib/preview-scope.js): the snippet is that child's.
				const inDocs = await rendered(preview.locator(":scope > .docs-demo-body"));
				const pasted = await rendered(alone.locator("#root"));
				const label = `${url} demo ${index + 1}`;
				expectSame(pasted, inDocs, label);

				// A dialog is compared open as well: in the top layer, over the
				// viewport, both pages draw the same card in the same place.
				if (await preview.locator("dialog").count()) {
					const docsDialog = preview.locator("dialog").first();
					const pastedDialog = alone.locator("#root dialog").first();
					// The pointer, left where the copy button was, must not hover
					// what the dialog opens under it on one page only.
					await docs.mouse.move(0, 0);
					await alone.mouse.move(0, 0);
					expect(await openModal(pastedDialog), `${label}: open dialog box`).toBe(await openModal(docsDialog));
					expectSame(await rendered(pastedDialog), await rendered(docsDialog), `${label} (open)`);
					await docsDialog.evaluate((element) => /** @type {HTMLDialogElement} */ (element).close());
				}
			}
			await context.close();
		});
	}
}

for (const scheme of /** @type {const} */ (["light", "dark"])) {
	for (const entry of cases) {
		test(`${entry.name} looks as Cirth alone draws it (${scheme})`, async ({ browser }) => {
			const context = await browser.newContext({ colorScheme: scheme, reducedMotion: "reduce", viewport: { width: 1280, height: 900 } });
			const docs = await context.newPage();
			await docs.goto(`${origin}${entry.url}`, { waitUntil: "networkidle" });
			const container = docs.locator(entry.container).first();
			const { html, width } = await container.evaluate((element) => ({
				html: element.innerHTML,
				width: element.clientWidth - Number.parseFloat(getComputedStyle(element).paddingLeft) - Number.parseFloat(getComputedStyle(element).paddingRight),
			}));

			const alone = await context.newPage();
			await alone.goto(`${origin}/404.html`, { waitUntil: "load" });
			await alone.setContent(
				`<!doctype html><html lang="en" data-theme="${scheme}"><head><meta charset="utf-8"><link rel="stylesheet" href="${origin}/styles/generated/cirth-docs.css"></head><body><main><section id="root" class="${entry.classes ?? ""}" style="inline-size: ${width}px">${html}</section></main></body></html>`,
				{ waitUntil: "load" },
			);
			const root = alone.locator("#root");

			// At rest, element by element.
			expect(await lookOf(root, entry.exclude, entry.extraProperties)).toEqual(await lookOf(container, entry.exclude, entry.extraProperties));

			// In each state, on both pages the same way.
			for (const target of entry.targets) {
				for (const state of target.states) {
					const inDocs = await lookIn(docs, container.locator(target.selector).first(), state);
					const inAlone = await lookIn(alone, root.locator(target.selector).first(), state);
					expect(inDocs, `${target.selector} ${state}`).toBe(inAlone);
				}
			}
			await context.close();
		});
	}
}

// An example that looks operable must be honest about this site having no
// server: a live preview with a form that is not a dialog's, a control that
// overrides where a form goes, or a link that only changes the query
// carries a note under its preview, and a response the site cannot give is
// a still. Read from the DOM the browser builds for every built page that
// has a live preview, independently of how the build decides; the
// archives under /v0.*/ and /next/ are frozen and left out.
test("no live example submits or pages without saying this site has no server", async ({ page, browserName }) => {
	test.skip(browserName !== "chromium", "One engine reads the built pages; the markup is the same in every engine");
	test.setTimeout(120_000);
	/** @type {string[]} */
	const urls = [];
	/** @param {string} dir */
	const walk = (dir) => {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			const full = path.join(dir, entry.name);
			if (entry.isDirectory()) {
				if (!/^(v\d|next$|lab$|pagefind$)/.test(entry.name)) walk(full);
			} else if (entry.name === "index.html" && fs.readFileSync(full, "utf8").includes('class="docs-demo-preview"')) {
				urls.push(`/${path.relative(docsDist, path.dirname(full)).split(path.sep).join("/")}/`.replace("//", "/"));
			}
		}
	};
	walk(docsDist);
	/** @type {string[]} */
	const silent = [];
	let operable = 0;
	for (const url of urls) {
		await page.goto(`${origin}${url}`);
		const figures = await page.evaluate(() =>
			[...document.querySelectorAll("figure.docs-demo")].map((figure) => {
				const preview = figure.querySelector(":scope > .docs-demo-frame > .docs-demo-preview");
				if (!preview || preview.hasAttribute("inert")) return null;
				const forms = [...preview.querySelectorAll("form")].filter((form) => form.method !== "dialog");
				const redirected = preview.querySelectorAll("[formaction], [formmethod]").length > 0;
				const queryLinks = [...preview.querySelectorAll("a[href]")].filter((link) => {
					const anchor = /** @type {HTMLAnchorElement} */ (link);
					return anchor.pathname === location.pathname && anchor.search !== "";
				});
				const operable = forms.length > 0 || redirected || queryLinks.length > 0;
				const note = figure.querySelector(":scope > .docs-demo-frame > p.docs-demo-note");
				return { operable, noted: Boolean(note && /no server/.test(note.textContent ?? "") && note.previousElementSibling === preview) };
			}),
		);
		for (const [index, figure] of figures.entries()) {
			if (!figure?.operable) continue;
			operable += 1;
			if (!figure.noted) silent.push(`${url} #${index + 1}`);
		}
	}
	expect(operable, "live examples with a form or a query link").toBeGreaterThan(5);
	expect(silent).toEqual([]);
});

// --- A preview's own preset and scheme ----------------------------------
//
// The explorer gives every preview a preset and a scheme of its own
// (generated/preview/, docs/public/explorer.js). Each is held to pages that
// load only Cirth and, for a preset, that preset's sheet, in that scheme,
// while the site around the preview is in a different preset and in the
// other scheme, so nothing the preview shows can be the site's.
//
//   - The look and box of every element, a dialog open in the top layer
//     and its ::backdrop: against the distributed dist/cirth.min.css and
//     dist/presets/<name>.min.css.
//   - The value of every token the build declares, on every element of the
//     example, on screen and on paper: against the same sheets compiled
//     from src/ for this site (styles/generated/), because a custom
//     property keeps the spelling of its stylesheet and the distributed
//     one is minified.

const presetNames = fs
	.readdirSync(path.join(__dirname, "../dist/presets"))
	.filter((name) => name.endsWith(".min.css"))
	.map((name) => name.replace(/\.min\.css$/, ""))
	.sort();
const tokenNames = [...new Set([...distributed.matchAll(/(--cirth-[\w-]+)\s*:/g)].map(([, name]) => name))].sort();

/**
 * Every token on every element under `root`, one line per element.
 * @param {import("@playwright/test").Locator} root
 */
const tokensUnder = (root) =>
	root.evaluate(
		(element, names) =>
			[...element.querySelectorAll("*")].map((node) => {
				const style = getComputedStyle(node);
				return `${node.tagName.toLowerCase()} ${names.map((name) => `${name}: ${style.getPropertyValue(name).trim()}`).join("; ")}`;
			}),
		tokenNames,
	);

/**
 * The tokens that differ, element by element, rather than two lists of
 * thousands of lines.
 * @param {string[]} actual
 * @param {string[]} expected
 */
const tokenDifferences = (actual, expected) => {
	if (actual.length !== expected.length) return [`${actual.length} elements, expected ${expected.length}`];
	return actual.flatMap((line, index) => {
		const mine = line.split("; ");
		const theirs = expected[index].split("; ");
		return mine.filter((entry, at) => entry !== theirs[at]).map((entry, at) => `element ${index + 1}: ${entry} (expected ${theirs[mine.indexOf(entry)] ?? at})`);
	});
};

/**
 * Every alpha at the 8 bits a minified sheet keeps: Lightning CSS writes
 * 37.5% black as #00000060, which Firefox then reads as 0.376.
 * @param {string} text
 */
const eightBitText = (text) =>
	text.replace(/(rgba\([^)]*?,\s*|\/\s*)(\d*\.\d+)\)/g, (_, before, alpha) => `${before}${Math.round(Number(alpha) * 255)}/255)`);
/** @param {Awaited<ReturnType<typeof rendered>>} nodes */
const eightBit = (nodes) => nodes.map((node) => ({ ...node, look: eightBitText(node.look) }));

/** @param {import("@playwright/test").Locator} dialog */
const backdropOf = (dialog) =>
	dialog.evaluate((element, names) => {
		const style = getComputedStyle(element, "::backdrop");
		return names.map((name) => `${name}=${style.getPropertyValue(name).replace(/-?\d+\.\d+px/g, (n) => `${Math.round(Number.parseFloat(n) * 10) / 10}px`)}`).join("; ");
	}, ["background-color", "backdrop-filter", "color-scheme"]);

/** @type {{ name: string, url: string, has: string }[]} */
const appearanceCases = [
	{ name: "a field", url: "/forms/text-inputs/", has: "input:not([type=checkbox]):not([type=radio])" },
	{ name: "a card", url: "/components/card/", has: "article" },
	{ name: "a table", url: "/content/table/", has: "table" },
	{ name: "a dialog", url: "/components/modal/", has: "dialog" },
	{ name: "a popover", url: "/components/popover/", has: "[popover]" },
];

for (const local of ["default", ...presetNames]) {
	for (const scheme of /** @type {const} */ (["light", "dark"])) {
		// The site in another preset and the other scheme than the preview.
		const site = local === "metro" ? "material" : "metro";
		const siteScheme = scheme === "light" ? "dark" : "light";
		test(`a preview in ${local}, ${scheme}, is that preset and scheme alone, under a site in ${site}, ${siteScheme}`, async ({ browser }) => {
			test.setTimeout(180_000);
			const context = await browser.newContext({ colorScheme: siteScheme, reducedMotion: "reduce", viewport: { width: 1280, height: 900 } });
			await context.addInitScript(
				({ site, siteScheme }) => {
					sessionStorage.setItem("cirth-preset", site);
					localStorage.setItem("cirth-theme", siteScheme);
				},
				{ site, siteScheme },
			);
			const docs = await context.newPage();
			const alone = await context.newPage();
			const compiled = await context.newPage();
			await alone.goto(`${origin}/404.html`, { waitUntil: "load" });
			await compiled.goto(`${origin}/404.html`, { waitUntil: "load" });
			const presetSheet = local === "default" ? "" : fs.readFileSync(path.join(__dirname, `../dist/presets/${local}.min.css`), "utf8");
			const compiledSheets = [`${origin}/styles/generated/cirth-docs.css`, ...(local === "default" ? [] : [`${origin}/styles/generated/presets/${local}.css`])]
				.map((href) => `<link rel="stylesheet" href="${href}">`)
				.join("");

			for (const entry of appearanceCases) {
				await docs.goto(`${origin}${entry.url}`, { waitUntil: "networkidle" });
				await expect(docs.locator("html")).toHaveAttribute("data-theme", siteScheme);
				await expect(docs.locator("#cirth-preset-stylesheet"), "the site has its own preset").toHaveCount(1);
				const figure = docs.locator(`figure.docs-demo:has(> .docs-demo-frame > .docs-demo-preview ${entry.has})`).first();
				const preview = figure.locator(":scope > .docs-demo-frame > .docs-demo-preview");
				await figure.getByRole("combobox", { name: "Preview preset" }).selectOption(local);
				// A preset's sheet is fetched on the first choice: allow it time.
				await expect(preview).toHaveAttribute("data-preview-preset", local, { timeout: 15_000 });
				const dark = figure.getByRole("switch", { name: "Dark preview" });
				if (scheme === "dark") await dark.check();
				else await dark.uncheck();
				await expect(preview).toHaveAttribute("data-theme", scheme);

				const code = await figure.locator(":scope > .docs-demo-frame > .docs-demo-source code").evaluate((element) => element.textContent ?? "");
				const width = await preview.evaluate((element) => {
					const style = getComputedStyle(element);
					return element.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight);
				});
				const page = `<body><main><section id="root" style="inline-size: ${width}px">${code}</section></main></body></html>`;
				await alone.setContent(`<!doctype html><html lang="en" data-theme="${scheme}"><head><meta charset="utf-8"><style>${distributed}</style><style>${presetSheet}</style></head>${page}`, { waitUntil: "load" });
				await compiled.setContent(`<!doctype html><html lang="en" data-theme="${scheme}"><head><meta charset="utf-8">${compiledSheets}</head>${page}`, { waitUntil: "load" });
				for (const each of [alone, compiled]) await each.evaluate(() => /** @type {HTMLElement | null} */ (document.activeElement)?.blur());
				const label = `${entry.name} (${entry.url}) in ${local}, ${scheme}`;

				const body = preview.locator(":scope > .docs-demo-body");
				expect(tokenDifferences(await tokensUnder(body), await tokensUnder(compiled.locator("#root"))), `${label}: tokens`).toEqual([]);
				expectSame(eightBit(await rendered(alone.locator("#root"))), eightBit(await rendered(body)), label);

				if (entry.has === "dialog") {
					const docsDialog = preview.locator("dialog").first();
					const pastedDialog = alone.locator("#root dialog").first();
					await docs.mouse.move(0, 0);
					await alone.mouse.move(0, 0);
					expect(await openModal(pastedDialog), `${label}: open dialog box`).toBe(await openModal(docsDialog));
					expectSame(eightBit(await rendered(pastedDialog)), eightBit(await rendered(docsDialog)), `${label} (open)`);
					expect(eightBitText(await backdropOf(docsDialog)), `${label}: backdrop`).toBe(eightBitText(await backdropOf(pastedDialog)));
					await docsDialog.evaluate((element) => /** @type {HTMLDialogElement} */ (element).close());
					await pastedDialog.evaluate((element) => /** @type {HTMLDialogElement} */ (element).close());
				}

				// An open popover is in the top layer, placed against the viewport:
				// its look and its place there, not its place in the example.
				if (entry.has === "[popover]") {
					const docsPopover = preview.locator("[popover]").first();
					const pastedPopover = alone.locator("#root [popover]").first();
					const opened = (/** @type {import("@playwright/test").Locator} */ popover) =>
						popover.evaluate((element, names) => {
							/** @type {HTMLElement} */ (element).showPopover();
							const style = getComputedStyle(element);
							const box = element.getBoundingClientRect();
							return {
								look: names.map((name) => `${name}=${style.getPropertyValue(name).replace(/-?\d+\.\d+px/g, (n) => `${Math.round(Number.parseFloat(n) * 10) / 10}px`)}`).join("; "),
								box: [box.left, box.top, box.width, box.height].map(Math.round).join(","),
							};
						}, properties);
					const [inDocs, pasted] = [await opened(docsPopover), await opened(pastedPopover)];
					expect(eightBitText(inDocs.look), `${label}: open popover`).toBe(eightBitText(pasted.look));
					expect(inDocs.box, `${label}: open popover's place`).toBe(pasted.box);
					for (const popover of [docsPopover, pastedPopover]) await popover.evaluate((element) => /** @type {HTMLElement} */ (element).hidePopover());
				}

				// On paper, as the pasted page prints. The tools are not printed, so
				// the example moves: the pointer, left on them, is moved off first.
				await docs.mouse.move(0, 0);
				for (const each of [docs, compiled]) await each.emulateMedia({ media: "print" });
				expect(tokenDifferences(await tokensUnder(body), await tokensUnder(compiled.locator("#root"))), `${label}: tokens in print`).toEqual([]);
				for (const each of [docs, compiled]) await each.emulateMedia({ media: "screen" });
			}
			await context.close();
		});
	}
}

/**
 * Picks a preset and a scheme for the first preview holding `has`, and
 * returns that preview's body.
 * @param {import("@playwright/test").Page} page
 * @param {string} has
 * @param {string} preset
 * @param {"light" | "dark"} scheme
 */
const showPreviewIn = async (page, has, preset, scheme) => {
	const figure = page.locator(`figure.docs-demo:has(> .docs-demo-frame > .docs-demo-preview ${has})`).first();
	const preview = figure.locator(":scope > .docs-demo-frame > .docs-demo-preview");
	await figure.getByRole("combobox", { name: "Preview preset" }).selectOption(preset);
	await expect(preview).toHaveAttribute("data-preview-preset", preset, { timeout: 15_000 });
	const dark = figure.getByRole("switch", { name: "Dark preview" });
	if (scheme === "dark") await dark.check();
	else await dark.uncheck();
	await expect(preview).toHaveAttribute("data-theme", scheme);
	// With motion allowed, the example's colours move to the new values;
	// measured once they are there.
	// The example's transitions only: a spinner's animation never finishes,
	// and Firefox leaves the transitions of the site's links inside a closed
	// disclosure running.
	await expect
		.poll(() =>
			page.evaluate(
				() =>
					document.getAnimations().filter((animation) => {
						const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
						return animation instanceof CSSTransition && animation.playState === "running" && target?.closest(".docs-demo-preview");
					}).length,
			),
		)
		.toBe(0);
	return { figure, body: preview.locator(":scope > .docs-demo-body") };
};

/**
 * A page of Cirth alone: the docs' compiled sheets (for token spellings) or
 * the distributed ones, with `html` in `#root`.
 * @param {import("@playwright/test").Page} page
 * @param {{ preset: string, scheme: "light" | "dark", html: string, width: number, distributedSheets: boolean }} options
 */
const aloneWith = async (page, { preset, scheme, html, width, distributedSheets }) => {
	const head = distributedSheets
		? `<style>${distributed}</style><style>${preset === "default" ? "" : fs.readFileSync(path.join(__dirname, `../dist/presets/${preset}.min.css`), "utf8")}</style>`
		: [`${origin}/styles/generated/cirth-docs.css`, ...(preset === "default" ? [] : [`${origin}/styles/generated/presets/${preset}.css`])].map((href) => `<link rel="stylesheet" href="${href}">`).join("");
	await page.setContent(`<!doctype html><html lang="en" data-theme="${scheme}"><head><meta charset="utf-8">${head}</head><body><main><section id="root" style="inline-size: ${width}px">${html}</section></main></body></html>`, { waitUntil: "load" });
	return page.locator("#root");
};

test("choosing one preset after another leaves nothing of the one before", async ({ browser }) => {
	test.setTimeout(120_000);
	const context = await browser.newContext({ colorScheme: "dark", reducedMotion: "reduce", viewport: { width: 1280, height: 900 } });
	await context.addInitScript(() => sessionStorage.setItem("cirth-preset", "metro"));
	const docs = await context.newPage();
	const alone = await context.newPage();
	await alone.goto(`${origin}/404.html`, { waitUntil: "load" });
	await docs.goto(`${origin}/components/card/`, { waitUntil: "networkidle" });
	// Material and Metro override different derived tokens, so whatever
	// one left behind would show under the other or under the default.
	for (const preset of ["material", "metro", "default", "material", "default"]) {
		const { figure, body } = await showPreviewIn(docs, "article", preset, "light");
		const html = await figure.locator(":scope > .docs-demo-frame > .docs-demo-source code").evaluate((element) => element.textContent ?? "");
		const width = await body.evaluate((element) => element.clientWidth);
		const root = await aloneWith(alone, { preset, scheme: "light", html, width, distributedSheets: false });
		expect(tokenDifferences(await tokensUnder(body), await tokensUnder(root)), `after ${preset}`).toEqual([]);
	}
	await context.close();
});

for (const scheme of /** @type {const} */ (["light", "dark"])) {
	test(`with increased contrast and motion allowed, every local preset matches its page (${scheme})`, async ({ browser }) => {
		test.setTimeout(120_000);
		const siteScheme = scheme === "light" ? "dark" : "light";
		const context = await browser.newContext({ colorScheme: siteScheme, contrast: "more", reducedMotion: "no-preference", viewport: { width: 1280, height: 900 } });
		await context.addInitScript((siteScheme) => {
			sessionStorage.setItem("cirth-preset", "material");
			localStorage.setItem("cirth-theme", siteScheme);
		}, siteScheme);
		const docs = await context.newPage();
		const alone = await context.newPage();
		const compiled = await context.newPage();
		await alone.goto(`${origin}/404.html`, { waitUntil: "load" });
		await compiled.goto(`${origin}/404.html`, { waitUntil: "load" });
		for (const preset of ["default", ...presetNames]) {
			await docs.goto(`${origin}/components/card/`, { waitUntil: "networkidle" });
			const { figure, body } = await showPreviewIn(docs, "article", preset, scheme);
			await docs.mouse.move(0, 0);
			const html = await figure.locator(":scope > .docs-demo-frame > .docs-demo-source code").evaluate((element) => element.textContent ?? "");
			const width = await body.evaluate((element) => element.clientWidth);
			const tokens = await aloneWith(compiled, { preset, scheme, html, width, distributedSheets: false });
			const looks = await aloneWith(alone, { preset, scheme, html, width, distributedSheets: true });
			expect(tokenDifferences(await tokensUnder(body), await tokensUnder(tokens)), `${preset}: tokens`).toEqual([]);
			expectSame(eightBit(await rendered(looks)), eightBit(await rendered(body)), `${preset}, ${scheme}, increased contrast`);
		}
		await context.close();
	});
}

test("an element that forces a scheme inside a preview takes the preview's preset in that scheme", async ({ browser }) => {
	test.setTimeout(120_000);
	const context = await browser.newContext({ colorScheme: "light", reducedMotion: "reduce", viewport: { width: 1280, height: 900 } });
	await context.addInitScript(() => sessionStorage.setItem("cirth-preset", "metro"));
	const docs = await context.newPage();
	const compiled = await context.newPage();
	await compiled.goto(`${origin}/404.html`, { waitUntil: "load" });
	await docs.goto(`${origin}/content/button/`, { waitUntil: "networkidle" });
	// Nested both ways, in a preset that overrides derived tokens on every
	// element that forces a scheme (helpers/_selectors.scss, scheme-roots).
	const nested = '<section data-theme="dark"><button type="button">Dark</button><p>Text <a href="#x">link</a></p><section data-theme="light"><button type="button" class="secondary">Light</button></section></section>';
	for (const scheme of /** @type {const} */ (["light", "dark"])) {
		const { body } = await showPreviewIn(docs, "button", "material", scheme);
		await body.evaluate((element, html) => {
			element.querySelector("[data-nested]")?.remove();
			element.insertAdjacentHTML("beforeend", `<div data-nested>${html}</div>`);
		}, nested);
		const width = await body.evaluate((element) => element.clientWidth);
		const html = await body.evaluate((element) => element.innerHTML);
		const root = await aloneWith(compiled, { preset: "material", scheme, html, width, distributedSheets: false });
		expect(tokenDifferences(await tokensUnder(body), await tokensUnder(root)), `preview ${scheme}`).toEqual([]);
	}
	await context.close();
});
