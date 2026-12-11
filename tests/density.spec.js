const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { controlHeight, rowHeight, touchHeight } = require("./helpers/density");

// The density contract of specs/density-and-metrics.md, measured on one
// application screen: 14px text on a 20px line, 36px controls, 40px table
// rows, 20px badges and 32px navigation rows with a fine pointer; 44px
// targets and field text of at least 16px wherever any coarse pointer
// exists. Each size is a box the reader sees, so each is read from layout,
// never from the stylesheet. The default and the scoped builds alike.

const read = (/** @type {string} */ file) => fs.readFileSync(path.join(__dirname, "..", "dist", file), "utf8");

const builds = {
	default: { css: read("cirth.css"), scoped: false },
	scoped: { css: read("cirth.scoped.css"), scoped: true },
};

/** @typedef {{ css: string, scoped: boolean }} Build */

/**
 * A standards-mode document with the build's stylesheet and the markup in
 * its main container, inside the scope root for a scoped build.
 *
 * @param {Build} build
 * @param {string} markup
 * @param {string} [dir]
 */
const documentOf = (build, markup, dir = "ltr") =>
	`<html lang="en" dir="${dir}"><head><title>Density</title><style>${build.css}</style></head><body>${build.scoped ? '<div class="cirth">' : ""}<main class="container">${markup}</main>${build.scoped ? "</div>" : ""}</body></html>`;

const screen = `
	<nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a id="crumb" href="#">Workspace</a></li><li><a href="#" aria-current="page">Billing</a></li></ol></nav>
	<input id="search" type="search" aria-label="Search">
	<nav aria-label="Sections"><ul>
		<li><a id="bar-link" href="#">Overview</a></li>
		<li><a href="#">Activity</a></li>
		<li><details class="dropdown"><summary id="nav-trigger">More</summary><ul><li><a href="#">Export</a></li></ul></details></li>
	</ul></nav>
	<nav aria-label="View"><ul><li><a id="view-link" href="#">Grid</a></li><li><label id="nav-switch"><input type="checkbox" role="switch"> Live</label></li></ul></nav>
	<aside><nav aria-label="Pages"><ul><li><a id="stacked-first" href="#">Invoices</a></li><li><a id="stacked-second" href="#">Customers</a></li></ul></nav></aside>
	<details class="dropdown" open><summary id="trigger">Actions</summary><ul><li><a id="menu-row" href="#">Duplicate</a></li><li><a href="#">Archive</a></li></ul></details>
	<details><summary id="disclosure">Advanced</summary><p>Panel</p></details>
	<details><summary id="role-summary" role="button">Options</summary><p>Panel</p></details>
	<form>
		<label for="name">Name</label>
		<input id="name" type="text">
		<select id="select" aria-label="Plan"><option>Team</option></select>
		<button id="button" type="button">Save</button>
		<fieldset>
			<legend>Notify</legend>
			<label id="wrapped"><input id="wrapped-box" type="checkbox"> Email</label>
			<input id="sibling-box" type="checkbox"><label id="sibling" for="sibling-box">Text message</label>
			<div><input id="div-box" type="radio" name="r"><label id="div-wrapped" for="div-box">Daily</label></div>
			<label id="switch-label"><input type="checkbox" role="switch"> Digest</label>
			<input id="switch-box" type="checkbox" role="switch"><label id="switch-sibling" for="switch-box">Weekly</label>
		</fieldset>
		<fieldset>
			<legend>Channels</legend>
			<ul><li><label id="listed-1"><input type="checkbox"> Slack</label></li><li><label id="listed-2"><input type="checkbox"> Pager</label></li></ul>
		</fieldset>
		<fieldset class="segmented"><legend>Period</legend><label id="segment"><input type="radio" name="p" checked> Month</label><label><input type="radio" name="p"> Year</label></fieldset>
	</form>
	<table>
		<thead><tr><th scope="col" class="selection"><label><input type="checkbox"><span class="sr-only">Select all</span></label></th><th scope="col">Invoice</th><th scope="col">State</th></tr></thead>
		<tbody>
			<tr id="row-1"><td class="selection"><label id="select-1"><input type="checkbox"><span class="sr-only">Select INV-1</span></label></td><th scope="row"><a id="record-1" href="#">INV-1</a></th><td><span class="badge" id="badge">Paid</span></td></tr>
			<tr id="row-2"><td class="selection"><label id="select-2"><input type="checkbox"><span class="sr-only">Select INV-2</span></label></td><th scope="row"><a id="record-2" href="#">INV-2</a></th><td>Open</td></tr>
		</tbody>
	</table>
	<table>
		<tbody>
			<tr id="plain-row"><th scope="row">Viewer</th><td>Read only</td></tr>
			<tr id="switch-row"><th scope="row">Editor</th><td><label id="cell-switch"><input type="checkbox" role="switch"><span class="sr-only">Editors can publish</span></label></td></tr>
			<tr id="middle-row"><th scope="row">Reviewer</th><td>Comment</td></tr>
			<tr id="sibling-row"><th scope="row">Owner</th><td><input id="cell-box" type="checkbox"><label id="cell-label" for="cell-box">Publish</label></td></tr>
			<tr><th scope="row">Guest</th><td>None</td></tr>
		</tbody>
	</table>`;

