const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// .table-frame (specs/framed-data-tables.md): an opt-in frame around one
// scrolling table, with bands for a title, a GET form and a pager. A plain
// table is untouched; nothing is clipped, so the corners are drawn by the
// corner cells.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`table-frame.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");

const rows = `<tbody><tr><th scope="row">billing-worker</th><td><code>eu-central-1</code></td><td class="numeric">4m 12s</td></tr><tr><th scope="row">auth-gateway</th><td><code>us-east-2</code></td><td class="numeric">12m 03s</td></tr></tbody>`;
const head = `<thead><tr><th scope="col">Service</th><th scope="col">Region</th><th scope="col" class="numeric">Duration</th></tr></thead>`;

const markup = `
	<div class="overflow-auto" tabindex="0" role="region" aria-label="Plain"><table id="plain">${head}${rows}</table></div>
	<p id="before">Every release of the last seven days.</p>
	<div class="table-frame" id="framed">
		<template><p>Never rendered</p></template>
		<div id="title-band"><h2 id="deployments">Deployments</h2><p>Newest first.</p></div>
		<form method="get" class="actions" id="filter-band" aria-label="Filter deployments">
			<label for="state">State</label>
			<select id="state" name="state"><option value="">All states</option><option value="live" selected>Live</option></select>
			<button type="submit" class="secondary">Filter</button>
		</form>
		<div class="overflow-auto" tabindex="0" role="region" aria-labelledby="deployments" id="scroller"><table aria-labelledby="deployments" class="striped" id="table">${head}${rows}</table></div>
		<div id="pager-band"><nav aria-label="Deployments pages"><ul><li><a href="#" aria-current="page">1</a></li><li><a href="#">2</a></li><li><a href="#">Next</a></li></ul></nav></div>
		<script>/* stepped over */</script>
	</div>
	<div class="table-frame" id="bare"><div class="overflow-auto" tabindex="0" role="region" aria-label="Bare"><table>${head}${rows}</table></div></div>
	<header><nav aria-label="Product"><ul><li><a href="#" id="chrome-link">Overview</a></li></ul></nav></header>
	<div class="table-frame"><header><nav aria-label="Table views"><ul><li><a href="#" id="frame-link">All</a></li></ul></nav></header><div class="overflow-auto" tabindex="0" role="region" aria-label="Views"><table>${head}${rows}</table></div></div>`;

/** @param {import("@playwright/test").Page} page @param {string} [style] */
const render = (page, style = css) => setContent(page, `<html lang="en"><head><title>Framed tables</title><style>${style}</style></head><body><main class="container">${markup}</main></body></html>`);

test("table-frame: a plain table has no frame, and its heads and row heads read in order", async ({ page }) => {
	await render(page);
	const plain = await page.evaluate(() => {
		const probe = document.createElement("i");
		document.body.append(probe);
		/** @param {string} name */
		const role = (name) => {
			probe.style.color = `var(${name})`;
			return getComputedStyle(probe).color;
		};
		const th = getComputedStyle(/** @type {HTMLElement} */ (document.querySelector("#plain thead th")));
		const rowHead = getComputedStyle(/** @type {HTMLElement} */ (document.querySelector("#plain tbody th")));
		const cell = getComputedStyle(/** @type {HTMLElement} */ (document.querySelector("#plain tbody td")));
		const numeric = /** @type {HTMLElement} */ (document.querySelector("#plain td.numeric"));
		const last = /** @type {HTMLElement} */ (document.querySelector("#plain tbody tr:last-child td"));
		return {
			frame: { fill: th.backgroundColor, align: getComputedStyle(numeric).textAlign, lastRule: getComputedStyle(last).borderBottomWidth, radius: th.borderTopLeftRadius },
			head: { weight: th.fontWeight, colour: th.color, rule: th.borderBottomColor },
			rowHead: { weight: rowHead.fontWeight, colour: rowHead.color },
			cell: { weight: cell.fontWeight, rule: cell.borderBottomColor },
			roles: { muted: role("--cirth-muted-color"), strong: role("--cirth-ink-strong"), container: role("--cirth-card-border-color"), rows: role("--cirth-table-border-color") },
		};
	});
	// No frame outside .table-frame, and .numeric only inside it.
	expect(plain.frame).toEqual({ fill: "rgba(0, 0, 0, 0)", align: "start", lastRule: "1px", radius: "0px" });
	// Heads: muted, semibold, closed by the container edge; row heads: the
	// strong ink at the medium weight; values: the body weight on the row rule
	// (specs/framed-data-tables.md, revision 2026-11-12).
	expect(plain.head).toEqual({ weight: "600", colour: plain.roles.muted, rule: plain.roles.container });
	expect(plain.rowHead).toEqual({ weight: "500", colour: plain.roles.strong });
	expect(plain.cell).toEqual({ weight: "400", rule: plain.roles.rows });
});

