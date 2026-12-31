const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// .card (specs/neutral-card-container.md): the card an article draws, on
// the element the content calls for, at the weight of article, wherever
// the library treats an article as a card. Classless builds keep article.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`card-class.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const builds = { default: { css: read("cirth.css"), scoped: false }, scoped: { css: read("cirth.scoped.css"), scoped: true } };

/** @param {string} tag @param {string} id @param {string} [attributes] */
const card = (tag, id, attributes = "") =>
	`<${tag} ${attributes} id="${id}"><header><h3>Workspace settings</h3></header><p>Who receives updates.</p><footer><button type="button">Save</button></footer></${tag}>`;

/** @param {import("@playwright/test").Page} page @param {{ css: string, scoped: boolean }} build @param {string} body @param {string} [dir] */
const render = (page, build, body, dir = "ltr") =>
	setContent(page, `<html lang="en" dir="${dir}"><head><title>Cards</title><style>${build.css}</style></head><body>${build.scoped ? '<div class="cirth">' : ""}<main class="container">${body}</main>${build.scoped ? "</div>" : ""}</body></html>`);

const properties = ["paddingTop", "paddingLeft", "borderTopWidth", "borderTopColor", "borderTopLeftRadius", "backgroundColor", "boxShadow"];
/** @param {string} id */
const styles = (id) => {
	const element = /** @type {HTMLElement} */ (document.getElementById(id));
	const pick = (/** @type {Element} */ node, /** @type {string[]} */ names) => Object.fromEntries(names.map((name) => [name, getComputedStyle(node).getPropertyValue(name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`))]));
	return {
		card: pick(element, ["padding-top", "padding-left", "border-top-width", "border-top-color", "border-top-left-radius", "background-color", "box-shadow"]),
		header: pick(/** @type {Element} */ (element.querySelector(":scope > header")), ["margin-top", "margin-left", "padding-top", "background-color", "border-top-left-radius"]),
		footer: pick(/** @type {Element} */ (element.querySelector(":scope > footer")), ["margin-bottom", "border-top-width", "background-color"]),
	};
};

for (const [name, build] of Object.entries(builds)) {
	test(`card (${name}): section, div and form with .card draw what article draws`, async ({ page }) => {
		expect(properties.length).toBeGreaterThan(0);
		await render(page, build, [card("article", "article"), card("section", "section", 'class="card"'), card("div", "div", 'class="card"'), card("form", "form", 'class="card"')].join(""));
		const article = await page.evaluate(styles, "article");
		expect(article.card["padding-top"]).toBe("16px");
		for (const id of ["section", "div", "form"]) {
			expect(await page.evaluate(styles, id), id).toEqual(article);
		}
	});

	test(`card (${name}): a dialog's panel is a section.card as it is an article`, async ({ page }) => {
		for (const dir of ["ltr", "rtl"]) {
			await render(page, build, `
				<dialog id="a" aria-labelledby="a-title"><article><header><button type="button" class="close" aria-label="Close"></button><h2 id="a-title">Delete?</h2></header><p>Gone for good.</p><footer><button type="button">Delete</button></footer></article></dialog>
				<dialog id="s" aria-labelledby="s-title"><section class="card"><header><button type="button" class="close" aria-label="Close"></button><h2 id="s-title">Delete?</h2></header><p>Gone for good.</p><footer><button type="button">Delete</button></footer></section></dialog>`, dir);
			const panels = [];
			for (const id of ["a", "s"]) {
				await page.evaluate((dialog) => /** @type {HTMLDialogElement} */ (document.getElementById(dialog)).showModal(), id);
				panels.push(
					await page.evaluate((dialog) => {
						const panel = /** @type {HTMLElement} */ (document.querySelector(`#${dialog} > *`));
						const header = /** @type {HTMLElement} */ (panel.querySelector("header"));
						const title = /** @type {HTMLElement} */ (header.querySelector("h2"));
						const closeEl = /** @type {HTMLElement} */ (panel.querySelector(".close"));
						const style = getComputedStyle(panel);
						const headerStyle = getComputedStyle(header);
						const close = getComputedStyle(closeEl);
						return {
							width: panel.getBoundingClientRect().width,
							maxHeight: style.maxHeight,
							background: style.backgroundColor,
							shadow: style.boxShadow,
							overflow: style.overflowY,
							headerDisplay: headerStyle.display,
							float: close.float,
							closeAtEnd:
								document.documentElement.dir === "rtl"
									? closeEl.getBoundingClientRect().right <= title.getBoundingClientRect().left + 1
									: closeEl.getBoundingClientRect().left >= title.getBoundingClientRect().right - 1,
						};
					}, id),
				);
				await page.evaluate((dialog) => /** @type {HTMLDialogElement} */ (document.getElementById(dialog)).close(), id);
			}
			expect(panels[1], dir).toEqual(panels[0]);
			expect(panels[1].headerDisplay, dir).toBe("flex");
			expect(panels[1].float, dir).toBe("none");
			expect(panels[1].closeAtEnd, dir).toBe(true);
		}
		await page.emulateMedia({ media: "print" });
		await page.evaluate(() => /** @type {HTMLDialogElement} */ (document.getElementById("s")).show());
		expect(await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.querySelector("#s > section"))).maxHeight)).toBe("none");
	});
}