/**
 * The border box of each element by id.
 *
 * @param {import("@playwright/test").Page} page
 * @param {string[]} ids
 */
const boxes = (page, ids) =>
	page.evaluate((list) => Object.fromEntries(list.map((id) => {
		const element = document.getElementById(id);
		if (!element) throw new Error(`#${id} is not in the screen`);
		const { top, bottom, left, right, height, width } = element.getBoundingClientRect();
		return [id, { top, bottom, left, right, height, width }];
	})), ids);

/**
 * The border box of the nearest ancestor of each element by id that
 * matches a selector.
 *
 * @param {import("@playwright/test").Page} page
 * @param {string[]} ids
 * @param {string} selector
 */
const containers = (page, ids, selector) =>
	page.evaluate(([list, match]) => Object.fromEntries(list.map((id) => {
		const element = document.getElementById(id)?.closest(match);
		if (!element) throw new Error(`#${id} has no ${match}`);
		const { top, bottom, height } = element.getBoundingClientRect();
		return [id, { top, bottom, height }];
	})), /** @type {[string[], string]} */ ([ids, selector]));

/**
 * The element a pointer at (x, y) reaches, by id of the nearest ancestor
 * that has one.
 *
 * @param {import("@playwright/test").Page} page
 * @param {number} x
 * @param {number} y
 */
const hit = (page, x, y) =>
	page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.closest("[id]")?.id ?? "", [x, y]);

// An open dropdown covers the page with its summary's backdrop, so a tap
// outside closes it: the hit tests run with it closed.
/** @param {import("@playwright/test").Page} page */
const closeMenu = (page) =>
	page.evaluate(() => { /** @type {HTMLDetailsElement} */ (document.querySelector("details.dropdown[open]")).open = false; });

/**
 * A page in its own context, closed whatever the test does.
 *
 * @template T
 * @param {import("@playwright/test").Browser} browser
 * @param {import("@playwright/test").BrowserContextOptions} options
 * @param {(page: import("@playwright/test").Page) => Promise<T>} run
 */
const inContext = async (browser, options, run) => {
	const context = await browser.newContext(options);
	try {
		return await run(await context.newPage());
	} finally {
		await context.close();
	}
};

/** @param {import("@playwright/test").Page} page */
const coarse = (page) => page.evaluate(() => matchMedia("(any-pointer: coarse)").matches);