// The toolbar (revision 2026-11-12): a band holding a search beside a title
// puts them on one line, the filter at its own width at the end; the pager
// band states the position beside the nav; both wrap inside the frame.
const toolbar = `<div class="table-frame" id="tb">
	<div id="tb-title"><hgroup><h3 id="tb-name">Deployments</h3><p id="tb-sub">Every release of the last seven days.</p></hgroup>
	<search id="tb-search"><form method="get"><label for="tb-state" id="tb-label">State</label><div class="group" id="tb-group"><select id="tb-state" name="state"><option value="">All states</option><option value="live">Live</option></select><button type="submit" class="secondary" id="tb-button">Filter</button></div></form></search></div>
	<div class="overflow-auto" tabindex="0" role="region" aria-labelledby="tb-name"><table aria-labelledby="tb-name">${head}${rows}</table></div>
	<div id="tb-pager"><p id="tb-position">Page 1 of 2</p><nav aria-label="Deployments pages"><ul><li><a href="?page=1" aria-current="page">1</a></li><li><a href="?page=2">2</a></li><li><a href="?page=2" id="tb-next">Next</a></li></ul></nav></div>
</div>
<div class="table-frame"><div class="row" id="tb-row"><p>Own layout</p><search><form><label for="tb-q">Search</label><input id="tb-q" name="q"></form></search></div><div class="overflow-auto" tabindex="0" role="region" aria-label="Own"><table>${head}${rows}</table></div></div>`;

test("table-frame: a dialog inside a band keeps its own layout, and a row head in a scrolling table keeps 10rem", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 390, height: 900 } });
	const page = await context.newPage();
	await setContent(page, `<html lang="en"><head><title>Band overlay</title><style>${css}</style></head><body><main class="container">
		<div class="table-frame"><div><hgroup><h3 id="ov-name">Deployments</h3><p>Context.</p></hgroup><div class="actions"><button type="button" id="ov-open">Delete</button><dialog id="ov-dialog"><article><h2 id="ov-title">Delete the deployment?</h2><form method="dialog" id="ov-form"><label for="ov-reason">Reason</label><div class="group" id="ov-group"><input id="ov-reason" name="reason"><button>Delete</button></div></form></article></dialog></div></div>
		<div class="overflow-auto" tabindex="0" role="region" aria-labelledby="ov-name"><table aria-labelledby="ov-name"><thead><tr><th scope="col">Service</th><th scope="col">Region</th><th scope="col">Version</th><th scope="col">Duration</th></tr></thead><tbody><tr><th scope="row" id="ov-row">checkout-api</th><td>eu-west</td><td>4.18.2</td><td>3 min 12 s</td></tr></tbody></table></div></div>
	</main></body></html>`);
	await page.locator("#ov-dialog").evaluate((dialog) => /** @type {HTMLDialogElement} */ (dialog).showModal());
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
		// The row head's own lines: the line boxes of its text.
		const range = document.createRange();
		range.selectNodeContents(/** @type {HTMLElement} */ (document.getElementById("ov-row")));
		const lines = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
		return { form: style("ov-form").display, title: style("ov-title").fontSize, group: box("ov-group").width, form_width: box("ov-form").width, row: box("ov-row").width, lines };
	});
	expect(m.form, "the dialog's form is not laid out as a band's").toBe("block");
	expect(m.title, "the dialog's heading keeps its size").not.toBe("18px");
	expect(Math.round(m.group), "the dialog's group still fills its form").toBe(Math.round(m.form_width));
	expect(m.row).toBeGreaterThanOrEqual(160);
	expect(m.lines, "checkout-api on one line").toBe(1);
	await context.close();
});

