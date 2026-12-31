const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { contrastRatio, parseColor } = require("../scripts/lib/color");
const { setContent } = require("./helpers/render");

// gh#32 — the @media print pass (src/utilities/_print.scss).
//
// The failure this exists to catch is invisible on screen and expensive to
// notice: a page printed while the dark scheme is active keeps its
// near-white text, while the browser drops the dark background it was
// legible against (print-color-adjust: economy), so the sheet comes out
// blank. Both schemes are therefore asserted to print the same ink.
//
// Rendered against the built stylesheet with page.emulateMedia, not
// against the docs site: the pass is a property of dist/, and setContent
// keeps the fixtures small enough to read.
//
// Every main build carries the pass, last, so it wins over component rules
// by source position (specs/print-in-main-build.md). Each fixture loads the
// main build alone, as a page with one <link> does.

const projectRoot = path.join(__dirname, "..");

const builds = [
	{
		file: "dist/cirth.css",
		name: "default",
		scope: "",
	},
	{
		file: "dist/cirth.classless.css",
		name: "classless",
		scope: "",
	},
	{
		file: "dist/cirth.scoped.css",
		name: "scoped",
		scope: ".cirth",
	},
];

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(projectRoot, file);

	if (!fs.existsSync(stylesheet)) {
		throw new Error(
			`print.spec: ${file} not found: run \`npm run build\` first.`,
		);
	}

	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("dist/cirth.css");
const externalHref = "https://example.com/deep/link";

const markup = `
	<nav><ul><li><a id="nav-link" href="${externalHref}">Nav</a></li></ul></nav>
	<main>
		<h1 id="heading">Heading</h1>
		<article id="card">
			<p id="text">Body copy.</p>
			<p><mark id="mark">Highlighted evidence.</mark></p>
			<p><a id="link" href="${externalHref}">External link</a></p>
			<figure><figcaption id="caption">Caption</figcaption></figure>
			<table><thead id="head"><tr><th id="cell">Header</th></tr></thead>
				<tbody><tr><td>Cell</td></tr></tbody></table>
			<pre id="code"><code>a very long line</code></pre>
			<button id="button">Button</button>
			<input id="box" type="checkbox" checked>
			<input id="field" type="text" value="Typed value">
		</article>
	</main>
`;

/**
 * @param {import("@playwright/test").Page} page
 * @param {{ media?: "print" | "screen", scheme?: "light" | "dark" }} options
 */
const render = async (page, { media = "print", scheme = "light" } = {}) => {
	await page.emulateMedia({ colorScheme: scheme, media });
	await setContent(page, `<style>${css}</style>${markup}`);
};

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} id
 * @param {string} property
 * @param {string} [pseudo]
 */
const styleOf = (page, id, property, pseudo) =>
	page.evaluate(
		([elementId, name, pseudoElement]) => {
			const element = document.getElementById(elementId);
			if (!element) {
				throw new Error(`missing #${elementId}`);
			}
			return getComputedStyle(element, pseudoElement || null).getPropertyValue(
				name,
			);
		},
		/** @type {[string, string, string]} */ ([id, property, pseudo ?? ""]),
	);

// --- The CSS contract, asserted on the built stylesheets ---------------

for (const build of builds) {
	test(`the print pass ships in the ${build.name} build`, () => {
		const source = read(build.file);

		expect(source).toContain("@media print");

		for (const token of [
			"--cirth-print-color",
			"--cirth-print-muted-color",
			"--cirth-print-border-color",
		]) {
			expect(source, `${token} is declared`).toContain(`${token}:`);
		}

		// The scheme overrides have to land on the element that inherits to
		// the document, not on :root: that is what lets them outrank the
		// color schemes and any preset loaded afterwards.
		// The pass's own block, not the .no-print utility's earlier one.
		const printBlock = source.slice(
			source.lastIndexOf("@media print", source.indexOf("--cirth-print-color:")),
		);
		const root = build.scope || "body";

		expect(printBlock).toContain(`${root} {`);
	});
}

