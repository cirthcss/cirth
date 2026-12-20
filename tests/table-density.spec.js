const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// The table row is a token (specs/density-and-metrics.md, question 2):
// --cirth-table-row-height, its rule included, 32px at application
// density; a preset or one table sets its own. Text, wrapping and control
// floors do not change with it, and `table.compact` is gone.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`table-density.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");

/** @param {string} id @param {string} [style] */
const table = (id, style = "") => `<div class="overflow-auto" tabindex="0" role="region" aria-label="${id}"><table id="${id}" style="${style}">
	<thead><tr id="${id}-head"><th scope="col" class="selection"><label><input type="checkbox"><span class="sr-only">Select all</span></label></th><th scope="col" id="${id}-name" aria-sort="ascending"><button class="sort" type="button" id="${id}-sort">Name</button></th><th scope="col" id="${id}-qty">Quantity</th><th scope="col">Note</th></tr></thead>
	<tbody>
		<tr id="${id}-text"><td class="selection"><label id="${id}-label"><input type="checkbox" id="${id}-check"><span class="sr-only">Select first</span></label></td><th scope="row" id="${id}-first">First record</th><td>2</td><td id="${id}-cell">Ready</td></tr>
		<tr id="${id}-control"><td class="selection"><label><input type="checkbox"><span class="sr-only">Select second</span></label></td><th scope="row" id="${id}-second">Second record</th><td id="${id}-control-cell"><input type="number" value="2" id="${id}-field" aria-labelledby="${id}-qty ${id}-second"></td><td>A note long enough to wrap onto a second line when the column is narrow</td></tr>
	</tbody></table></div>`;

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} markup
 * @param {string} [style]
 */
const render = (page, markup, style = css) => setContent(page, `<html lang="en"><head><title>Density</title><style>${style}</style></head><body><main class="container">${markup}</main></body></html>`);

/** @param {import("@playwright/test").Page} page @param {string} id */
const metrics = (page, id) => page.evaluate((id) => {
	const box = (/** @type {string} */ suffix) => /** @type {Element} */ (document.getElementById(`${id}-${suffix}`)).getBoundingClientRect();
	const cell = getComputedStyle(/** @type {Element} */ (document.getElementById(`${id}-cell`)));
	return {
		row: box("text").height,
		head: box("head").height,
		label: box("label").height,
		field: box("field").height,
		font: cell.fontSize,
		padding: [cell.paddingTop, cell.paddingInlineStart],
	};
}, id);

test("a row is --cirth-table-row-height, 32px by default, its rule included; the heads a band 4px under it", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await render(page, table("base"));
	const m = await metrics(page, "base");
	expect(m.row).toBeCloseTo(32, 0);
	// The head band, its collapsed rule counted half.
	expect(m.head).toBeGreaterThanOrEqual(26.5);
	expect(m.head).toBeLessThanOrEqual(28.5);
	// The selection label fills the row; a field in a cell is compact, 4px
	// under the row (specs/density-and-metrics.md, question 6).
	expect(m.label).toBeCloseTo(31, 0);
	expect(m.field).toBeCloseTo(28, 0);
	expect(m.font).toBe("14px");
	expect(m.padding[1]).toBe("12px");
});

test("the token sets the row of every table, or of one, and leaves text and controls as they are", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await render(page, `${table("wide", "--cirth-table-row-height: 2.5rem")}${table("plain")}<p id="after">After.</p>`);
	const wide = await metrics(page, "wide");
	const plain = await metrics(page, "plain");
	expect(wide.row).toBeCloseTo(40, 0);
	expect(wide.head).toBeGreaterThanOrEqual(34.5);
	expect(wide.head).toBeLessThanOrEqual(36.5);
	expect(wide.label).toBeCloseTo(39, 0);
	expect(plain.row, "a neighbouring table keeps the default").toBeCloseTo(32, 0);
	expect(wide.font).toBe(plain.font);
	expect(wide.field, "a compact field follows its row").toBeCloseTo(36, 0);
	expect(plain.field).toBeCloseTo(28, 0);
});

test("wherever any coarse pointer exists a row is at least 45px, the selection row alike", async ({ browser }) => {
	const context = await browser.newContext({ hasTouch: true, viewport: { width: 1280, height: 900 } });
	const page = await context.newPage();
	await render(page, table("touch"));
	const coarse = await page.evaluate(() => matchMedia("(any-pointer: coarse)").matches);
	test.skip(!coarse, "this engine does not report a coarse pointer under touch emulation");
	const m = await metrics(page, "touch");
	expect(m.row).toBeCloseTo(45, 0);
	expect(m.label).toBeCloseTo(44, 0);
	await context.close();
});

test("the mark stands 24px from the record's name under any pointer", async ({ browser }) => {
	for (const touch of [false, true]) {
		const context = await browser.newContext({ hasTouch: touch, viewport: { width: 1280, height: 900 } });
		const page = await context.newPage();
		await render(page, `<article class="card">${table("gap")}</article>`);
		const gap = await page.evaluate(() => {
			// The visible mark: the 20px box less its 2px clear band.
			const box = /** @type {Element} */ (document.getElementById("gap-check")).getBoundingClientRect();
			const words = document.createRange();
			words.selectNodeContents(/** @type {Node} */ (document.getElementById("gap-first")));
			return words.getBoundingClientRect().left - (box.right - 2);
		});
		expect(gap, touch ? "touch" : "fine").toBeCloseTo(24, 0);
		await context.close();
	}
});

test("compact is gone: the class changes nothing", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await render(page, `${table("plain")}<div class="overflow-auto"><table id="old" class="compact"><tbody><tr id="old-text"><td id="old-cell">Ready</td></tr></tbody></table></div>`);
	const rows = await page.evaluate(() => [/** @type {Element} */ (document.getElementById("plain-cell")), /** @type {Element} */ (document.getElementById("old-cell"))].map((cell) => getComputedStyle(cell).paddingTop));
	expect(rows[1]).toBe(rows[0]);
	for (const file of ["cirth.css", "cirth.classless.css", "cirth.scoped.css", "cirth.classless.scoped.css"]) {
		expect(read(file), file).not.toContain(".compact");
	}
});
