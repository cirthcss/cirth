const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { controlHeight, rowHeight } = require("./helpers/density");

// The table card (specs/table-presentation.md and
// specs/native-defaults-and-api-reduction.md): one canonical container for
// an application's data table. A card whose body is the table, its header
// and footer bands inset like the cells, a .toolbar for a title and a
// filter, a pager in the footer, and .numeric on the cells that hold
// numbers, in or out of a card. The removed frame, gates, sticky modifier,
// controls modifier and sticky token are in no build.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`table-card.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");

const rows = `<tbody><tr><th scope="row" id="first-head">billing-worker</th><td><code>eu-central-1</code></td><td class="numeric" id="number">4m 12s</td></tr><tr><th scope="row">auth-gateway</th><td><code>us-east-2</code></td><td class="numeric">12m 03s</td></tr></tbody>`;
const head = `<thead><tr><th scope="col" id="first-col">Service</th><th scope="col">Region</th><th scope="col" class="numeric" id="numeric-head">Duration</th></tr></thead>`;

test("table: heads and row heads read in order; .numeric needs no container", async ({ page }) => {
	await setContent(page, `<html lang="en"><head><title>Plain</title><style>${css}</style></head><body><main class="container">
		<table id="plain">${head}${rows}</table>
		<article><p>Prose first.</p><table><tbody><tr><td class="numeric" id="in-prose">1,284</td><td id="text">Ready</td></tr></tbody></table></article>
		<p class="numeric" id="not-a-cell">12</p></main></body></html>`);
	const m = await page.evaluate(() => {
		const probe = document.createElement("i");
		document.body.append(probe);
		/** @param {string} name */
		const role = (name) => {
			probe.style.color = name.startsWith("--") ? `var(${name})` : name;
			return getComputedStyle(probe).color;
		};
		const style = (/** @type {string} */ selector) => getComputedStyle(/** @type {HTMLElement} */ (document.querySelector(selector)));
		return {
			numeric: [style("#number").textAlign, style("#number").whiteSpace, style("#numeric-head").textAlign, style("#in-prose").textAlign, style("#text").textAlign, style("#not-a-cell").textAlign],
			head: { weight: style("#plain thead th").fontWeight, colour: style("#plain thead th").color, rule: style("#plain thead th").borderBottomColor, fill: style("#plain thead th").backgroundColor },
			rowHead: { weight: style("#first-head").fontWeight, colour: style("#first-head").color },
			roles: { muted: role("--cirth-muted-color"), strong: role("--cirth-ink-strong"), container: role("--cirth-container-border-color") },
		};
	});
	// Logical end on one line, on any table cell that asks; a paragraph that
	// carries the class is not a cell and is untouched.
	expect(m.numeric).toEqual(["end", "nowrap", "end", "end", "start", "start"]);
	expect(m.head).toEqual({ weight: "500", colour: m.roles.muted, rule: m.roles.container, fill: "rgba(0, 0, 0, 0)" });
	expect(m.rowHead).toEqual({ weight: "500", colour: m.roles.strong });
});

// The canonical card: a toolbar in the header with the title and a filter,
// the scrolling table as the body, the position and a pager in the footer.
/** @param {string} [tableClass] */
const card = (tableClass = "") => `<section class="card" id="card" aria-labelledby="name">
	<header class="toolbar" id="card-header"><h2 id="name">Deployments</h2>
		<search id="filter"><form method="get"><div class="group" id="group"><label for="state" class="sr-only">State</label><select id="state" name="state"><option value="">All states</option><option value="live">Live</option></select><button type="submit" class="secondary" id="apply">Filter</button></div></form></search></header>
	<div class="overflow-auto" tabindex="0" role="region" aria-labelledby="name" id="scroller"><table aria-labelledby="name" class="${tableClass}" id="table">${head}${rows}</table></div>
	<footer class="toolbar" id="card-footer"><p id="position">1–2 of 6</p><nav aria-label="Deployments pages"><ul><li><a href="?page=1" aria-current="page">1</a></li><li><a href="?page=2">2</a></li><li><a href="?page=2" id="next">Next</a></li></ul></nav></footer>
</section>`;