for (const [name, build] of Object.entries(builds)) {
	test(`${name}, fine pointer: 14/20px text, 36px controls, 40px rows, 20px badges, 32px navigation rows`, async ({ page }) => {
		await setContent(page, documentOf(build, screen));
		expect(await coarse(page), "the default context has no coarse pointer").toBe(false);

		const text = await page.evaluate(() => {
			const style = getComputedStyle(/** @type {Element} */ (document.querySelector("main")));
			return { size: style.fontSize, line: Number.parseFloat(style.lineHeight) };
		});
		expect(text.size).toBe("14px");
		expect(text.line).toBeCloseTo(20, 1);

		const box = await boxes(page, ["name", "select", "button", "trigger", "nav-trigger", "disclosure", "role-summary", "row-1", "badge", "bar-link", "stacked-first", "stacked-second", "menu-row", "wrapped", "wrapped-box", "sibling", "div-wrapped", "switch-label", "switch-sibling", "listed-1", "listed-2", "select-1", "middle-row", "switch-row", "sibling-row", "cell-switch", "cell-label"]);
		for (const id of ["name", "select", "button", "trigger", "nav-trigger", "disclosure", "role-summary"]) {
			expect(box[id].height, `#${id} is a control`).toBeCloseTo(controlHeight, 0);
		}
		expect(box["row-1"].height, "a body row").toBeCloseTo(40, 0);
		expect(box.badge.height, "a badge").toBeCloseTo(20, 0);
		for (const id of ["bar-link", "stacked-first", "menu-row"]) {
			expect(box[id].height, `#${id} is a navigation row`).toBeCloseTo(rowHeight, 0);
		}
		expect(box["stacked-second"].top - box["stacked-first"].bottom, "stacked rows tile").toBeCloseTo(0, 0);

		// A 20px box around a 16px mark: the band is 2px on each side.
		const band = await page.evaluate(() => Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById("wrapped-box"))).borderTopWidth));
		expect(box["wrapped-box"].height, "the mark's box").toBeCloseTo(20, 1);
		expect(box["wrapped-box"].height - band * 2, "the visible mark").toBeCloseTo(16, 1);

		// A choice's label is a 24px target whatever wraps it (WCAG 2.5.8 by
		// size); options one per list item keep the options' step, their
		// lines 8px apart; the selection label fills its row.
		for (const id of ["wrapped", "sibling", "div-wrapped", "switch-label", "switch-sibling", "listed-1"]) {
			expect(box[id].height, `#${id} is a 24px target`).toBeGreaterThanOrEqual(24 - 0.5);
		}
		expect(box["listed-2"].top - box["listed-1"].bottom, "options in a list").toBeCloseTo(4, 0);
		expect(box["select-1"].height, "the selection label fills the row").toBeCloseTo(box["row-1"].height - 1, 0);
		expect(await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.getElementById("name"))).fontSize), "field text").toBe("14px");

		// A choice alone in a cell or a navigation item is still a 24px
		// target, and its row keeps the height of a row of text (a middle
		// row: the first and the last count half a shared edge less).
		// A bare checkbox before its label sits on the cell's own line, where
		// its middle alignment adds a fraction of a pixel in Firefox.
		expect(box["switch-row"].height, "#switch-row is a row of text").toBeCloseTo(box["middle-row"].height, 0);
		expect(box["sibling-row"].height, "#sibling-row is a row of text").toBeLessThanOrEqual(box["middle-row"].height + 1);
		for (const [id, row] of [["cell-switch", "switch-row"], ["cell-label", "sibling-row"]]) {
			expect(box[id].height, `#${id} is a 24px target`).toBeGreaterThanOrEqual(24 - 0.5);
			expect(box[id].top, `#${id} stays in its row`).toBeGreaterThanOrEqual(box[row].top - 0.5);
		}
		const items = await containers(page, ["view-link", "nav-switch"], "li");
		expect(items["nav-switch"].height, "a switch's item is a link's item").toBeCloseTo(items["view-link"].height, 0);
	});

	test(`${name}, fine pointer: a record link reaches no further than its text, a breadcrumb link no further than its 32px row`, async ({ page }) => {
		await setContent(page, documentOf(build, screen));
		await closeMenu(page);
		const box = await boxes(page, ["record-1", "crumb"]);
		for (const id of ["record-1", "crumb"]) {
			const x = box[id].left + box[id].width / 2;
			const y = (box[id].top + box[id].bottom) / 2;
			expect(await hit(page, x, y + 18), `18px under the centre of #${id}`).not.toBe(id);
		}
	});

	for (const width of [390, 320]) test(`${name}, any coarse pointer at ${width}px: 44px targets, field text of at least 16px, extended links that take no neighbour's tap`, async ({ browser }) => {
		await inContext(browser, { viewport: { width, height: 1600 }, hasTouch: true }, async (page) => {
			await setContent(page, documentOf(build, screen));
			test.skip(!(await coarse(page)), "this engine does not report a coarse pointer under touch emulation");

			const box = await boxes(page, ["name", "select", "button", "trigger", "nav-trigger", "disclosure", "role-summary", "row-1", "row-2", "bar-link", "stacked-first", "menu-row", "wrapped", "sibling", "div-wrapped", "switch-label", "switch-sibling", "listed-1", "listed-2", "segment", "select-1", "select-2", "record-1", "record-2", "crumb", "search", "middle-row", "switch-row", "sibling-row", "cell-switch", "cell-label"]);
			for (const id of ["name", "select", "button", "trigger", "nav-trigger", "disclosure", "role-summary", "bar-link", "stacked-first", "menu-row", "segment", "select-1"]) {
				expect(box[id].height, `#${id} is a touch target`).toBeGreaterThanOrEqual(touchHeight - 0.5);
			}
			for (const id of ["wrapped", "sibling", "div-wrapped", "switch-label", "switch-sibling", "listed-1"]) {
				expect(box[id].height, `#${id} is a touch row`).toBeGreaterThanOrEqual(touchHeight - 0.5);
			}
			expect(box["listed-2"].top - box["listed-1"].bottom, "options in a list tile").toBeCloseTo(0, 0);
			expect(box["row-1"].height, "a body row holds a 44px target").toBeGreaterThanOrEqual(touchHeight);

			// The summary's text sits in the middle of its 44px row.
			const summary = await page.evaluate(() => {
				const element = /** @type {Element} */ (document.getElementById("disclosure"));
				const range = document.createRange();
				range.selectNodeContents(element);
				const text = range.getBoundingClientRect();
				const box = element.getBoundingClientRect();
				return { text: (text.top + text.bottom) / 2, box: (box.top + box.bottom) / 2 };
			});
			expect(Math.abs(summary.text - summary.box), "the summary's text is centred").toBeLessThanOrEqual(1);

			// A choice alone in a cell is a 44px target inside its row, and the
			// row is a row of text.
			for (const [id, row] of [["cell-switch", "switch-row"], ["cell-label", "sibling-row"]]) {
				expect(box[row].height, `#${row} is a row of text`).toBeLessThanOrEqual(box["middle-row"].height + 1);
				expect(box[id].height, `#${id} is a touch target`).toBeGreaterThanOrEqual(touchHeight - 0.5);
				expect(box[id].top, `#${id} starts in its row`).toBeGreaterThanOrEqual(box[row].top - 0.5);
				expect(box[id].bottom, `#${id} ends in its row`).toBeLessThanOrEqual(box[row].bottom + 0.5);
			}
			const items = await containers(page, ["view-link", "nav-switch"], "li");
			expect(items["nav-switch"].height, "a switch's item is a link's item").toBeCloseTo(items["view-link"].height, 0);

			const size = await page.evaluate(() => Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById("name"))).fontSize));
			expect(size, "field text is never zoomed by iOS").toBeGreaterThanOrEqual(16);

			await closeMenu(page);

			// The record link reaches 18px above and below its centre, inside
			// its own row: the next row's link and the selection label keep
			// their own taps.
			const record = box["record-1"];
			const x = record.left + record.width / 2;
			const centre = (record.top + record.bottom) / 2;
			expect(await hit(page, x, centre - 18), "above the record link's text").toBe("record-1");
			expect(await hit(page, x, centre + 18), "under the record link's text").toBe("record-1");
			const next = box["record-2"];
			expect(await hit(page, next.left + next.width / 2, (next.top + next.bottom) / 2 - 18), "the next row's link keeps its own tap").toBe("record-2");
			expect(await hit(page, box["select-1"].left + 4, centre), "the selection label keeps its own tap").toBe("select-1");

			// A breadcrumb link is a 44px row, never over the field below it.
			const crumb = box.crumb;
			const crumbCentre = (crumb.top + crumb.bottom) / 2;
			expect(await hit(page, crumb.left + crumb.width / 2, crumbCentre + 18), "under the breadcrumb link's text").toBe("crumb");
			expect(await hit(page, box.search.left + 8, box.search.top + 2), "the field under the breadcrumb keeps its tap").toBe("search");
		});
	});
}

