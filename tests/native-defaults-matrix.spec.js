const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { controlHeight } = require("./helpers/density");

// The native defaults of specs/native-defaults-and-api-reduction.md across
// the shared matrix: the four selector builds, every preset in both
// schemes, empty and single-row tables, long unbroken content, 200% text
// and print. The focused specs (table-card, card-footer, table-controls,
// table-presentation, table-density) hold the detail; this checks that the
// same relations hold everywhere.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`native-defaults-matrix.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const builds = /** @type {const} */ ([
	["cirth.css", false, true],
	["cirth.scoped.css", true, true],
	["cirth.classless.css", false, false],
	["cirth.classless.scoped.css", true, false],
]);

const head = `<thead><tr><th scope="col" id="col">Service</th><th scope="col">Quantity</th></tr></thead>`;
/** @param {string} prefix */
const markup = (prefix) => `
	<article id="${prefix}card"><header id="${prefix}header"><h2 id="${prefix}title">Stock</h2></header><table aria-labelledby="${prefix}title">${head}<tbody>
		<tr><th scope="row" id="${prefix}row-head">cable</th><td id="${prefix}control"><input aria-label="Quantity" value="4"></td></tr>
		<tr hidden><th scope="row">hidden</th><td>0</td></tr></tbody></table>
		<footer id="${prefix}footer"><button type="button" id="${prefix}save">Save</button><a href="#" id="${prefix}link">Cancel</a></footer></article>
	<article id="${prefix}empty"><table id="${prefix}empty-table">${head}<tbody></tbody></table></article>
	<article id="${prefix}mixed"><p>Body.</p><footer id="${prefix}mixed-footer"><p>Updated today.</p><button type="button">Open</button></footer></article>`;

for (const [file, scoped, classes] of builds) {
	test(`native defaults (${file}): control cell, final rule over a hidden row, band inset, command and mixed footers${scoped ? ", inside .cirth only" : ""}`, async ({ page }) => {
		const inner = markup("");
		await setContent(page, `<html lang="en"><head><title>Matrix</title><style>${read(file)}</style></head><body><main class="container">${scoped ? `<div class="cirth">${inner}</div>${markup("out-")}` : inner}</main></body></html>`);
		const m = await page.evaluate(() => {
			const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
			const out = document.getElementById("out-control");
			return {
				control: style("control").paddingTop,
				rule: style("row-head").borderBottomWidth,
				empty: getComputedStyle(/** @type {HTMLElement} */ (document.querySelector("#empty-table th"))).borderBottomWidth,
				band: style("header").paddingInlineStart,
				footer: style("footer").display,
				mixed: style("mixed-footer").display,
				card: style("card").paddingTop,
				outside: out ? [getComputedStyle(out).paddingTop, style("out-footer").display] : null,
			};
		});
		// A control cell's block inset is what the row leaves beside a compact
		// control (specs/density-and-metrics.md, question 6).
		expect(m).toMatchObject({ control: "1.5px", rule: "0px", empty: "0px", band: "16px", footer: "flex", mixed: "block", card: "0px" });
		if (scoped) expect(m.outside, "outside .cirth the browser's").not.toEqual(["1.5px", "flex"]);
		if (!classes) {
			const sheet = read(file);
			for (const name of [".numeric", ".sort", ".selection", ".compact", ".toolbar"]) expect(sheet, `${file} has no ${name}`).not.toContain(name);
		}
	});
}

