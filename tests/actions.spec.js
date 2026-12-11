const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { controlHeight } = require("./helpers/density");

// .actions (specs/natural-width-actions.md): a line of buttons and links at
// their own widths that wraps with the same gap between lines as between
// items. Every check measures boxes in a page built from the shipped
// stylesheet, never the declarations.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`actions.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const builds = {
	default: { css: read("cirth.css"), wrap: (/** @type {string} */ html) => html },
	scoped: { css: read("cirth.scoped.css"), wrap: (/** @type {string} */ html) => `<div class="cirth">${html}</div>` },
};

const italian = [
	'<button type="button">Salva le modifiche al progetto</button>',
	'<button type="button" class="secondary">Annulla e torna all\'elenco</button>',
	'<button type="button" class="ghost">Scopri di più sulle autorizzazioni</button>',
].join(" ");

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} markup
 * @param {{ build?: keyof typeof builds, width?: number, dir?: string }} [options]
 */
const render = async (page, markup, { build = "default", width = 960, dir = "ltr" } = {}) => {
	const { css, wrap } = builds[build];
	await setContent(page, `<html dir="${dir}" lang="it"><head><style>${css}</style></head><body><main class="container" style="inline-size: ${width}px">${wrap(markup)}</main></body></html>`);
};

/** @param {import("@playwright/test").Page} page @param {string} selector */
const items = (page, selector) =>
	page.locator(selector).evaluateAll((elements) =>
		elements.map((element) => {
			const box = element.getBoundingClientRect();
			return { left: box.left, right: box.right, top: box.top, bottom: box.bottom, width: box.width, height: box.height };
		}),
	);

for (const build of /** @type {const} */ (["default", "scoped"])) {
	test(`actions (${build}): one, two and three actions keep their widths and share a line`, async ({ page }) => {
		for (const count of [1, 2, 3]) {
			const buttons = ['<button type="button">Publish</button>', '<button type="button" class="secondary">Save draft</button>', '<button type="button" class="ghost">Preview</button>'].slice(0, count).join(" ");
			await render(page, `<p class="actions" id="line">${buttons}</p><p id="bare">${buttons}</p>`, { build });
			const line = await items(page, "#line > button");
			const bare = await items(page, "#bare > button");
			for (const [index, box] of line.entries()) {
				// Natural width: the same as the button written in a paragraph.
				expect(Math.abs(box.width - bare[index].width), `${count}: button ${index}`).toBeLessThanOrEqual(1);
				expect(Math.abs(box.top - line[0].top)).toBeLessThanOrEqual(1);
				expect(box.height).toBeGreaterThanOrEqual(controlHeight);
			}
			for (let index = 1; index < line.length; index++) {
				expect(Math.abs(line[index].left - line[index - 1].right - 8), `${count}: gap ${index}`).toBeLessThanOrEqual(0.5);
			}
		}
	});

	test(`actions (${build}): long Italian labels wrap 8px apart at 320px`, async ({ page }) => {
		await render(page, `<p class="actions" id="line">${italian}</p>`, { build, width: 288 });
		const line = await items(page, "#line > button");
		const container = await items(page, "#line");
		expect(new Set(line.map((box) => Math.round(box.top))).size).toBe(3);
		for (let index = 1; index < line.length; index++) {
			expect(Math.abs(line[index].top - line[index - 1].bottom - 8)).toBeLessThanOrEqual(0.5);
		}
		for (const box of line) expect(box.right).toBeLessThanOrEqual(container[0].right + 0.5);
	});
}

test("actions: right to left starts at the inline start, in document order", async ({ page }) => {
	await render(page, `<p class="actions" id="line"><button type="button" id="first">Publish</button> <button type="button" class="secondary" id="second">Save draft</button></p>`, { dir: "rtl" });
	const [first, second] = await items(page, "#line > button");
	const container = (await items(page, "#line"))[0];
	expect(Math.abs(first.right - container.right)).toBeLessThanOrEqual(0.5);
	expect(Math.abs(first.left - second.right - 8)).toBeLessThanOrEqual(0.5);
});