test("a hybrid device, a fine primary pointer and a coarse one besides, gets the touch sizes", async ({ browserName, playwright }) => {
	test.skip(browserName !== "chromium", "only Chromium can report a fine primary pointer with a coarse one available, through its Blink settings");
	// Blink's pointer types are a bit mask: 2 coarse, 4 fine.
	const browser = await playwright.chromium.launch({ args: ["--blink-settings=primaryPointerType=4,availablePointerTypes=6,primaryHoverType=2,availableHoverTypes=2"] });
	try {
		const page = await browser.newPage();
		await setContent(page, documentOf(builds.default, screen));
		const media = await page.evaluate(() => ({ fine: matchMedia("(pointer: fine)").matches, coarse: matchMedia("(any-pointer: coarse)").matches }));
		test.skip(!media.fine || !media.coarse, "this Chromium does not take the Blink pointer settings");
		const box = await boxes(page, ["name", "button", "bar-link", "wrapped"]);
		for (const id of ["name", "button", "bar-link", "wrapped"]) {
			expect(box[id].height, `#${id} is a touch target`).toBeGreaterThanOrEqual(touchHeight - 0.5);
		}
	} finally {
		await browser.close();
	}
});

// A stacked navigation is one control: scanned along its links, every
// pixel from the first row to the last belongs to a link, a nested list
// included, and the rows keep their pitch, in either direction (D18,
// specs/density-and-metrics.md).
for (const touch of [false, true]) for (const dir of ["ltr", "rtl"]) test(`a two-level stacked navigation has no space outside its links, ${dir}${touch ? ", under any coarse pointer" : ""}`, async ({ browser }) => {
	await inContext(browser, { viewport: { width: 390, height: 900 }, hasTouch: touch }, async (page) => {
		await setContent(page, documentOf(builds.default, `<aside><nav aria-label="Pages"><ul>
			<li><a href="#">Invoices</a></li>
			<li><a href="#">Customers</a><ul><li><a href="#">Active</a></li><li><a href="#">Archived</a></li></ul></li>
			<li><a href="#">Reports</a></li>
		</ul></nav></aside>`, dir));
		test.skip(touch && !(await coarse(page)), "this engine does not report a coarse pointer under touch emulation");
		const scan = await page.evaluate(() => {
			const links = [...document.querySelectorAll("aside nav a")].map((link) => link.getBoundingClientRect());
			const x = (links[0].left + links[0].right) / 2;
			const outside = [];
			for (let y = Math.ceil(links[0].top); y < Math.floor(links[links.length - 1].bottom); y++) {
				if (!document.elementFromPoint(x, y)?.closest("a")) outside.push(y);
			}
			return { outside, pitches: links.slice(1).map((box, i) => box.top - links[i].top) };
		});
		expect(scan.outside, "pixels that belong to no link").toEqual([]);
		for (const pitch of scan.pitches) expect(pitch).toBeCloseTo(touch ? touchHeight : rowHeight, 0);
	});
});

