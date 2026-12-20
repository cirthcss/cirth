const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const postcss = require("postcss");
const { roleColour, rowsMatching } = require("./helpers/pixels");
const { setContent } = require("./helpers/render");

// Sticky column headings are an application recipe, not Cirth
// (specs/native-defaults-and-api-reduction.md, decision 9): the snippet on
// the Data table pattern page carries its own CSS and script. This checks
// that recipe, as published, over Cirth alone: the head sticks in its
// region, no focused element or its ring is ever under the head, nothing
// changes at rest or in print, and the core builds have no sticky rule.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`table-sticky-recipe.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");
const recipe = fs.readFileSync(path.join(__dirname, "..", "docs", "src", "content", "demos", "pattern-sticky-table.html"), "utf8");

const heads = {
	one: `<thead><tr><th scope="col">Name</th><th scope="col">Value</th><th scope="col">Action</th></tr></thead>`,
	wrapped: `<thead><tr><th scope="col">Name of the record in the registry</th><th scope="col">Value entered by the operator today</th><th scope="col">Action taken in the last review cycle</th></tr></thead>`,
	multirow: `<thead><tr><th scope="colgroup" colspan="2">Record</th><th scope="col" rowspan="2">Action</th></tr><tr><th scope="col">Name</th><th scope="col">Value</th></tr></thead>`,
};
const rows = Array.from({ length: 24 }, (_, i) => `<tr><th scope="row"><a href="#r${i}" id="a${i}">record-${i}</a></th><td><input aria-label="Value ${i}" id="i${i}" value="${i}"></td><td><button type="button" id="b${i}">Edit</button></td></tr>`).join("");

/** The published recipe, its table's head and body replaced by a fixture's. */
const withTable = (/** @type {string} */ head) => recipe.replace(/<thead>[\s\S]*<\/tbody>/, `${head}<tbody>${rows}</tbody>`);

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} markup
 * @param {{ style?: string }} [options]
 */
const render = async (page, markup, { style = css } = {}) => {
	await setContent(page, `<html lang="en"><head><title>Sticky recipe</title><style>${style}</style></head><body><main class="container">${markup}</main></body></html>`);
	// The script's first measure arrives with the first resize observation.
	await page.waitForFunction(() => getComputedStyle(/** @type {HTMLElement} */ (document.querySelector(".app-sticky-table"))).getPropertyValue("--app-sticky-head") !== "");
};

test("sticky recipe: the head sticks in its region on the surface it sits on, its rule under it", async ({ page }) => {
	await render(page, recipe);
	const region = page.locator(".app-sticky-table");
	await region.evaluate((element) => {
		element.scrollTop = 200;
	});
	const m = await page.evaluate(() => {
		const scroller = /** @type {HTMLElement} */ (document.querySelector(".app-sticky-table"));
		const head = /** @type {HTMLElement} */ (scroller.querySelector("thead")).getBoundingClientRect();
		const probe = document.createElement("i");
		probe.style.backgroundColor = "var(--cirth-surface)";
		document.body.append(probe);
		return { offset: head.top - scroller.getBoundingClientRect().top, bottom: head.bottom, fill: getComputedStyle(/** @type {HTMLElement} */ (scroller.querySelector("thead th"))).backgroundColor, surface: getComputedStyle(probe).backgroundColor };
	});
	expect(m.offset).toBeCloseTo(0, 0);
	expect(m.fill).toBe(m.surface);
	const box = /** @type {{ x: number, y: number, width: number, height: number }} */ (await page.locator(".app-sticky-table thead th").first().boundingBox());
	const shot = await page.screenshot({ clip: { x: box.x + 8, y: m.bottom - 2, width: 16, height: 3 } });
	// The rule under the head is the container edge (specs/depth-and-light.md).
	const lines = await rowsMatching(page, shot, await roleColour(page, "--cirth-container-border-color"), 12);
	expect(lines.some((count) => count === 16), JSON.stringify(lines)).toBe(true);
});

test("sticky recipe: at rest the table is laid out as the native table", async ({ page }) => {
	await render(page, `${recipe}${recipe.replace(/<style>[\s\S]*<\/style>/, "").replace(/<script>[\s\S]*<\/script>/, "").replace('class="overflow-auto app-sticky-table"', 'class="overflow-auto" id="native"').replace('id="sticky-caption"', 'id="native-caption"').replace('aria-labelledby="sticky-caption"', 'aria-labelledby="native-caption"')}`);
	const m = await page.evaluate(() => {
		const cells = (/** @type {Element} */ table) => [.../** @type {HTMLTableElement} */ (table).rows].slice(0, 4).flatMap((row) => [...row.cells].map((cell) => {
			const style = getComputedStyle(cell);
			return [Math.round(cell.getBoundingClientRect().width), style.paddingTop, style.paddingLeft, style.textAlign, style.borderBottomWidth];
		}));
		return { sticky: cells(/** @type {Element} */ (document.querySelector(".app-sticky-table table"))), native: cells(/** @type {Element} */ (document.querySelector("#native table"))) };
	});
	expect(m.sticky).toEqual(m.native);
});

