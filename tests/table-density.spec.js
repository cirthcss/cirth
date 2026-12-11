const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { controlHeight } = require("./helpers/density");

// table.compact (specs/compact-tables.md): less space in its own cells,
// the same text, wrapping and control floors; a nested table keeps its own
// density (specs/native-defaults-and-api-reduction.md).

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`table-density.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");

/** @param {string} id @param {string} classes */
const table = (id, classes) => `<div class="overflow-auto" tabindex="0" role="region" aria-label="${id}"><table id="${id}" class="${classes}">
	<thead><tr><th scope="col" class="selection"><label><input type="checkbox"><span class="sr-only">Select all</span></label></th><th scope="col" id="${id}-name" aria-sort="ascending"><button class="sort" type="button" id="${id}-sort">Name</button></th><th scope="col" id="${id}-qty">Quantity</th><th scope="col">Note</th></tr></thead>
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

test("compact: text cells take 6px and 12px, controls, sort and selection targets keep their floors, text is unchanged", async ({ page }) => {
	await render(page, `${table("base", "striped")}${table("dense", "compact striped")}<table class="compact" id="plain"><tbody><tr id="plain-row"><th scope="row">One line</th><td>Ready</td></tr><tr><th scope="row">Two</th><td>Live</td></tr></tbody></table>`);
	const m = await page.evaluate(() => {
		const measure = (/** @type {string} */ id) => {
			const box = (/** @type {string} */ suffix) => /** @type {HTMLElement} */ (document.getElementById(`${id}-${suffix}`)).getBoundingClientRect();
			const style = (/** @type {string} */ suffix) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(`${id}-${suffix}`)));
			return {
				cellPadding: [style("cell").paddingTop, style("cell").paddingLeft],
				controlPadding: style("control-cell").paddingTop,
				field: { height: box("field").height, size: style("field").fontSize },
				sort: { width: box("sort").width, height: box("sort").height },
				label: { width: box("label").width, height: box("label").height },
				font: [style("cell").fontSize, style("name").fontSize, style("first").fontWeight, style("cell").lineHeight, style("cell").whiteSpace],
			};
		};
		return { base: measure("base"), dense: measure("dense"), plainRow: /** @type {HTMLElement} */ (document.getElementById("plain-row")).getBoundingClientRect().height };
	});
	expect(m.base.cellPadding).toEqual(["9.5px", "12px"]);
	expect(m.dense.cellPadding).toEqual(["6px", "12px"]);
	// A one-line text row: 6 + 20 + 6 and its share of the collapsed rule.
	expect(m.plainRow).toBeGreaterThanOrEqual(32);
	expect(m.plainRow).toBeLessThanOrEqual(33.5);
	// Controls keep the quarter-spacing cell and the control height, at the
	// interface text (specs/density-and-metrics.md).
	expect(m.dense.controlPadding).toBe("4px");
	expect(m.dense.field.height).toBeGreaterThanOrEqual(controlHeight);
	expect(m.dense.field.size).toBe("14px");
	// The selection label keeps the control height; the sort control follows
	// its 12px head text, above the WCAG 2.5.8 minimum.
	expect(m.dense.label.width).toBeGreaterThanOrEqual(controlHeight);
	expect(m.dense.label.height).toBeGreaterThanOrEqual(controlHeight);
	expect(m.dense.sort.width).toBeGreaterThanOrEqual(24);
	expect(m.dense.sort.height).toBeGreaterThanOrEqual(24);
	// Type and wrapping are the base's: in a region that scrolls a cell
	// keeps one line (specs/density-and-metrics.md).
	expect(m.dense.font).toEqual(m.base.font);
	expect(m.dense.font[4]).toBe("nowrap");
});

test("compact: Metro's spacing input gives 7.5px and 15px; a neighbouring table and the flow are unchanged", async ({ page }) => {
	await render(page, `<p id="before">Before.</p><table class="compact" id="dense"><tbody><tr><td id="dense-cell">x</td></tr></tbody></table><table id="normal"><tbody><tr><td id="normal-cell">x</td></tr></tbody></table><p id="after">After.</p>`, `${css}${read("presets/metro.css")}`);
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
		return { dense: [style("dense-cell").paddingTop, style("dense-cell").paddingLeft], normal: [style("normal-cell").paddingTop, style("normal-cell").paddingLeft], gap: box("normal").top - box("dense").bottom, spacing: getComputedStyle(document.documentElement).getPropertyValue("--cirth-spacing").trim() };
	});
	expect(m.dense).toEqual(["7.5px", "15px"]);
	expect(m.normal).toEqual(["9.5px", "12px"]);
	expect(m.gap).toBeCloseTo(20, 0);
});