for (const preset of ["", "plain", "material", "metro"]) {
	for (const scheme of /** @type {const} */ (["light", "dark"])) {
		test(`native defaults (${preset || "default"}, ${scheme}): bands start with the cells, controls in cells are compact and fill the row, footers 8px apart`, async ({ browser }) => {
			const context = await browser.newContext({ colorScheme: scheme, viewport: { width: 1000, height: 900 } });
			const page = await context.newPage();
			const style = preset ? `${read("cirth.css")}${read(`presets/${preset}.css`)}` : read("cirth.css");
			await setContent(page, `<html lang="en"><head><title>Presets</title><style>${style}</style></head><body><main class="container">${markup("")}
				<section class="card" id="single"><table class="compact"><tbody><tr><th scope="row" id="single-head">only row</th><td class="numeric" id="single-number">12</td></tr></tbody></table></section></main></body></html>`);
			const m = await page.evaluate(() => {
				const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
				const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
				const text = (/** @type {string} */ id) => {
					const range = document.createRange();
					range.selectNodeContents(/** @type {HTMLElement} */ (document.getElementById(id)));
					return range.getBoundingClientRect().left;
				};
				const probe = document.createElement("i");
				probe.style.paddingTop = "calc(var(--cirth-spacing) * 0.25)";
				probe.style.paddingBottom = "calc((0.25rem - var(--cirth-border-width)) / 2)";
				document.body.append(probe);
				return {
					starts: [text("title") - box("card").left, text("col") - box("card").left, text("row-head") - box("card").left],
					quarter: getComputedStyle(probe).paddingTop,
					inset: getComputedStyle(probe).paddingBottom,
					control: style("control").paddingTop,
					field: box("control").height,
					gap: box("link").left - box("save").right,
					save: box("save").height,
					link: box("link").height,
					single: [style("single").paddingTop, style("single-head").borderBottomWidth, style("single-number").textAlign],
				};
			});
			// Every preset: title, column head and row head on one start line.
			expect(Math.abs(m.starts[0] - m.starts[1])).toBeLessThanOrEqual(1);
			expect(Math.abs(m.starts[1] - m.starts[2])).toBeLessThanOrEqual(1);
			expect(m.control).toBe(m.inset);
			// The control cell, its field compact, is as tall as a 32px row (its
			// collapsed rule counted half).
			expect(m.field, "a row of a compact field").toBeGreaterThanOrEqual(31);
			expect(m.field).toBeLessThanOrEqual(32.5);
			expect(m.gap).toBeCloseTo(parseFloat(m.quarter) * 2, 0);
			expect(m.save).toBeGreaterThanOrEqual(controlHeight);
			expect(m.link).toBeGreaterThanOrEqual(controlHeight);
			expect(m.single).toEqual(["0px", "0px", "end"]);
			await context.close();
		});
	}
}

test("native defaults: at 320px with 200% text, long unbroken data scrolls in its region, bands and footers wrap, the page does not widen", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 320, height: 900 } });
	const page = await context.newPage();
	await setContent(page, `<html lang="it"><head><title>Reflow</title><style>${read("cirth.css")}</style><style>html { font-size: 200%; } * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }</style></head><body><main class="container">
		<section class="card" id="card"><header class="toolbar"><h2 id="title">Distribuzioni</h2><div class="actions"><button type="button">Nuova distribuzione</button></div></header>
		<div class="overflow-auto" tabindex="0" role="region" aria-labelledby="title" id="region"><table aria-labelledby="title"><thead><tr><th scope="col">Servizio</th><th scope="col">Identificativo</th></tr></thead><tbody><tr><th scope="row">checkout-api</th><td><code>sha256-9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08</code></td></tr></tbody></table></div>
		<footer id="footer"><button type="button">Promuovi in produzione</button><button type="button" class="secondary">Vedi le modifiche</button><a href="#">Annulla</a></footer></section></main></body></html>`);
	const m = await page.evaluate(() => {
		const card = /** @type {HTMLElement} */ (document.getElementById("card")).getBoundingClientRect();
		const region = /** @type {HTMLElement} */ (document.getElementById("region"));
		const parts = [...document.querySelectorAll("#card header *, #footer *")].map((element) => element.getBoundingClientRect());
		return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, scrolls: region.scrollWidth > region.clientWidth, inside: parts.every((r) => r.left >= card.left - 0.5 && r.right <= card.right + 0.5) };
	});
	expect(m).toEqual({ overflow: 0, scrolls: true, inside: true });
	await context.close();
});

test("native defaults: print keeps hidden rows hidden and the final rule on the last shown row; footers and control cells print as on screen", async ({ page }) => {
	await setContent(page, `<html lang="en"><head><title>Print</title><style>${read("cirth.css")}</style></head><body><main class="container">${markup("")}</main></body></html>`);
	await page.emulateMedia({ media: "print" });
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		const hidden = /** @type {HTMLElement} */ (document.querySelector("tr[hidden]"));
		return { hidden: getComputedStyle(hidden).display, rule: style("row-head").borderBottomWidth, footer: style("footer").display, control: style("control").paddingTop };
	});
	expect(m).toEqual({ hidden: "none", rule: "0px", footer: "flex", control: "1.5px" });
});