test("actions: a link in the line is a target as tall as a control, centred with the buttons", async ({ page }) => {
	await render(page, `<p class="actions" id="line"><a href="#" role="button">Start free trial</a> <a href="#" id="link">Read the terms</a></p>`);
	const [button, link] = await items(page, "#line > *");
	expect(link.height).toBeGreaterThanOrEqual(controlHeight);
	expect(Math.abs((link.top + link.bottom) / 2 - (button.top + button.bottom) / 2)).toBeLessThanOrEqual(1);
	// It keeps its underline: a link, not a button.
	expect(await page.locator("#link").evaluate((element) => getComputedStyle(element).textDecorationLine)).toContain("underline");
});

test("actions: a table's action column stays a table cell", async ({ page }) => {
	await render(page, `<table><tbody><tr><th scope="row">Northwind</th><td class="actions" id="cell"><button type="button">Edit</button> <button type="button">Delete</button></td></tr></tbody></table>`);
	expect(await page.locator("#cell").evaluate((element) => getComputedStyle(element).display)).toBe("table-cell");
});

test("actions: a div of actions after a paragraph takes the element step", async ({ page }) => {
	await render(page, `<p id="before">Changes are saved to the draft.</p><div class="actions" id="line"><button type="button">Publish</button></div>`);
	const [before] = await items(page, "#before");
	const [line] = await items(page, "#line");
	expect(Math.abs(line.top - before.bottom - 16)).toBeLessThanOrEqual(0.5);
});

test("actions: a card's footer of actions keeps the band, on the bottom edge in a grid", async ({ page }) => {
	await render(
		page,
		`<div class="grid">
			<article id="tall"><h3>Quarterly review</h3><p>${"Every team confirmed its owner. ".repeat(8)}</p><footer class="actions"><button type="button">Approve</button><button type="button" class="secondary">Comment</button></footer></article>
			<article id="short"><h3>Release ready</h3><p>Every check passed.</p><footer class="actions" id="footer"><button type="button">Promote</button><button type="button" class="secondary">View changes</button></footer></article>
		</div>`,
	);
	const geometry = await page.locator("#short").evaluate((card) => {
		const footer = /** @type {HTMLElement} */ (card.querySelector("footer"));
		const box = card.getBoundingClientRect();
		const band = footer.getBoundingClientRect();
		const style = getComputedStyle(footer);
		return { bottomGap: box.bottom - band.bottom, inline: [band.left - box.left, box.right - band.right], display: style.display, border: style.borderTopWidth };
	});
	// The band bleeds to the card's edges (1px card border) and closes it.
	expect(geometry.bottomGap).toBeLessThanOrEqual(1.5);
	expect(Math.max(...geometry.inline)).toBeLessThanOrEqual(1.5);
	expect(geometry.display).toBe("flex");
	expect(geometry.border).toBe("1px");
	const [promote, view] = await items(page, "#footer > button");
	expect(Math.abs(view.left - promote.right - 8)).toBeLessThanOrEqual(0.5);
});

test("actions: Enter submits through the form's own submit; a submit outside the form still submits it", async ({ page }) => {
	await render(
		page,
		`<form id="inside" action="javascript:void 0"><label>Name<input name="name" value="Northwind"></label><p class="actions"><button type="button" class="secondary" id="cancel">Cancel</button> <button type="submit" id="create">Create</button></p></form>
		<form id="outside" action="javascript:void 0"><label>Email<input name="email" type="email" required id="email"></label></form>
		<p class="actions"><button type="submit" form="outside" id="subscribe">Subscribe</button> <a href="#">Not now</a></p>`,
	);
	await page.evaluate(() => {
		/** @type {any} */ (window).submitted = [];
		for (const form of document.forms) form.addEventListener("submit", (event) => { event.preventDefault(); /** @type {any} */ (window).submitted.push(`${form.id}:${/** @type {SubmitEvent} */ (event).submitter?.id}`); });
	});
	await page.locator("#inside input").press("Enter");
	// The associated submit validates its form first: empty, then filled.
	await page.locator("#subscribe").click();
	await page.locator("#email").fill("ada@example.com");
	await page.locator("#subscribe").click();
	expect(await page.evaluate(() => /** @type {any} */ (window).submitted)).toEqual(["inside:create", "outside:subscribe"]);
});

test("actions are a class, so the classless builds have none", async ({ page }) => {
	await setContent(page, `<style>${read("cirth.classless.css")}</style><p class="actions" id="line"><button type="button">A</button></p>`);
	expect(await page.locator("#line").evaluate((element) => getComputedStyle(element).display)).toBe("block");
	expect(read("cirth.classless.css")).not.toContain(".actions");
});