for (const [width, dir] of /** @type {const} */ ([[1280, "ltr"], [1280, "rtl"], [390, "ltr"], [320, "ltr"]])) {
	test(`table-frame (${width}px, ${dir}): the title and the filter share a band, the filter at its own width, the pager states the position`, async ({ browser }) => {
		const context = await browser.newContext({ viewport: { width, height: 900 } });
		const page = await context.newPage();
		await setContent(page, `<html lang="en" dir="${dir}"><head><title>Toolbar</title><style>${css}</style></head><body><main class="container">${toolbar}</main></body></html>`);
		const m = await page.evaluate(() => {
			const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
			const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
			const probe = document.createElement("i");
			document.body.append(probe);
			probe.style.color = "var(--cirth-muted-color)";
			const muted = getComputedStyle(probe).color;
			const band = box("tb-title");
			return {
				band: { width: band.width, height: band.height, left: band.left, right: band.right },
				name: box("tb-name"),
				search: box("tb-search"),
				group: box("tb-group"),
				label: box("tb-label"),
				select: box("tb-state"),
				button: box("tb-button"),
				pager: box("tb-pager"),
				position: box("tb-position"),
				next: box("tb-next"),
				frame: box("tb"),
				sizes: { title: style("tb-name").fontSize, sub: style("tb-sub").fontSize, position: style("tb-position").fontSize },
				colours: { sub: style("tb-sub").color, position: style("tb-position").color, muted },
				ownLayout: style("tb-row").display === "flex" && style("tb-row").justifyContent !== "space-between",
				scrollWidth: document.documentElement.scrollWidth,
			};
		});
		const rtl = dir === "rtl";
		expect(m.sizes).toEqual({ title: "18px", sub: "14px", position: "14px" });
		expect(m.colours.sub).toBe(m.colours.muted);
		expect(m.colours.position).toBe(m.colours.muted);
		// The group is as wide as its select and button, not the band.
		expect(m.group.width).toBeLessThanOrEqual(m.band.width - 32);
		if (width >= 1000) expect(m.group.width).toBeLessThan(m.band.width * 0.4);
		expect(Math.round(m.group.width)).toBe(Math.round(m.select.width + m.button.width));
		// The label sits beside its control when the band has room.
		if (width >= 390) expect(Math.abs(m.label.top + m.label.height / 2 - (m.select.top + m.select.height / 2))).toBeLessThanOrEqual(2);
		if (width >= 1000) {
			// One line: the search at the band's end, centred on the title block.
			expect(m.search.top).toBeLessThan(m.name.bottom);
			if (rtl) expect(m.search.left - m.band.left).toBeCloseTo(16, 0);
			else expect(m.band.right - m.search.right).toBeCloseTo(16, 0);
			expect(m.position.top).toBeLessThan(m.next.bottom);
		}
		// Controls keep their targets; nothing leaves the frame or widens the page.
		expect(m.select.height).toBeGreaterThanOrEqual(44);
		expect(m.next.height).toBeGreaterThanOrEqual(40);
		for (const part of [m.search, m.pager]) {
			expect(part.left).toBeGreaterThanOrEqual(m.frame.left - 0.5);
			expect(part.right).toBeLessThanOrEqual(m.frame.right + 0.5);
		}
		expect(m.scrollWidth).toBeLessThanOrEqual(width);
		expect(m.ownLayout, "a band that is a .row keeps its own layout").toBe(true);
		await context.close();
	});
}