for (const [width, dir] of /** @type {const} */ ([[1280, "ltr"], [1280, "rtl"], [390, "ltr"], [320, "ltr"]])) {
	test(`table card (${width}px, ${dir}): the bands start their text where the cells do, the filter keeps its own width, nothing leaves the card`, async ({ browser }) => {
		const context = await browser.newContext({ viewport: { width, height: 900 } });
		const page = await context.newPage();
		await setContent(page, `<html lang="en" dir="${dir}"><head><title>Card</title><style>${css}</style></head><body><main class="container">${card()}</main></body></html>`);
		const m = await page.evaluate(() => {
			const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
			const text = (/** @type {string} */ id) => {
				const range = document.createRange();
				range.selectNodeContents(/** @type {HTMLElement} */ (document.getElementById(id)));
				return range.getBoundingClientRect();
			};
			const rtl = document.documentElement.dir === "rtl";
			const outer = box("card");
			const border = parseFloat(getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("card"))).borderLeftWidth);
			/** @param {DOMRect} r */
			const fromStart = (r) => (rtl ? outer.right - border - r.right : r.left - outer.left - border);
			const items = [...document.querySelectorAll("#card-footer li, #card-header *")].filter((e) => e.getClientRects().length && !e.closest(".sr-only")).map((e) => e.getBoundingClientRect());
			return {
				starts: [fromStart(text("name")), fromStart(text("first-col")), fromStart(text("first-head")), fromStart(text("position"))],
				group: box("group").width,
				select: box("state"),
				apply: box("apply"),
				header: box("card-header"),
				filter: box("filter"),
				nameBox: box("name"),
				next: box("next"),
				outside: items.some((r) => r.left < outer.left - 0.5 || r.right > outer.right + 0.5),
				pad: getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("card-header"))).padding,
				overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
			};
		});
		// Title, column head, row head and the footer's position all start
		// 16px inside the card, the first cell's inset; the band is 12px
		// tall on each side (specs/density-and-metrics.md).
		for (const start of m.starts) expect(start).toBeCloseTo(16, 0);
		expect(m.pad).toBe("12px 16px");
		// The joined filter is as wide as its select and button, not the band.
		expect(Math.round(m.group)).toBe(Math.round(m.select.width + m.apply.width));
		if (width >= 1000) {
			expect(m.group).toBeLessThan(m.header.width * 0.4);
			// One line: the filter at the end of the band.
			expect(m.filter.top).toBeLessThan(m.nameBox.bottom);
			if (dir === "rtl") expect(m.filter.left - m.header.left).toBeCloseTo(16, 0);
			else expect(m.header.right - m.filter.right).toBeCloseTo(16, 0);
		}
		expect(m.select.height).toBeGreaterThanOrEqual(controlHeight);
		expect(m.next.height).toBeGreaterThanOrEqual(rowHeight);
		expect(m.outside).toBe(false);
		expect(m.overflow).toBe(0);
		await context.close();
	});
}

test("table card: a compact table moves the bands and the caption with its cells", async ({ page }) => {
	await setContent(page, `<html lang="en"><head><title>Compact</title><style>${css}</style></head><body><main class="container">${card("compact")}
		<article id="captioned"><header id="captioned-header"><h2>Records</h2></header><table class="compact"><caption id="caption">Every record</caption>${head}${rows}</table></article></main></body></html>`);
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		return { header: style("card-header").paddingInlineStart, footer: style("card-footer").paddingInlineEnd, cell: style("first-col").paddingInlineStart, band: style("captioned-header").paddingInlineStart, caption: style("caption").paddingInlineStart, block: style("card-header").paddingTop };
	});
	// The bands keep their 12px block padding (specs/density-and-metrics.md).
	expect(m).toEqual({ header: "12px", footer: "12px", cell: "12px", band: "12px", caption: "12px", block: "12px" });
});

test("table card: a dialog inside a band keeps its own layout, and a row head in a scrolling table keeps 10rem", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 390, height: 900 } });
	const page = await context.newPage();
	await setContent(page, `<html lang="en"><head><title>Band overlay</title><style>${css}</style></head><body><main class="container">
		<section class="card"><header class="toolbar"><h3 id="ov-name">Deployments</h3><div class="actions"><button type="button" id="ov-open">Delete</button><dialog id="ov-dialog"><article><h2 id="ov-title">Delete the deployment?</h2><form method="dialog" id="ov-form"><label for="ov-reason">Reason</label><div class="group" id="ov-group"><input id="ov-reason" name="reason"><button>Delete</button></div></form></article></dialog></div></header>
		<div class="overflow-auto" tabindex="0" role="region" aria-labelledby="ov-name"><table aria-labelledby="ov-name"><thead><tr><th scope="col">Service</th><th scope="col">Region</th><th scope="col">Version</th><th scope="col">Duration</th></tr></thead><tbody><tr><th scope="row" id="ov-row">checkout-api</th><td>eu-west</td><td>4.18.2</td><td>3 min 12 s</td></tr></tbody></table></div></section>
	</main></body></html>`);
	await page.locator("#ov-dialog").evaluate((dialog) => /** @type {HTMLDialogElement} */ (dialog).showModal());
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
		const range = document.createRange();
		range.selectNodeContents(/** @type {HTMLElement} */ (document.getElementById("ov-row")));
		const lines = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
		return { form: style("ov-form").display, group: box("ov-group").width, formWidth: box("ov-form").width, row: box("ov-row").width, lines };
	});
	expect(m.form, "the dialog's form keeps the block flow").toBe("block");
	expect(Math.round(m.group), "the dialog's group still fills its form").toBe(Math.round(m.formWidth));
	expect(m.row).toBeGreaterThanOrEqual(160);
	expect(m.lines, "checkout-api on one line").toBe(1);
	await context.close();
});