// The neighbours the extended targets could reach (specs/density-and-metrics.md,
// accessibility review of 2026-12-07): a page's navbar wrapped onto two
// rows, a field right above a breadcrumb, a trail wrapped onto several
// lines, a sort control above the first row, a table with no selection
// column and a compact one.
const neighbours = `
	<header><nav aria-label="Main">
		<ul><li><a id="bar-1" href="#">Atlas console</a></li><li><a id="bar-2" href="#">Workspace settings</a></li></ul>
		<ul><li><a id="bar-3" href="#">Overview</a></li><li><a id="bar-4" href="#">Deployment history</a></li></ul>
	</nav></header>
	<input id="above" type="search" aria-label="Search">
	<nav class="breadcrumb" aria-label="Breadcrumb"><ol>
		<li><a id="trail-1" href="#">Production workspace</a></li>
		<li><a id="trail-2" href="#">Deployments and releases</a></li>
		<li><a id="trail-3" href="#">checkout-api release history</a></li>
		<li><a href="#" aria-current="page">Release 4.19.0</a></li>
	</ol></nav>
	<table>
		<thead><tr><th scope="col"><button class="sort" type="button" id="sort">Invoice</button></th><th scope="col">State</th></tr></thead>
		<tbody>
			<tr><th scope="row"><a id="plain-1" href="#">INV-1</a></th><td>Paid</td></tr>
			<tr><th scope="row"><a id="plain-2" href="#">INV-2</a></th><td>Open</td></tr>
		</tbody>
	</table>
	<table class="compact">
		<thead><tr><th scope="col"><button class="sort" type="button" id="compact-sort">Invoice</button></th><th scope="col">State</th></tr></thead>
		<tbody>
			<tr><th scope="row"><a id="compact-1" href="#">INV-1</a></th><td>Paid</td></tr>
			<tr><th scope="row"><a id="compact-2" href="#">INV-2</a></th><td>Open</td></tr>
		</tbody>
	</table>`;