test("table-frame: bands, separators, header surface, corners and numeric cells", async ({ page }) => {
	await render(page);
	const frame = await page.evaluate(() => {
		const probe = document.createElement("i");
		document.body.append(probe);
		/** @param {string} name */
		const role = (name) => {
			probe.style.color = `var(${name})`;
			return getComputedStyle(probe).color;
		};
		const style = (/** @type {string} */ selector) => getComputedStyle(/** @type {Element} */ (document.querySelector(selector)));
		const result = {
			frame: [style("#framed").borderTopWidth, style("#framed").borderTopLeftRadius, style("#framed").overflow, style("#framed").boxShadow],
			step: /** @type {HTMLElement} */ (document.getElementById("framed")).getBoundingClientRect().top - /** @type {HTMLElement} */ (document.getElementById("before")).getBoundingClientRect().bottom,
			titleBand: [style("#title-band").paddingTop, style("#title-band").paddingLeft, style("#title-band").borderTopWidth],
			filterBand: [style("#filter-band").borderTopWidth, style("#filter-band").marginTop, style("#filter-band > select").marginTop],
			scroller: [style("#scroller").borderTopWidth, style("#scroller").marginTop, style("#scroller").borderTopLeftRadius],
			pagerBand: style("#pager-band").borderTopWidth,
			pagerHeight: /** @type {HTMLElement} */ (document.getElementById("pager-band")).getBoundingClientRect().height,
			headFill: style("#table thead th").backgroundColor,
			recessed: role("--cirth-surface-recessed"),
			lastRule: style("#table tbody tr:last-child td").borderBottomWidth,
			numeric: [style("#table td.numeric").textAlign, style("#table td.numeric").whiteSpace, style("#table th.numeric").textAlign],
			stripe: style("#table tbody tr:first-child td").backgroundColor,
			codeCell: /** @type {HTMLElement} */ (document.querySelector("#table td:has(code)")).getBoundingClientRect().width,
			// No band: the scroller is on both edges, the corner cells round.
			bareCorners: [style("#bare thead th:first-child").borderTopLeftRadius, style("#bare thead th:last-child").borderTopRightRadius, style("#bare tbody tr:last-child th").borderBottomLeftRadius, style("#bare tbody tr:last-child td:last-child").borderBottomRightRadius],
			// With bands above and below, no cell is on a corner.
			bandedCorners: [style("#table thead th:first-child").borderTopLeftRadius, style("#table tbody tr:last-child th").borderBottomLeftRadius],
			chrome: style("#chrome-link").color,
			inFrame: style("#frame-link").color,
			muted: role("--cirth-muted-color"),
		};
		probe.remove();
		return result;
	});
	expect(frame.frame).toEqual(["1px", "9px", "visible", "none"]);
	expect(frame.step, "a block of the flow after a paragraph").toBeCloseTo(16, 0);
	// The first rendered child has no rule above it; the template before it is stepped over.
	expect(frame.titleBand).toEqual(["12px", "16px", "0px"]);
	// A band that is a line of actions keeps its own layout: no flow margin inside it.
	expect(frame.filterBand).toEqual(["1px", "0px", "0px"]);
	expect(frame.scroller).toEqual(["1px", "0px", "0px"]);
	expect(frame.pagerBand).toBe("1px");
	expect(frame.pagerHeight).toBeLessThanOrEqual(64);
	expect(frame.headFill).toBe(frame.recessed);
	expect(frame.lastRule).toBe("0px");
	expect(frame.numeric).toEqual(["end", "nowrap", "end"]);
	expect(frame.stripe, "striped rows keep their stripe").not.toBe("rgba(0, 0, 0, 0)");
	expect(frame.codeCell, "the code-cell minimum still applies").toBeGreaterThanOrEqual(136);
	for (const corner of frame.bareCorners) expect(corner).toBe("8px");
	expect(frame.bandedCorners).toEqual(["0px", "0px"]);
	expect(frame.chrome, "a page header's nav is still chrome").toBe(frame.muted);
	expect(frame.inFrame, "a header inside the frame is not the page's banner").not.toBe(frame.muted);
});

test("table-frame: at 320px the table scrolls in its region and the page does not widen", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 320, height: 700 } });
	const page = await context.newPage();
	await render(page);
	const result = await page.evaluate(() => {
		const scroller = /** @type {HTMLElement} */ (document.getElementById("scroller"));
		return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, scrolls: scroller.scrollWidth > scroller.clientWidth };
	});
	expect(result.overflow).toBe(0);
	expect(result.scrolls).toBe(true);
	await page.locator("#scroller").focus();
	await page.keyboard.press("ArrowRight");
	await expect(page.locator("#scroller")).toBeFocused();
	await context.close();
});

test("table-frame is a class, so the classless builds have none", () => {
	expect(read("cirth.classless.css")).not.toContain(".table-frame");
	expect(read("cirth.classless.css")).not.toContain(".numeric");
	expect(read("cirth.classless.scoped.css")).not.toContain(".table-frame");
});

/** @param {string} opening */
const cornerTable = (opening) => `<div class="table-frame"><div class="overflow-auto" tabindex="0" role="region" aria-label="Corners"><table>${opening}<thead><tr><th scope="col">Invoice</th><th scope="col" class="numeric">Amount</th></tr></thead><tbody><tr><th scope="row">INV-1</th><td class="numeric">12</td></tr></tbody></table></div></div>`;

