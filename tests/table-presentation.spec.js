const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { roleColour, rowsMatching } = require("./helpers/pixels");
const { setContent } = require("./helpers/render");

// The editorial table and the table card (specs/table-presentation.md):
// open sides, three-quarter-spacing block padding, rules between rows only,
// and a card whose one body is a table losing its outer padding so the rows
// reach its inner edges.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`table-presentation.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");

const head = `<thead><tr><th scope="col">Service</th><th scope="col">Region</th></tr></thead>`;
/** @param {string} [id] */
const body = (id = "") => `<tbody${id ? ` id="${id}"` : ""}><tr><th scope="row">checkout-api</th><td>eu-west</td></tr><tr><th scope="row">billing-worker</th><td>us-east</td></tr></tbody>`;

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} markup
 * @param {{ style?: string, dir?: string, extra?: string }} [options]
 */
const render = (page, markup, { style = css, dir = "ltr", extra = "" } = {}) =>
	setContent(page, `<html lang="en" dir="${dir}"><head><title>Tables</title><style>${style}</style>${extra}</head><body><main class="container">${markup}</main></body></html>`);

test("table: a one-line body row is 32px, its rule included, and cells sit 12px apart", async ({ page }) => {
	await render(page, `<table id="t">${head}${body()}</table>`);
	const m = await page.evaluate(() => {
		const cell = getComputedStyle(/** @type {Element} */ (document.querySelector("#t tbody td")));
		const rows = [.../** @type {HTMLTableElement} */ (document.getElementById("t")).rows].map((row) => row.getBoundingClientRect().height);
		return { padding: [cell.paddingTop, cell.paddingBottom, cell.paddingLeft, cell.paddingRight], rows };
	});
	// 5.5 + 20 + 5.5 and the 1px rule, --cirth-table-row-height
	// (specs/density-and-metrics.md); the head is a band 4px under it on the
	// meta line, its collapsed rule counted half.
	expect(m.padding).toEqual(["5.5px", "5.5px", "12px", "12px"]);
	expect(m.rows[1]).toBeCloseTo(32, 0);
	expect(m.rows[0]).toBeGreaterThanOrEqual(26.5);
	expect(m.rows[0]).toBeLessThanOrEqual(28.5);
});

test("table: Metro keeps the row token: cells do not follow the spacing knob", async ({ page }) => {
	await render(page, `<table id="t">${head}${body()}</table>`, { style: `${css}${read("presets/metro.css")}` });
	const padding = await page.evaluate(() => {
		const cell = getComputedStyle(/** @type {Element} */ (document.querySelector("#t tbody td")));
		return [cell.paddingTop, cell.paddingLeft];
	});
	expect(padding).toEqual(["5.5px", "12px"]);
});

test("table: rules sit between rows only; the final rendered row has none, two bodies keep theirs", async ({ page }) => {
	await render(page, `
		<table id="plain">${head}${body()}</table>
		<table id="footed">${head}${body()}<tfoot><tr><th scope="row">Total</th><td>2</td></tr><tr><th scope="row">Average</th><td>1</td></tr></tfoot></table>
		<table id="bodies">${head}${body()}${body()}</table>
		<table id="headless">${body()}</table>
		<table id="head-only">${head}</table>
		<table id="captioned"><caption>Deployments</caption><colgroup><col><col></colgroup>${head}${body()}</table>`);
	// The bottom rule of each row's first cell, row by row.
	const rules = await page.evaluate(() =>
		Object.fromEntries(
			["plain", "footed", "bodies", "headless", "head-only", "captioned"].map((id) => [
				id,
				[.../** @type {HTMLTableElement} */ (document.getElementById(id)).rows].map((row) => getComputedStyle(/** @type {HTMLElement} */ (row.cells[0])).borderBottomWidth),
			]),
		),
	);
	expect(rules.plain).toEqual(["1px", "1px", "0px"]);
	// The last body row draws the body/footer boundary; footer rows keep the
	// rule between them; the last footer row closes nothing.
	expect(rules.footed).toEqual(["1px", "1px", "1px", "1px", "0px"]);
	// An intermediate body's last row keeps the rule between the groups.
	expect(rules.bodies).toEqual(["1px", "1px", "1px", "1px", "0px"]);
	expect(rules.headless).toEqual(["1px", "0px"]);
	expect(rules["head-only"]).toEqual(["0px"]);
	expect(rules.captioned).toEqual(["1px", "1px", "0px"]);
});