for (const width of [390, 320]) test(`any coarse pointer at ${width}px: every neighbour of an extended target keeps its own tap`, async ({ browser }) => {
	await inContext(browser, { viewport: { width, height: 900 }, hasTouch: true }, async (page) => {
		await setContent(page, documentOf(builds.default, neighbours));
		test.skip(!(await coarse(page)), "this engine does not report a coarse pointer under touch emulation");
		const bar = ["bar-1", "bar-2", "bar-3", "bar-4"];
		const trail = ["trail-1", "trail-2", "trail-3"];
		const box = await boxes(page, [...bar, ...trail, "above", "sort", "plain-1", "plain-2", "compact-sort", "compact-1", "compact-2"]);
		const centre = (/** @type {string} */ id) => box[id].left + Math.min(box[id].width / 2, 8);
		const middle = (/** @type {string} */ id) => (box[id].top + box[id].bottom) / 2;
		const rows = (/** @type {string[]} */ ids) => [...new Set(ids.map((id) => Math.round(box[id].top)))].sort((a, b) => a - b);

		// The navbar and the trail both wrap at these widths; each link is a
		// 44px target, its first and last pixels its own, so the rows tile
		// and never overlap. The field above the trail keeps its last pixel.
		for (const [name, ids] of /** @type {[string, string[]][]} */ ([["navbar", bar], ["trail", trail]])) {
			const tops = rows(ids);
			expect(tops.length, `the ${name} wraps`).toBeGreaterThanOrEqual(2);
			expect(tops[1] - tops[0], `a wrapped ${name}'s rows tile`).toBeGreaterThanOrEqual(touchHeight - 0.5);
			for (const id of ids) {
				expect(box[id].height, `#${id} is a touch target`).toBeGreaterThanOrEqual(touchHeight - 0.5);
				expect(await hit(page, centre(id), box[id].top + 1), `the top of #${id}`).toBe(id);
				expect(await hit(page, centre(id), box[id].bottom - 1), `the bottom of #${id}`).toBe(id);
			}
		}
		expect(await hit(page, box.above.left + 8, box.above.bottom - 1), "the field above the trail").toBe("above");

		// A sort control keeps its last pixel above the first row; a record
		// link reaches 21px above and below its centre in a 45px row; the
		// next row's link keeps its own.
		expect(await hit(page, box.sort.left + 8, box.sort.bottom - 1), "the sort control above the first row").toBe("sort");
		expect(await hit(page, centre("plain-1"), middle("plain-1") - 21), "above the record link's text").toBe("plain-1");
		expect(await hit(page, centre("plain-1"), middle("plain-1") + 21), "under the record link's text").toBe("plain-1");
		expect(await hit(page, centre("plain-2"), middle("plain-2") - 21), "the next row's link").toBe("plain-2");

		// A compact row is shorter than a target: the link's reach stops
		// inside its row, so the sort control and the next row keep their
		// taps.
		expect(await hit(page, box["compact-sort"].left + 8, box["compact-sort"].bottom - 1), "the compact sort control").toBe("compact-sort");
		expect(await hit(page, centre("compact-2"), middle("compact-2")), "the next compact row's link").toBe("compact-2");
		const compactRow = await page.evaluate(() => document.getElementById("compact-1")?.closest("tr")?.getBoundingClientRect().bottom ?? 0);
		expect(await hit(page, centre("compact-1"), compactRow + 1), "the first pixel of the next compact row").not.toBe("compact-1");
	});
});