// A preset loaded after the build cannot undo the print ink: the pass
// declares it on the body, which beats a token inherited from :root.
test("a preset loaded after the build still prints black ink", async ({ page }) => {
	for (const scheme of /** @type {const} */ (["light", "dark"])) {
		await page.emulateMedia({ colorScheme: scheme, media: "print" });
		await setContent(
			page,
			`<style>${css}</style><style>${read("dist/presets/material.css")}</style>${markup}`,
		);
		const ink = parseColor(await styleOf(page, "text", "color"));
		expect([ink.r, ink.g, ink.b], scheme).toEqual([0, 0, 0]);
	}
});

// --- What actually gets painted ---------------------------------------

for (const scheme of /** @type {const} */ (["light", "dark"])) {
	test(`${scheme} scheme: text and links print as black ink`, async ({
		page,
	}) => {
		await render(page, { scheme });

		for (const id of ["heading", "text", "link", "button", "field"]) {
			const color = parseColor(await styleOf(page, id, "color"));

			expect(
				contrastRatio(await styleOf(page, id, "color"), "rgb(255, 255, 255)"),
				`#${id} against paper`,
			).toBeGreaterThan(15);
			expect(color.alpha, `#${id} is opaque`).toBe(1);
		}

		// Muted stays muted, and stays readable: AA for body text on white.
		// A column head is metadata about the cells, the caption's own role
		// since specs/typographic-roles.md, so it prints in the same ink.
		for (const id of ["caption", "cell"]) {
			expect(
				contrastRatio(await styleOf(page, id, "color"), "rgb(255, 255, 255)"),
				`#${id} against paper`,
			).toBeGreaterThanOrEqual(4.5);
		}
	});

	test(`${scheme} scheme: surfaces flatten`, async ({ page }) => {
		await render(page, { scheme });

		for (const id of ["card", "code", "button", "field"]) {
			expect(
				parseColor(await styleOf(page, id, "background-color")).alpha,
				`#${id} background`,
			).toBe(0);
		}

		expect(await styleOf(page, "card", "box-shadow")).toBe("none");
		expect(await styleOf(page, "button", "box-shadow")).toBe("none");
	});
}

test("links keep their underline and gain their URL", async ({ page }) => {
	await render(page);

	expect(await styleOf(page, "link", "text-decoration-line")).toContain(
		"underline",
	);
	// Firefox reports the specified value here (`" (" attr(href) ")"`) where
	// Chromium and WebKit report the substituted one, so accept either: the
	// assertion is that the URL is being emitted at all.
	expect(await styleOf(page, "link", "content", "::after")).toMatch(
		new RegExp(`attr\\(href\\)|${externalHref}`),
	);

	// Navigation is a list of labels, not a bibliography.
	expect(await styleOf(page, "nav-link", "content", "::after")).toBe("none");
});

test("state-bearing color opts back in", async ({ page }) => {
	await render(page);

	expect(await styleOf(page, "box", "print-color-adjust")).toBe("exact");
	expect(await styleOf(page, "mark", "print-color-adjust")).toBe("exact");
	expect(parseColor(await styleOf(page, "mark", "background-color")).alpha).toBe(
		1,
	);
	expect(
		contrastRatio(
			await styleOf(page, "mark", "background-color"),
			"rgb(255, 255, 255)",
		),
	).toBeLessThan(1.5);
});

test("nothing is clipped or torn by the fold", async ({ page }) => {
	await render(page);

	expect(await styleOf(page, "head", "display")).toBe("table-header-group");
	expect(await styleOf(page, "code", "white-space")).toBe("pre-wrap");
	expect(await styleOf(page, "code", "overflow-x")).toBe("visible");
	expect(await styleOf(page, "heading", "break-after")).toBe("avoid");
});

test("none of it applies on screen", async ({ page }) => {
	await render(page, { media: "screen" });

	// The accent is still the accent, the card is still a surface.
	expect(
		contrastRatio(await styleOf(page, "link", "color"), "rgb(255, 255, 255)"),
	).toBeLessThan(15);
	expect(parseColor(await styleOf(page, "card", "background-color")).alpha).toBe(
		1,
	);
	expect(await styleOf(page, "link", "content", "::after")).toBe("none");
});