test("table: the final rule follows the last rendered row; hidden rows and groups and empty bodies are stepped over", async ({ page }) => {
	const row = (/** @type {number} */ n, attributes = "") => `<tr${attributes}><th scope="row">service-${n}</th><td>eu-${n}</td></tr>`;
	await render(page, `
		<table id="hidden-row">${head}<tbody>${row(1)}${row(2)}${row(3, " hidden")}</tbody></table>
		<table id="hidden-foot">${head}<tbody>${row(1)}${row(2)}</tbody><tfoot hidden><tr><th scope="row">Total</th><td>2</td></tr></tfoot></table>
		<table id="hidden-body">${head}<tbody>${row(1)}${row(2)}</tbody><tbody hidden>${row(3)}</tbody></table>
		<table id="empty-body">${head}<tbody>${row(1)}</tbody><tbody></tbody></table>
		<table id="hidden-rows-body">${head}<tbody>${row(1)}</tbody><tbody>${row(2, " hidden")}</tbody></table>
		<table id="hidden-foot-row">${head}<tbody>${row(1)}</tbody><tfoot><tr><th scope="row">Total</th><td>1</td></tr>${row(9, " hidden")}</tfoot></table>
		<table id="foot-rows-hidden">${head}<tbody>${row(1)}${row(2)}</tbody><tfoot>${row(9, " hidden")}</tfoot></table>
		<table id="foot-first">${head}<tfoot><tr><th scope="row">Total</th><td>2</td></tr></tfoot><tbody>${row(1)}${row(2)}</tbody></table>
		<table id="empty">${head}<tbody></tbody></table>
		<table id="single">${head}<tbody>${row(1)}</tbody></table>
		<table id="all-hidden">${head}<tbody>${row(1, " hidden")}</tbody></table>`);
	// Rendered rows only, in the order they are drawn (head, bodies, foot).
	const rules = await page.evaluate(() =>
		Object.fromEntries(
			[...document.querySelectorAll("table[id]")].map((table) => [
				table.id,
				[.../** @type {HTMLTableElement} */ (table).rows].filter((row) => row.getClientRects().length > 0).map((row) => getComputedStyle(/** @type {HTMLElement} */ (row.cells[0])).borderBottomWidth),
			]),
		),
	);
	expect(rules).toEqual({
		"hidden-row": ["1px", "1px", "0px"],
		"hidden-foot": ["1px", "1px", "0px"],
		"hidden-body": ["1px", "1px", "0px"],
		"empty-body": ["1px", "0px"],
		"hidden-rows-body": ["1px", "0px"],
		"hidden-foot-row": ["1px", "1px", "0px"],
		"foot-rows-hidden": ["1px", "1px", "0px"],
		"foot-first": ["1px", "1px", "1px", "0px"],
		empty: ["0px"],
		single: ["1px", "0px"],
		"all-hidden": ["0px"],
	});
});