test("compact in a table card: the body stays at the edges, the caption and the bands follow the compact inset", async ({ page }) => {
	await render(page, `<article id="card"><header id="band"><h3>Records</h3></header><table class="compact"><caption id="card-caption">Records</caption><tbody><tr><th scope="row" id="card-cell">One</th><td>Two</td></tr></tbody></table><footer id="foot"><p>1 record</p></footer></article>`);
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		return { card: style("card").paddingTop, caption: style("card-caption").paddingLeft, cell: style("card-cell").paddingLeft, band: [style("band").paddingTop, style("band").paddingLeft], foot: style("foot").paddingRight };
	});
	expect(m).toEqual({ card: "0px", caption: "12px", cell: "12px", band: ["12px", "12px"], foot: "12px" });
});

test("compact reaches only its own table: a nested table keeps its density, and a compact table nested in a plain one is compact", async ({ page }) => {
	await render(page, `<table class="compact" id="outer"><thead><tr><th id="outer-head">Group</th><th>Detail</th></tr></thead><tbody><tr><td id="outer-cell">x</td><td><table id="inner"><tbody><tr><th scope="row" id="inner-head">a</th><td id="inner-cell">y</td></tr></tbody></table></td></tr></tbody><tfoot><tr><td id="outer-foot">t</td><td>u</td></tr></tfoot></table>
		<table id="plain-outer"><tbody><tr><td id="plain-cell">x</td><td><table class="compact"><tbody><tr><td id="compact-inner">y</td></tr></tbody></table></td></tr></tbody></table>`);
	const m = await page.evaluate(() =>
		Object.fromEntries(
			["outer-head", "outer-cell", "outer-foot", "inner-head", "inner-cell", "plain-cell", "compact-inner"].map((id) => {
				const style = getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
				return [id, `${style.paddingTop} ${style.paddingLeft}`];
			}),
		),
	);
	expect(m).toEqual({ "outer-head": "6px 12px", "outer-cell": "6px 12px", "outer-foot": "6px 12px", "inner-head": "9.5px 12px", "inner-cell": "9.5px 12px", "plain-cell": "9.5px 12px", "compact-inner": "6px 12px" });
});

test("compact composes with sort, selection, control cells and stripes", async ({ page }) => {
	await render(page, `<div class="overflow-auto" tabindex="0" role="region" aria-label="All"><table class="compact striped" id="all">
		<thead><tr><th scope="col">Select</th><th scope="col" aria-sort="descending"><button class="sort" type="button" id="all-sort">Name</button></th></tr></thead>
		<tbody>${Array.from({ length: 12 }, (_, i) => `<tr><td class="selection"><label id="l${i}"><input type="checkbox" ${i === 0 ? "checked" : ""}><span class="sr-only">Select ${i}</span></label></td><th scope="row">Record ${i}</th></tr>`).join("")}</tbody></table></div>`);
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ selector) => getComputedStyle(/** @type {Element} */ (document.querySelector(selector)));
		const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
		return { sort: box("all-sort").height, label: box("l0").height, selected: style("#all tbody tr:first-child th").backgroundColor, stripe: style("#all tbody tr:nth-child(3) th").backgroundColor, collapse: style("#all").borderCollapse };
	});
	expect(m.sort).toBeGreaterThanOrEqual(24);
	expect(m.label).toBeGreaterThanOrEqual(controlHeight);
	expect(m.selected).not.toBe(m.stripe);
	expect(m.collapse, "no core rule separates the borders").toBe("collapse");
});

test("compact is a class: the classless builds have none", () => {
	expect(read("cirth.classless.css")).not.toContain(".compact");
	expect(read("cirth.classless.scoped.css")).not.toContain(".compact");
});