// --- .no-print and .print-only (specs/print-visibility.md) ----------------

// Each class hides an element on one medium only, nested or not, in the
// class builds, with or without the print stylesheet; [hidden] still wins,
// and so does a display rule of the page's own.
// On screen a .print-only element is out of the accessibility tree, and a
// .no-print one is in it.
const visibilityMarkup = `
	<header id="chrome" class="no-print"><nav><ul><li><a href="#x">Home</a></li></ul></nav></header>
	<main>
		<p id="print-heading" class="print-only">Printed from example.com</p>
		<section id="content"><p>Body</p><aside id="nested-chrome" class="no-print">Tools</aside></section>
		<div class="no-print"><p id="inside-no-print" class="print-only">Never shown</p></div>
		<p id="hidden-print-only" class="print-only" hidden>Hidden</p>
		<nav id="flex-chrome" class="no-print" style="display: flex">Inline display wins</nav>
	</main>`;

/** @param {import("@playwright/test").Page} page */
const visible = (page) =>
	page.evaluate(() =>
		Object.fromEntries(
			[
				"chrome",
				"print-heading",
				"content",
				"nested-chrome",
				"inside-no-print",
				"hidden-print-only",
			].map((id) => {
				const element = /** @type {HTMLElement} */ (document.getElementById(id));
				return [id, element.checkVisibility()];
			}),
		),
	);

for (const build of builds.filter((entry) => entry.name !== "classless")) {
	test(`${build.name} build: .no-print and .print-only each hide on one medium`, async ({
		page,
	}) => {
		const stylesheet = read(build.file);
		const body = build.scope
			? `<div class="${build.scope.slice(1)}">${visibilityMarkup}</div>`
			: visibilityMarkup;
		await setContent(page, `<style>${stylesheet}</style>${body}`);

		await page.emulateMedia({ media: "screen" });
		expect(await visible(page)).toEqual({
			chrome: true,
			"print-heading": false,
			content: true,
			"nested-chrome": true,
			"inside-no-print": false,
			"hidden-print-only": false,
		});

		await page.emulateMedia({ media: "print" });
		expect(await visible(page)).toEqual({
			chrome: false,
			"print-heading": true,
			content: true,
			"nested-chrome": false,
			"inside-no-print": false,
			"hidden-print-only": false,
		});
		// The classes sit in Cirth's layer: a display of the page's own,
		// here inline, beats them, as it beats every Cirth rule.
		expect(
			await page.locator("#flex-chrome").evaluate((element) => element.checkVisibility()),
		).toBe(true);
	});
}

test("on screen, .print-only is out of the accessibility tree and .no-print is in it", async ({
	page,
}) => {
	await setContent(page, `<style>${css}</style>${visibilityMarkup}`);
	await page.emulateMedia({ media: "screen" });
	const tree = await page.locator("body").ariaSnapshot();
	expect(tree).toContain("Home");
	expect(tree).toContain("Tools");
	expect(tree).not.toContain("Printed from example.com");
});

test("the print visibility classes are class-build utilities only", () => {
	for (const file of ["dist/cirth.classless.css", "dist/cirth.classless.scoped.css"]) {
		expect(read(file), file).not.toMatch(/\.no-print|\.print-only/);
	}
	expect(read("dist/cirth.scoped.css")).toContain(".cirth .print-only");
});