test("table: the base has no perimeter, vertical rules, head fill or radius", async ({ page }) => {
	await render(page, `<table id="t">${head}${body()}</table>`);
	const m = await page.evaluate(() => {
		const table = getComputedStyle(/** @type {Element} */ (document.getElementById("t")));
		const th = getComputedStyle(/** @type {Element} */ (document.querySelector("#t thead th")));
		const td = getComputedStyle(/** @type {Element} */ (document.querySelector("#t tbody td")));
		return { table: [table.borderTopWidth, table.borderLeftWidth, table.borderCollapse, table.boxShadow], head: [th.backgroundColor, th.borderTopLeftRadius, th.borderLeftWidth], cell: [td.borderLeftWidth, td.borderRightWidth, td.borderTopWidth] };
	});
	expect(m.table).toEqual(["0px", "0px", "collapse", "none"]);
	expect(m.head).toEqual(["rgba(0, 0, 0, 0)", "0px", "0px"]);
	expect(m.cell).toEqual(["0px", "0px", "0px"]);
});

for (const [file, scoped, classes] of /** @type {const} */ ([
	["cirth.css", false, true],
	["cirth.scoped.css", true, true],
	["cirth.classless.css", false, false],
	["cirth.classless.scoped.css", true, false],
])) {
	test(`table (${file}): the rhythm and terminal rule${scoped ? " inside .cirth only" : ""}; the table card ${classes ? "with .card and article" : "with article"}`, async ({ page }) => {
		const card = (/** @type {string} */ id, /** @type {string} */ element) => `<${element} ${element === "section" ? 'class="card" ' : ""}id="${id}"><table>${head}${body()}</table></${element}>`;
		const inner = `<table id="t">${head}${body()}</table>${card("article-card", "article")}${card("class-card", "section")}`;
		await render(page, scoped ? `<div class="cirth">${inner}</div><table id="outside">${head}${body()}</table>` : inner, { style: read(file) });
		const m = await page.evaluate(() => {
			const style = (/** @type {string} */ selector) => getComputedStyle(/** @type {Element} */ (document.querySelector(selector)));
			const outside = document.querySelector("#outside td");
			return {
				padding: style("#t td").paddingTop,
				last: style("#t tbody tr:last-child td").borderBottomWidth,
				articleCard: style("#article-card").paddingTop,
				classCard: style("#class-card").paddingTop,
				outside: outside ? getComputedStyle(outside).paddingTop : null,
			};
		});
		expect(m.padding).toBe("5.5px");
		expect(m.last).toBe("0px");
		expect(m.articleCard, "article with one table qualifies in every build").toBe("0px");
		expect(m.classCard, classes ? ".card qualifies like article" : ".card is a class: no card at all").toBe("0px");
		if (scoped) expect(m.outside, "outside .cirth the table is the browser's").toBe("1px");
		if (!classes) {
			const sheet = read(file);
			for (const name of [".card", ".overflow-auto", ".compact", ".sort", ".selection", ".numeric", ".toolbar"]) expect(sheet, `${file} has no ${name}`).not.toContain(name);
		}
	});
}

// A card whose body is one scrolled table, between a header and a footer.
const wideHead = `<thead><tr><th scope="col">Service</th><th scope="col">Region</th><th scope="col">Version</th><th scope="col">Duration</th></tr></thead>`;
const wideBody = `<tbody><tr><th scope="row">checkout-api</th><td><code>eu-central-1</code></td><td>4.18.2</td><td>3 min 12 s</td></tr><tr><th scope="row">billing-worker</th><td><code>us-east-2</code></td><td>1.33.7</td><td>2 min 05 s</td></tr></tbody>`;
const tableCard = (/** @type {string} */ extra = "", wide = false) => `
	<section class="card" id="card">${extra}
		<header id="card-header"><h2 id="records">Records</h2></header>
		<div class="overflow-auto" tabindex="0" role="region" aria-labelledby="records" id="scroller">
			<table aria-labelledby="records" class="striped" id="table">${wide ? wideHead + wideBody : head + body()}</table>
		</div>
		<footer id="card-footer"><p>2 records</p></footer>
	</section>`;