test("table card: a pager in a band wraps inside it at 320px under text spacing, LTR and RTL", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 320, height: 800 } });
	const page = await context.newPage();
	for (const dir of ["ltr", "rtl"]) {
		await setContent(page, `<html lang="it" dir="${dir}"><head><title>Pager</title><style>${css}</style><style>* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }</style></head><body><main class="container">
			<section class="card"><div class="overflow-auto" tabindex="0" role="region" aria-label="Righe"><table><tbody><tr><td>1</td></tr></tbody></table></div>
			<footer id="band"><nav aria-label="Pagine"><ul><li><span>Precedente</span></li><li><a href="#" aria-current="page">1</a></li><li><a href="#">2</a></li><li><a href="#">Successiva</a></li></ul></nav></footer></section></main></body></html>`);
		const result = await page.evaluate(() => {
			const band = /** @type {HTMLElement} */ (document.getElementById("band")).getBoundingClientRect();
			const items = [...document.querySelectorAll("#band li")].map((item) => item.getBoundingClientRect());
			return { outside: items.some((item) => item.right > band.right + 0.5 || item.left < band.left - 0.5), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
		});
		expect(result, dir).toEqual({ outside: false, overflow: 0 });
	}
	await context.close();
});

test("table card: at 320px the table scrolls in its region and the page does not widen", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 320, height: 700 } });
	const page = await context.newPage();
	await setContent(page, `<html lang="en"><head><title>Narrow</title><style>${css}</style></head><body><main class="container">${card("striped")}</main></body></html>`);
	const result = await page.evaluate(() => {
		const scroller = /** @type {HTMLElement} */ (document.getElementById("scroller"));
		return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, scrolls: scroller.scrollWidth > scroller.clientWidth };
	});
	expect(result).toEqual({ overflow: 0, scrolls: true });
	await page.locator("#scroller").focus();
	await page.keyboard.press("ArrowRight");
	await expect(page.locator("#scroller")).toBeFocused();
	await context.close();
});

test("table card: a header inside the card is not the page's banner", async ({ page }) => {
	await setContent(page, `<html lang="en"><head><title>Banner</title><style>${css}</style></head><body>
		<header><nav aria-label="Product"><ul><li><a href="#" id="chrome-link">Overview</a></li></ul></nav></header>
		<main class="container"><section class="card"><header><nav aria-label="Table views"><ul><li><a href="#" id="card-link">All</a></li></ul></nav></header><table><tbody><tr><td>1</td></tr></tbody></table></section></main></body></html>`);
	const m = await page.evaluate(() => {
		const probe = document.createElement("i");
		probe.style.color = "var(--cirth-muted-color)";
		document.body.append(probe);
		return { muted: getComputedStyle(probe).color, chrome: getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("chrome-link"))).color, card: getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("card-link"))).color };
	});
	expect(m.chrome, "a page header's nav is still chrome").toBe(m.muted);
	expect(m.card).not.toBe(m.muted);
});

test(".numeric is scoped inside .cirth; a table cell outside it is the browser's", async ({ page }) => {
	await setContent(page, `<html lang="en"><head><title>Scoped</title><style>${read("cirth.scoped.css")}</style></head><body>
		<div class="cirth"><table><tbody><tr><td class="numeric" id="inside">3</td></tr></tbody></table></div>
		<table><tbody><tr><td class="numeric" id="outside">3</td></tr></tbody></table></body></html>`);
	const m = await page.evaluate(() => ["inside", "outside"].map((id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id))).textAlign));
	expect(m).toEqual(["end", "start"]);
});

test("the removed frame, gates, sticky modifier, controls modifier and sticky token are in no build", () => {
	for (const file of ["cirth.css", "cirth.scoped.css", "cirth.classless.css", "cirth.classless.scoped.css", "cirth.min.css"]) {
		const sheet = read(file);
		for (const name of [".table-frame", ".sortable", ".selectable", ".sticky-header", "table.controls", ".controls", "--cirth-table-sticky-inset"]) {
			expect(sheet, `${file} has no ${name}`).not.toContain(name);
		}
	}
	for (const file of ["cirth.classless.css", "cirth.classless.scoped.css"]) expect(read(file)).not.toContain(".numeric");
	for (const file of ["tokens/light.tokens.json", "tokens/dark.tokens.json"]) expect(read(file)).not.toContain("sticky-inset");
});