// G-07: Shadow DOM dark :host, open popovers, bare modal dialogs and button states flatten in print
test("G-07: print flattens Shadow DOM dark :host, open popovers, bare modal dialogs, aria-disabled and aria-pressed", async ({
	page,
}) => {
	await page.emulateMedia({ colorScheme: "dark", media: "print" });
	await setContent(
		page,
		`<html lang="en" data-theme="dark"><head><style>${css}</style></head><body>
			<div id="host" data-theme="dark"></div>
			<div id="pop" popover class="warning"><p>Notice <a id="pop-link" href="#">More</a></p></div>
			<dialog id="bare"><p>Bare modal</p></dialog>
			<button id="ad" type="button" aria-disabled="true">Locked</button>
			<button id="pr" type="button" class="ghost" aria-pressed="true">Pinned</button>
			<input id="busy-sub" type="submit" value="Save" aria-busy="true">
			<table class="striped"><tbody><tr><td id="st-cell">Row 1</td></tr></tbody></table>
		</body></html>`,
	);
	const m = await page.evaluate(([sheet]) => {
		const host = /** @type {HTMLElement} */ (document.getElementById("host"));
		const shadow = host.attachShadow({ mode: "open" });
		shadow.innerHTML = `<style>${sheet}</style><article id="sc"><p id="sp">Shadow</p></article>`;
		const pop = /** @type {HTMLElement} */ (document.getElementById("pop"));
		pop.showPopover();
		const popBg = getComputedStyle(pop).backgroundColor;
		const popOverflow = getComputedStyle(pop).overflow;
		const popLink = getComputedStyle(/** @type {Element} */ (document.getElementById("pop-link"))).color;
		pop.hidePopover();
		const bare = /** @type {HTMLDialogElement} */ (document.getElementById("bare"));
		bare.showModal();
		// Measure computed --cirth-surface on striped row cell via a probe child background
		const probe = document.createElement("span");
		probe.style.backgroundColor = "var(--cirth-surface)";
		/** @type {Element} */ (document.getElementById("st-cell")).appendChild(probe);
		const stripedSurface = getComputedStyle(probe).backgroundColor;
		const busySub = getComputedStyle(/** @type {Element} */ (document.getElementById("busy-sub")));
		return {
			shadowInk: getComputedStyle(/** @type {Element} */ (shadow.getElementById("sp"))).color,
			shadowCardBg: getComputedStyle(/** @type {Element} */ (shadow.getElementById("sc"))).backgroundColor,
			popBg,
			popOverflow,
			popLink,
			bareOverflow: getComputedStyle(bare).overflow,
			bareBg: getComputedStyle(bare).backgroundColor,
			adBg: getComputedStyle(/** @type {Element} */ (document.getElementById("ad"))).backgroundColor,
			adBorderStyle: getComputedStyle(/** @type {Element} */ (document.getElementById("ad"))).borderTopStyle,
			prBg: getComputedStyle(/** @type {Element} */ (document.getElementById("pr"))).backgroundColor,
			prBorderWidth: Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById("pr"))).borderTopWidth),
			stripedSurface,
			busySubBgImage: busySub.backgroundImage,
			busySubAnim: busySub.animationName,
		};
	}, [css]);
	expect(contrastRatio(m.shadowInk, "rgb(255, 255, 255)"), "Shadow DOM dark ink prints black").toBeGreaterThan(15);
	expect(parseColor(m.shadowCardBg).alpha, "Shadow DOM dark card flattens").toBe(0);
	expect(parseColor(m.popBg).alpha, "open popover flattens").toBe(0);
	expect(m.popOverflow).toBe("visible");
	expect(contrastRatio(m.popLink, "rgb(255, 255, 255)"), "popover link prints black").toBeGreaterThan(15);
	expect(m.bareOverflow).toBe("visible");
	expect(parseColor(m.bareBg).alpha, "bare modal dialog flattens").toBe(0);
	expect(parseColor(m.adBg).alpha, "aria-disabled button flattens").toBe(0);
	expect(m.adBorderStyle).toBe("dashed");
	expect(parseColor(m.prBg).alpha, "aria-pressed button flattens").toBe(0);
	expect(m.prBorderWidth).toBeGreaterThanOrEqual(2);
	expect(contrastRatio("rgb(0, 0, 0)", m.stripedSurface), "printed table.striped --cirth-surface resolves to white, not black").toBeGreaterThan(15);
	expect(m.busySubBgImage, "printed busy submit input drops conic-gradient spinner").toBe("none");
	expect(m.busySubAnim, "printed busy submit input drops animation").toBe("none");
});