test("table-frame: the first row group rounds its corners after a colgroup, not after a caption; corners follow RTL", async ({ page }) => {
	for (const dir of ["ltr", "rtl"]) {
		await setContent(page, `<html lang="en" dir="${dir}"><head><title>Corners</title><style>${css}</style></head><body><main class="container">
			<div id="colgroup">${cornerTable('<colgroup><col><col></colgroup>')}</div>
			<div id="caption">${cornerTable("<caption>Invoices</caption>")}</div>
			<div id="plain">${cornerTable("")}</div></main></body></html>`);
		const corners = await page.evaluate(() =>
			Object.fromEntries(["colgroup", "caption", "plain"].map((id) => {
				const first = getComputedStyle(/** @type {Element} */ (document.querySelector(`#${id} thead th:first-child`)));
				const caption = document.querySelector(`#${id} caption`);
				return [id, { left: first.borderTopLeftRadius, right: first.borderTopRightRadius, captionPadding: caption ? getComputedStyle(caption).paddingTop : null }];
			})),
		);
		const start = dir === "ltr" ? "left" : "right";
		const end = dir === "ltr" ? "right" : "left";
		expect(corners.plain[start], `${dir} plain`).toBe("8px");
		expect(corners.plain[end], `${dir} plain`).toBe("0px");
		expect(corners.colgroup[start], `${dir}: a colgroup does not move the corner`).toBe("8px");
		expect(corners.caption[start], `${dir}: a caption is the top edge`).toBe("0px");
		expect(corners.caption.captionPadding).toBe("12px");
	}
});

test("table-frame: a pager band wraps at 320px under text spacing, inside its band", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 320, height: 800 } });
	const page = await context.newPage();
	for (const dir of ["ltr", "rtl"]) {
		await setContent(page, `<html lang="it" dir="${dir}"><head><title>Pager</title><style>${css}</style><style>* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }</style></head><body><main class="container">
			<div class="table-frame"><div class="overflow-auto" tabindex="0" role="region" aria-label="Rows"><table><tbody><tr><td>1</td></tr></tbody></table></div>
			<div id="band"><nav aria-label="Pagine"><ul><li><span>Precedente</span></li><li><a href="#" aria-current="page">1</a></li><li><a href="#">2</a></li><li><a href="#">Successiva</a></li></ul></nav></div></div></main></body></html>`);
		const result = await page.evaluate(() => {
			const band = /** @type {HTMLElement} */ (document.getElementById("band")).getBoundingClientRect();
			const items = [...document.querySelectorAll("#band li")].map((item) => item.getBoundingClientRect());
			return { outside: items.some((item) => item.right > band.right + 0.5 || item.left < band.left - 0.5), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
		});
		expect(result, dir).toEqual({ outside: false, overflow: 0 });
	}
	await context.close();
});

test("table-frame: scoped inside .cirth only; controls keep their cell padding inside the frame", async ({ page }) => {
	const scoped = read("cirth.scoped.css");
	await setContent(page, `<html lang="en"><head><title>Scoped</title><style>${scoped}</style></head><body>
		<div class="cirth"><div class="table-frame" id="inside"><div class="overflow-auto" tabindex="0" role="region" aria-label="In"><table class="controls"><tbody><tr><td id="control-cell"><input aria-label="Quantity" value="2"></td><td class="numeric" id="number">3</td></tr></tbody></table></div></div></div>
		<div class="table-frame" id="outside"><table><tbody><tr><td class="numeric" id="outside-number">3</td></tr></tbody></table></div></body></html>`);
	const result = await page.evaluate(() => {
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		return { inside: style("inside").borderTopWidth, cell: style("control-cell").paddingTop, number: style("number").textAlign, outside: style("outside").borderTopWidth, outsideNumber: style("outside-number").textAlign };
	});
	expect(result).toEqual({ inside: "1px", cell: "4px", number: "end", outside: "0px", outsideNumber: "start" });
});

test("table-frame: the frame paints the raised level, so its recessed header reads on any surface, a recessed stage included", async ({ page }) => {
	await setContent(page, `<html lang="en"><head><title>Surfaces</title><style>${css}</style></head><body><main class="container">
		<div style="background: var(--cirth-surface-recessed); --cirth-surface: var(--cirth-surface-recessed); padding: 16px">${cornerTable("")}</div></main></body></html>`);
	const result = await page.evaluate(() => {
		const probe = document.createElement("i");
		document.body.append(probe);
		/** @param {string} name */
		const role = (name) => {
			probe.style.color = `var(${name})`;
			return getComputedStyle(probe).color;
		};
		return {
			frame: getComputedStyle(/** @type {Element} */ (document.querySelector(".table-frame"))).backgroundColor,
			head: getComputedStyle(/** @type {Element} */ (document.querySelector("thead th"))).backgroundColor,
			raised: role("--cirth-surface-raised"),
			recessed: role("--cirth-surface-recessed"),
		};
	});
	expect(result.frame).toBe(result.raised);
	expect(result.head).toBe(result.recessed);
	expect(result.head).not.toBe(result.frame);
});