test("card: a grid of articles and section cards keeps equal heights and footers on the bottom edge", async ({ page }) => {
	await render(page, builds.default, `<div class="grid">
		<article><h3>One</h3><p>Short.</p><footer><button type="button">Open</button></footer></article>
		<section class="card"><h3>Two</h3><p>A much longer body that wraps onto several lines in a column of this width, so the card is taller than the others.</p><footer><button type="button">Open</button></footer></section>
		<div class="card"><h3>Three</h3><p>Short.</p><footer><button type="button">Open</button></footer></div>
	</div>`);
	const cards = await page.evaluate(() =>
		[...document.querySelectorAll(".grid > *")].map((element) => ({
			height: Math.round(element.getBoundingClientRect().height),
			gap: Math.round(element.getBoundingClientRect().bottom - /** @type {Element} */ (element.querySelector("footer")).getBoundingClientRect().bottom),
		})),
	);
	expect(new Set(cards.map((cardBox) => cardBox.height)).size).toBe(1);
	expect(new Set(cards.map((cardBox) => cardBox.gap)).size).toBe(1);
});

test("card: a link around a .card keeps the card's ink, a secondary link keeps its own; two cards are a group apart", async ({ page }) => {
	await render(page, builds.default, `
		<a href="#" id="plain-link"><div class="card"><p>Card link</p></div></a>
		<a href="#" class="secondary" id="secondary-link"><section class="card"><p>Secondary</p></section></a>
		<section class="card" id="first"><p>First</p></section><section class="card" id="second"><p>Second</p></section>
		<section class="card"><header><nav aria-label="Card views"><ul><li><a href="#" id="card-nav">All</a></li></ul></nav></header><p>Nav</p></section>`);
	const result = await page.evaluate(() => {
		const probe = document.createElement("i");
		document.body.append(probe);
		/** @param {string} name */
		const role = (name) => {
			probe.style.color = `var(${name})`;
			return getComputedStyle(probe).color;
		};
		const color = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id))).color;
		const box = (/** @type {string} */ id) => /** @type {Element} */ (document.getElementById(id)).getBoundingClientRect();
		return {
			plain: color("plain-link"),
			ink: role("--cirth-ink"),
			secondary: color("secondary-link"),
			secondaryText: role("--cirth-secondary-text"),
			gap: box("second").top - box("first").bottom,
			navColor: color("card-nav"),
			muted: role("--cirth-muted-color"),
		};
	});
	expect(result.plain).toBe(result.ink);
	expect(result.secondary).toBe(result.secondaryText);
	// The group step: 24px at application density (specs/application-layout.md).
	expect(result.gap).toBeCloseTo(24, 0);
	expect(result.navColor, "a header inside a card is not the page's navbar").not.toBe(result.muted);
});

test("card is a class, so the classless builds draw only article", async ({ page }) => {
	expect(read("cirth.classless.css")).not.toMatch(/\.card\b/);
	await setContent(page, `<html lang="en"><head><title>Classless</title><style>${read("cirth.classless.css")}</style></head><body><main><div class="card" id="div"><p>Plain div</p></div><article id="article"><p>Card</p></article></main></body></html>`);
	const [div, article] = await page.evaluate(() => ["div", "article"].map((id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id))).borderTopWidth));
	expect(div).toBe("0px");
	expect(article).toBe("1px");
});