// D16 (specs/density-and-metrics.md, decided 2026-12-10): a table's spare
// width goes first to the row head, up to 30% of the table, and the engine
// spreads the rest; a start-aligned cell after a numeric one keeps twice the
// cell's start padding, so the two edges do not read as one column.
const ledger = (/** @type {string} */ extra = "") => `<article><header><h2>Deployments</h2></header><table${extra}>
	<thead><tr><th scope="col">Service</th><th scope="col">Environment</th><th scope="col" class="numeric">Duration</th><th scope="col" id="after-head">Deployed</th><th scope="col" class="numeric">Errors</th><th scope="col" class="numeric" id="numeric-after">Retries</th></tr></thead>
	<tbody>
		<tr><th scope="row" id="row-head">billing</th><td>Production</td><td class="numeric">3 min 12 s</td><td id="after">Today, 10:42</td><td class="numeric">0</td><td class="numeric" id="numeric-cell">1</td></tr>
		<tr><th scope="row">search</th><td>Staging</td><td class="numeric" id="numeric-control-before">–</td><td id="after-control"><select aria-label="Channel"><option>Stable</option></select></td><td class="numeric">2</td><td class="numeric">0</td></tr>
	</tbody></table></article>`;

for (const [name, build] of Object.entries(builds)) {
	test(`${name}: the row head takes the spare width up to 30%, and a cell after a numeric one keeps twice the start padding (D16)`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await setContent(page, documentOf(build, ledger() + ledger(' class="compact"').replace(/id="([\w-]+)"/g, 'id="compact-$1"')));
		const m = await page.evaluate(() => {
			const style = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
			const start = (/** @type {string} */ id) => Number.parseFloat(style(id).paddingInlineStart);
			const end = (/** @type {string} */ id) => Number.parseFloat(style(id).paddingInlineEnd);
			const head = /** @type {Element} */ (document.getElementById("row-head"));
			return {
				share: head.getBoundingClientRect().width / /** @type {Element} */ (head.closest("table")).getBoundingClientRect().width,
				cell: end("after"),
				after: start("after"),
				afterHead: start("after-head"),
				numericAfter: start("numeric-after"),
				numericCell: start("numeric-cell"),
				control: start("after-control"),
				compactCell: end("compact-after"),
				compactAfter: start("compact-after"),
			};
		});
		expect(m.share, "the row head's share of a wide table").toBeCloseTo(0.3, 2);
		expect(m.after, "a cell after a numeric one").toBe(m.cell * 2);
		expect(m.afterHead, "and its column head").toBe(m.cell * 2);
		expect(m.numericAfter, "a numeric column after a numeric one keeps its padding").toBe(m.cell);
		expect(m.numericCell).toBe(m.cell);
		expect(m.control, "a control cell keeps its own padding").toBeLessThan(m.cell);
		expect(m.compactAfter, "a compact table doubles its own padding").toBe(m.compactCell * 2);
	});
}

// A percentage column takes exactly its share unless its content cannot
// break narrower: a long name wraps within its 30% and the values keep one
// line each; in a region that scrolls, where every cell keeps one line, the
// name keeps its width.
for (const scrolling of [false, true]) {
	test(`a long row head ${scrolling ? "in a scrolling region keeps its line" : "wraps within its 30%"}, and the values keep one line each (D16)`, async ({ page }) => {
		await page.setViewportSize({ width: 1024, height: 900 });
		const table = ledger().replace(">billing<", '><a href="#">checkout-api-gateway-eu-west-reconciliation-worker</a><');
		await setContent(page, documentOf(builds.default, scrolling ? table.replace("<table>", '<div class="overflow-auto" tabindex="0" role="region" aria-label="Deployments"><table>').replace("</table>", "</table></div>") : table));
		const m = await page.evaluate(() => {
			const head = /** @type {HTMLElement} */ (document.getElementById("row-head"));
			const text = /** @type {Node} */ (head.querySelector("a")?.firstChild ?? head.firstChild);
			const range = document.createRange();
			range.selectNodeContents(text);
			const tops = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
			const values = [...head.closest("tr")?.querySelectorAll("td") ?? []].map((cell) => {
				const inner = document.createRange();
				inner.selectNodeContents(cell);
				return new Set([...inner.getClientRects()].map((rect) => Math.round(rect.top))).size;
			});
			return { tops, values, share: head.getBoundingClientRect().width / /** @type {Element} */ (head.closest("table")).getBoundingClientRect().width };
		});
		expect(new Set(m.values), "every value on one line").toEqual(new Set([1]));
		if (scrolling) {
			expect(m.tops, "the name keeps one line").toBe(1);
			expect(m.share).toBeGreaterThan(0.3);
		} else {
			expect(m.share).toBeCloseTo(0.3, 2);
			expect(m.tops, "the name wraps within its 30%").toBeGreaterThan(1);
		}
	});
}