for (const dir of ["ltr", "rtl"]) {
	test(`table card (${dir}): no outer padding, rows reach the inner edges, text keeps the cell inset, bands keep theirs`, async ({ page }) => {
		await render(page, tableCard("<template><p>never</p></template><script></script>"), { dir });
		const m = await page.evaluate(() => {
			const box = (/** @type {string} */ selector) => /** @type {Element} */ (document.querySelector(selector)).getBoundingClientRect();
			const style = (/** @type {string} */ selector) => getComputedStyle(/** @type {Element} */ (document.querySelector(selector)));
			const range = document.createRange();
			range.selectNodeContents(/** @type {Element} */ (document.querySelector("#table tbody th")));
			const text = range.getBoundingClientRect();
			const row = /** @type {HTMLTableRowElement} */ (document.querySelector("#table tbody tr"));
			const cells = [...row.cells].map((cell) => cell.getBoundingClientRect());
			return {
				card: box("#card"),
				border: parseFloat(style("#card").borderLeftWidth),
				padding: style("#card").padding,
				header: { margin: style("#card-header").margin, padding: [style("#card-header").paddingTop, style("#card-header").paddingLeft], fill: style("#card-header").backgroundColor },
				footer: { margin: style("#card-footer").margin, rule: style("#card-footer").borderTopWidth },
				scroller: { margin: style("#scroller").margin, box: box("#scroller") },
				header_box: box("#card-header"),
				footer_box: box("#card-footer"),
				start: Math.min(...cells.map((c) => c.left)),
				end: Math.max(...cells.map((c) => c.right)),
				text,
				lastRule: style("#table tbody tr:last-child th").borderBottomWidth,
				headRule: style("#table thead th").borderBottomWidth,
				headFill: style("#table thead th").backgroundColor,
			};
		});
		const innerLeft = m.card.left + m.border;
		const innerRight = m.card.right - m.border;
		expect(m.padding).toBe("0px");
		expect(m.header.margin).toBe("0px");
		expect(m.footer.margin).toBe("0px");
		expect(m.scroller.margin).toBe("0px");
		// Bands keep their block inset and surfaces; their text starts where
		// the cells' does (specs/native-defaults-and-api-reduction.md).
		expect(m.header.padding).toEqual(["12px", "16px"]);
		expect(m.header.fill).not.toBe("rgba(0, 0, 0, 0)");
		expect(m.footer.rule).toBe("1px");
		// The body is flush with the bands and the edges; rules span it.
		expect(Math.abs(m.scroller.box.top - m.header_box.bottom)).toBeLessThanOrEqual(0.5);
		expect(Math.abs(m.footer_box.top - m.scroller.box.bottom)).toBeLessThanOrEqual(0.5);
		expect(Math.abs(m.start - innerLeft)).toBeLessThanOrEqual(1);
		expect(Math.abs(m.end - innerRight)).toBeLessThanOrEqual(1);
		// The row head's text is inset by the cell's 16px from its edge.
		if (dir === "ltr") expect(m.text.left - innerLeft).toBeCloseTo(16, 0);
		else expect(innerRight - m.text.right).toBeCloseTo(16, 0);
		// One rule closes the body: the footer's, not the last row's too.
		expect(m.lastRule).toBe("0px");
		expect(m.headRule).toBe("1px");
		// The base head stays unfilled in a card.
		expect(m.headFill).toBe("rgba(0, 0, 0, 0)");
	});
}