for (const preset of ["", "material"]) {
	for (const [name, head] of Object.entries(heads)) {
		test(`sticky recipe (${preset || "default"}, ${name} head): walking back through links, fields and buttons, no focused element or ring is under the head`, async ({ browser, browserName }) => {
			const context = await browser.newContext({ viewport: { width: name === "wrapped" ? 420 : 900, height: 700 } });
			const page = await context.newPage();
			await render(page, withTable(head), { style: preset ? `${css}${read(`presets/${preset}.css`)}` : css });
			await page.locator(".app-sticky-table").evaluate((region) => {
				region.scrollTop = region.scrollHeight;
			});
			await page.locator("#b23").focus();
			/** @type {{ id: string, gap: number, top: number }[]} */
			const covered = [];
			let visited = 0;
			for (let step = 0; step < 72; step++) {
				// WebKit leaves links and buttons out of Tab unless Option is held.
				await page.keyboard.press(browserName === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab");
				// WebKit scrolls a focused element into view asynchronously.
				await page.waitForTimeout(browserName === "webkit" ? 300 : 60);
				const m = await page.evaluate(() => {
					const element = /** @type {HTMLElement} */ (document.activeElement);
					if (!element.closest("tbody")) return null;
					const region = /** @type {HTMLElement} */ (document.querySelector(".app-sticky-table"));
					const style = getComputedStyle(element);
					const ring = parseFloat(style.outlineWidth) + Math.max(0, parseFloat(style.outlineOffset));
					const head = /** @type {HTMLElement} */ (region.querySelector("thead")).getBoundingClientRect();
					return { id: element.id, gap: element.getBoundingClientRect().top - ring - head.bottom, top: region.scrollTop };
				});
				if (!m) continue;
				visited += 1;
				if (m.gap < -0.5) covered.push(m);
			}
			expect(visited).toBeGreaterThanOrEqual(60);
			// A control in a cell is compact and its cell's inset is 1.5px, so
			// in the first row its ring's top meets the head's rule: 2.5px of
			// it, 3.5px with Material's wider ring (density and metrics,
			// question 6). Recorded as the recipe's one limit; nothing else may
			// be covered.
			const allowed = covered.filter((m) => /^(i|b)0$/.test(m.id) && m.gap >= (preset === "material" ? -4 : -3));
			expect(covered.filter((m) => !allowed.includes(m)), JSON.stringify(covered)).toEqual([]);
			await context.close();
		});
	}
}

test("sticky recipe: print shows the native table, the head static and the region as tall as the table", async ({ page }) => {
	await render(page, `<p id="before">Before.</p>${withTable(heads.one)}<p id="after">After.</p>`);
	await page.emulateMedia({ media: "print" });
	const m = await page.evaluate(() => {
		const region = /** @type {HTMLElement} */ (document.querySelector(".app-sticky-table"));
		const table = /** @type {HTMLElement} */ (region.querySelector("table"));
		return { position: getComputedStyle(/** @type {HTMLElement} */ (table.querySelector("thead"))).position, display: getComputedStyle(/** @type {HTMLElement} */ (table.querySelector("thead"))).display, max: getComputedStyle(region).maxBlockSize, overflow: getComputedStyle(region).overflowY, tall: region.getBoundingClientRect().height >= table.getBoundingClientRect().height - 0.5, collapse: getComputedStyle(table).borderCollapse };
	});
	expect(m).toEqual({ position: "static", display: "table-header-group", max: "none", overflow: "visible", tall: true, collapse: "collapse" });
});

test("sticky recipe: forced colours keep the head opaque", async ({ page }) => {
	await page.emulateMedia({ forcedColors: "active" });
	await render(page, recipe);
	const fill = await page.evaluate(() => getComputedStyle(/** @type {HTMLElement} */ (document.querySelector(".app-sticky-table thead th"))).backgroundColor);
	expect(fill).not.toBe("rgba(0, 0, 0, 0)");
});

test("sticky recipe: the core builds have no sticky rule, token or print compensation", () => {
	for (const file of ["cirth.css", "cirth.scoped.css", "cirth.classless.css", "cirth.classless.scoped.css"]) {
		const sheet = read(file);
		postcss.parse(sheet).walkDecls("position", (declaration) => {
			const rule = /** @type {import("postcss").Rule} */ (declaration.parent);
			if (declaration.value === "sticky") expect(rule.selector, file).not.toMatch(/\b(table|thead|th|tr)\b/);
		});
		expect(sheet, file).not.toContain("sticky-header");
		expect(sheet, file).not.toContain("--cirth-table-sticky-inset");
		expect(sheet, file).not.toContain("app-sticky");
	}
});