test("table card: corner cells take the inner radius only where they meet the card's edge, after a colgroup but not under a caption", async ({ page }) => {
	await render(page, `
		<article id="bare"><table class="striped"><colgroup><col><col></colgroup>${head}${body()}</table></article>
		<article id="banded"><header><h2>Records</h2></header><table class="striped">${head}${body()}</table></article>
		<article id="captioned"><table><caption id="caption">Records</caption>${head}${body()}</table></article>`);
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ selector) => getComputedStyle(/** @type {Element} */ (document.querySelector(selector)));
		const probe = document.createElement("i");
		probe.style.borderRadius = "max(0px, calc(var(--cirth-card-border-radius) - var(--cirth-border-width)))";
		document.body.append(probe);
		return {
			inner: getComputedStyle(probe).borderTopLeftRadius,
			bare: [style("#bare thead th:first-child").borderTopLeftRadius, style("#bare thead th:last-child").borderTopRightRadius, style("#bare tbody tr:last-child th").borderBottomLeftRadius, style("#bare tbody tr:last-child td").borderBottomRightRadius],
			banded: [style("#banded thead th:first-child").borderTopLeftRadius, style("#banded tbody tr:last-child th").borderBottomLeftRadius],
			captioned: [style("#captioned thead th:first-child").borderTopLeftRadius, style("#caption").paddingTop, style("#caption").paddingLeft],
			overflow: style("#bare").overflow,
		};
	});
	expect(m.inner).not.toBe("0px");
	for (const corner of m.bare) expect(corner).toBe(m.inner);
	expect(m.banded).toEqual(["0px", m.inner]);
	expect(m.captioned).toEqual(["0px", "12px", "16px"]);
	expect(m.overflow, "nothing is clipped").toBe("visible");
});

test("table card: with hidden rows and groups, the corners go to the first and last rows it shows", async ({ page }) => {
	const row = (/** @type {string} */ id, attributes = "") => `<tr${id ? ` id="${id}"` : ""}${attributes}><th scope="row">service</th><td>eu</td></tr>`;
	await render(page, `
		<article><table class="striped"><tbody>${row("", " hidden")}${row("first-shown")}${row("")}${row("last-shown")}${row("", " hidden")}</tbody></table></article>
		<article><table>${head}<tbody>${row("body-last")}</tbody><tfoot hidden>${row("")}</tfoot></table></article>
		<article><table><tfoot>${row("foot-row")}</tfoot><tbody>${row("body-first")}${row("")}</tbody></table></article>`);
	const m = await page.evaluate(() => {
		const cell = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.querySelector(`#${id} > :first-child`)));
		const probe = document.createElement("i");
		probe.style.borderRadius = "max(0px, calc(var(--cirth-card-border-radius) - var(--cirth-border-width)))";
		document.body.append(probe);
		return {
			inner: getComputedStyle(probe).borderTopLeftRadius,
			firstShown: cell("first-shown").borderTopLeftRadius,
			lastShown: cell("last-shown").borderBottomLeftRadius,
			hiddenBottom: getComputedStyle(/** @type {Element} */ (document.querySelector("tbody > tr[hidden]:last-child > :first-child"))).borderBottomLeftRadius,
			bodyLast: cell("body-last").borderBottomLeftRadius,
			bodyFirst: cell("body-first").borderTopLeftRadius,
			footRow: [cell("foot-row").borderTopLeftRadius, cell("foot-row").borderBottomLeftRadius],
		};
	});
	expect(m.inner).not.toBe("0px");
	expect(m).toEqual({ inner: m.inner, firstShown: m.inner, lastShown: m.inner, hiddenBottom: "0px", bodyLast: m.inner, bodyFirst: m.inner, footRow: ["0px", m.inner] });
});

test("table card: only the documented anatomy qualifies; mixed and nested content keep the ordinary card", async ({ page }) => {
	await render(page, `
		<article id="mixed"><h2>Records</h2><p>Text before the table.</p><table>${body()}</table></article>
		<article id="two"><table>${body()}</table><table>${body()}</table></article>
		<section class="card" id="scroller-extra"><div class="overflow-auto" tabindex="0" role="region" aria-label="x"><p>Note</p><table>${body()}</table></div></section>
		<section class="card" id="hidden-sibling"><p hidden>Hidden</p><table>${body()}</table><dialog><p>Closed</p></dialog></section>
		<article id="band-table"><header><table>${body()}</table></header><p>Body text.</p></article>
		<article id="outer"><p>Outer prose.</p><article id="inner"><table>${body()}</table></article></article>
		<article id="deep"><div><table>${body()}</table></div></article>`);
	const padding = await page.evaluate(() => Object.fromEntries(["mixed", "two", "scroller-extra", "hidden-sibling", "band-table", "outer", "inner", "deep"].map((id) => [id, getComputedStyle(/** @type {Element} */ (document.getElementById(id))).paddingTop])));
	expect(padding).toEqual({ mixed: "16px", two: "16px", "scroller-extra": "16px", "hidden-sibling": "0px", "band-table": "16px", outer: "16px", inner: "0px", deep: "16px" });
});

test("table card: the scroller's focus ring is drawn whole over the card's edge, the table scrolls at 320px under text spacing", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 320, height: 800 } });
	const page = await context.newPage();
	for (const dir of ["ltr", "rtl"]) {
		await render(page, tableCard("", true), { dir, extra: "<style>* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }</style>" });
		await page.locator("#scroller").focus();
		await page.keyboard.press("ArrowRight");
		const m = await page.evaluate(() => {
			const scroller = /** @type {HTMLElement} */ (document.getElementById("scroller"));
			return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, scrolls: scroller.scrollWidth > scroller.clientWidth, outline: getComputedStyle(scroller).outlineStyle, focused: document.activeElement === scroller };
		});
		expect(m, dir).toEqual({ overflow: 0, scrolls: true, outline: "solid", focused: true });
		// The ring's pixels lie on both inline edges of the scroller, over the
		// card's own edge: nothing clips them.
		const box = /** @type {{ x: number, y: number, width: number, height: number }} */ (await page.locator("#scroller").boundingBox());
		const focus = await roleColour(page, "--cirth-primary-focus");
		for (const x of [box.x - 2, box.x + box.width]) {
			const shot = await page.screenshot({ clip: { x: Math.max(0, x), y: box.y + box.height / 2 - 2, width: 2, height: 4 } });
			const rows = await rowsMatching(page, shot, focus, 40);
			expect(rows.every((count) => count > 0), `${dir}: ring at x=${Math.round(x)}`).toBe(true);
		}
	}
	await context.close();
});

test("table: a row head that holds code keeps the larger minimum, 10rem; a code cell keeps 8.5rem", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 320, height: 700 } });
	const page = await context.newPage();
	await render(page, `<div class="overflow-auto" tabindex="0" role="region" aria-label="Services"><table><thead><tr><th scope="col">Service</th><th scope="col">Region</th><th scope="col">Note</th></tr></thead><tbody>
		<tr><th scope="row" id="both"><code>checkout-api</code></th><td id="code"><code>eu-central-1</code></td><td>Deployed after review</td></tr>
		<tr><th scope="row"><code>billing-worker</code></th><td><code>us-east-2</code></td><td>Rolled back</td></tr></tbody></table></div>`);
	const widths = await page.evaluate(() => ({ both: /** @type {Element} */ (document.getElementById("both")).getBoundingClientRect().width, code: /** @type {Element} */ (document.getElementById("code")).getBoundingClientRect().width }));
	expect(widths.both).toBeGreaterThanOrEqual(160);
	expect(widths.code).toBeGreaterThanOrEqual(136);
	await context.close();
});

test("table: rules and padding survive forced colours; a .no-cirth table is the browser's", async ({ page }) => {
	await page.emulateMedia({ forcedColors: "active" });
	await render(page, `<table id="t">${head}${body()}</table><div class="no-cirth"><table id="excluded">${body()}</table></div>`);
	const m = await page.evaluate(() => {
		const td = getComputedStyle(/** @type {Element} */ (document.querySelector("#t tbody tr:first-child td")));
		const excluded = getComputedStyle(/** @type {Element} */ (document.querySelector("#excluded td")));
		return { rule: [td.borderBottomStyle, td.borderBottomWidth], padding: td.paddingTop, excluded: excluded.paddingTop };
	});
	expect(m.rule).toEqual(["solid", "1px"]);
	expect(m.padding).toBe("5.5px");
	expect(m.excluded).not.toBe("5.5px");
});
