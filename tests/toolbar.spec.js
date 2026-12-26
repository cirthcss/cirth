const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const postcss = require("postcss");
const { setContent } = require("./helpers/render");
const { controlHeight } = require("./helpers/density");

// .toolbar (specs/action-bar.md, reduced by
// specs/native-defaults-and-api-reduction.md, revised by
// specs/application-layout.md): two groups, the first at the inline start
// and the second at the end, each at its own width, wrapping as units, a
// wrapped group at the start of its line. It is layout only: no padding, surface, role or keyboard model,
// and nothing inside a group, so a form keeps its own layout and a select
// its own width.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`toolbar.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");

/** @param {string} [option] */
const filter = (option = "All states") => `<form method="get" id="start"><div class="group" id="group"><label for="state" class="sr-only">State</label><select name="state" id="state"><option value="">${option}</option><option value="live">Live</option></select><button type="submit" class="secondary" id="apply">Filter</button></div></form>`;
const commands = `<div class="actions" id="end"><button type="button" id="create">Create record</button><a href="?export=csv" id="export">Export</a></div>`;
const longOption = "Every state of the record, including the archived and the deleted ones";

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} markup
 * @param {{ dir?: string, extra?: string, style?: string }} [options]
 */
const render = (page, markup, { dir = "ltr", extra = "", style = css } = {}) =>
	setContent(page, `<html lang="en" dir="${dir}"><head><title>Toolbar</title><style>${style}</style>${extra}</head><body><main class="container">${markup}</main></body></html>`);

const measure = () => {
	const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
	const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
	const bar = box("bar");
	const parts = [...document.querySelectorAll("#bar *")].filter((element) => element.getClientRects().length > 0 && !element.closest(".sr-only")).map((element) => element.getBoundingClientRect());
	return {
		bar,
		start: box("start"),
		end: box("end"),
		state: box("state"),
		apply: box("apply"),
		create: box("create"),
		inside: parts.every((r) => r.left >= bar.left - 0.5 && r.right <= bar.right + 0.5),
		barStyle: { padding: style("bar").padding, border: style("bar").borderTopWidth, background: style("bar").backgroundColor, role: /** @type {HTMLElement} */ (document.getElementById("bar")).getAttribute("role") },
		margins: [style("start").marginTop, style("end").marginTop],
		stateFits: /** @type {HTMLSelectElement} */ (document.getElementById("state")).scrollWidth <= /** @type {HTMLSelectElement} */ (document.getElementById("state")).clientWidth + 1,
		overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
	};
};

for (const [width, dir] of /** @type {const} */ ([[1280, "ltr"], [1280, "rtl"], [390, "ltr"], [320, "ltr"], [320, "rtl"]])) {
	test(`toolbar (${width}px, ${dir}): the first group at the start, the second at the end, each at its own width`, async ({ browser }) => {
		const context = await browser.newContext({ viewport: { width, height: 900 } });
		const page = await context.newPage();
		await render(page, `<p>Records follow.</p><div class="toolbar" id="bar">${filter()}${commands}</div>`, { dir });
		const m = await page.evaluate(measure);
		const rtl = dir === "rtl";
		const startEdge = (/** @type {DOMRect} */ r) => (rtl ? m.bar.right - r.right : r.left - m.bar.left);
		const endEdge = (/** @type {DOMRect} */ r) => (rtl ? r.left - m.bar.left : m.bar.right - r.right);
		expect(startEdge(m.start)).toBeCloseTo(0, 0);
		const sameLine = Math.abs(m.start.top + m.start.height / 2 - (m.end.top + m.end.height / 2)) <= 1;
		// On one line the second group ends it; wrapped, a group alone on its
		// line starts it, as the first does (specs/application-layout.md).
		expect(sameLine ? endEdge(m.end) : startEdge(m.end)).toBeCloseTo(0, 0);
		if (width >= 1000) {
			// One line: both groups share it, neither fills it.
			expect(sameLine).toBe(true);
			expect(m.start.width).toBeLessThan(m.bar.width * 0.5);
		} else if (!sameLine) {
			// Wrapped as units: the end group on its own line, at its start.
			// At application density both may still share a line at 390px.
			expect(m.end.top).toBeGreaterThanOrEqual(m.start.bottom - 0.5);
		}
		expect(m.inside, "no group or control leaves the bar").toBe(true);
		expect(m.overflow).toBe(0);
		expect(m.state.height).toBeGreaterThanOrEqual(controlHeight);
		expect(m.apply.height).toBeGreaterThanOrEqual(controlHeight);
		expect(m.stateFits, "the select shows its whole value").toBe(true);
		// Layout only, and the bar is a block of the flow: the groups carry no margin.
		expect(m.barStyle).toEqual({ padding: "0px", border: "0px", background: "rgba(0, 0, 0, 0)", role: null });
		expect(m.margins).toEqual(["0px", "0px"]);
		await context.close();
	});
}

test("toolbar: a group keeps its own layout; a form in its normal flow stacks its label over its field", async ({ page }) => {
	await render(page, `<div class="toolbar" id="bar"><form method="get" id="start"><label for="q" id="label">Find records</label><input type="search" id="q" name="q"></form>${commands}</div>`);
	const m = await page.evaluate(() => {
		const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		return { form: style("start").display, below: box("q").top >= box("label").bottom - 0.5, label: style("label").display, field: [box("q").width, box("start").width] };
	});
	expect(m.form).toBe("block");
	expect(m.label).toBe("block");
	expect(m.below, "the field sits under its label").toBe(true);
	expect(Math.round(m.field[0])).toBe(Math.round(m.field[1]));
});

test("toolbar: one group stays at the start, an unrendered first child takes no slot", async ({ page }) => {
	await render(page, `
		<div class="toolbar" id="one"><div class="actions" id="only"><button type="button">Create</button></div></div>
		<div class="toolbar" id="skip"><template><p>never</p></template><p hidden>Hidden</p><div class="actions" id="first"><button type="button">Back</button></div><div class="actions" id="second"><button type="button">Next</button></div></div>
		<div class="toolbar" id="none"><p hidden>Hidden</p></div>`);
	const m = await page.evaluate(() => {
		const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
		return { one: box("one"), only: box("only"), skip: box("skip"), first: box("first"), second: box("second"), none: box("none").height };
	});
	expect(m.only.left - m.one.left).toBeCloseTo(0, 0);
	expect(m.first.left - m.skip.left).toBeCloseTo(0, 0);
	expect(m.skip.right - m.second.right).toBeCloseTo(0, 0);
	expect(m.none, "a bar of hidden groups takes no height").toBe(0);
});

test("toolbar: Tab follows the document order, in RTL and wrapped", async ({ browser }) => {
	for (const [width, dir] of /** @type {const} */ ([[1280, "rtl"], [320, "ltr"]])) {
		const context = await browser.newContext({ viewport: { width, height: 900 } });
		const page = await context.newPage();
		await render(page, `<div class="toolbar" id="bar">${filter()}${commands}</div><p><a href="#" id="after">After</a> <input aria-label="After" id="after-field"></p>`, { dir });
		await page.locator("#state").focus();
		// WebKit, like Safari by default, leaves buttons and links out of the
		// Tab order, so the visited sequence is compared with the DOM order
		// rather than with a fixed list.
		/** @type {string[]} */
		const visited = [];
		for (let step = 0; step < 6; step++) {
			const id = await page.evaluate(() => document.activeElement?.id ?? "");
			if (!id || visited.includes(id)) break;
			visited.push(id);
			await page.keyboard.press("Tab");
		}
		const forward = await page.evaluate((ids) => {
			const nodes = ids.filter(Boolean).map((id) => /** @type {Element} */ (document.getElementById(id)));
			return nodes.every((node, i) => i === 0 || Boolean(nodes[i - 1].compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING));
		}, visited);
		expect(visited[0]).toBe("state");
		expect(forward, `${dir} ${width}: ${visited.join(" → ")}`).toBe(true);
		await context.close();
	}
});

test("toolbar: a select too long for its line is the group's, not the bar's: the bar narrows, clips and widens nothing", async ({ browser }) => {
	const select = () => {
		const element = /** @type {HTMLElement} */ (document.getElementById("state"));
		const style = getComputedStyle(element);
		return { select: { overflow: style.overflowX, min: style.minInlineSize, max: style.maxInlineSize }, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
	};
	for (const width of [1280, 320]) {
		const context = await browser.newContext({ viewport: { width, height: 900 } });
		const page = await context.newPage();
		// The same group with an option longer than a phone's line, alone and
		// in a bar. Every engine truncates such a value in its own select box;
		// that is the form's content to revise, not the bar's to hide.
		await render(page, filter(longOption));
		const alone = await page.evaluate(select);
		await render(page, `<div class="toolbar" id="bar">${filter(longOption)}${commands}</div>`);
		const inBar = await page.evaluate(select);
		expect(inBar.select, `${width}px`).toEqual(alone.select);
		expect(inBar.overflow, `${width}px: no overflow the group alone does not have`).toBeLessThanOrEqual(alone.overflow);
		expect((await page.evaluate(measure)).inside).toBe(true);
		await context.close();
	}
});

test("toolbar: 200% text and text spacing keep every control whole at 320px", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 320, height: 900 } });
	const page = await context.newPage();
	await render(page, `<div class="toolbar" id="bar">${filter()}${commands}</div>`, { extra: "<style>html { font-size: 200%; } * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }</style>" });
	const m = await page.evaluate(measure);
	expect(m.inside).toBe(true);
	expect(m.overflow).toBe(0);
	await context.close();
});

test("toolbar: as a card band it keeps its own layout and the band's padding; a dialog's form inside it keeps its own", async ({ page }) => {
	await render(page, `<section class="card"><header class="toolbar" id="band"><h3 id="band-title">Records</h3><div class="actions" id="band-end"><button type="button" id="open">Delete</button><dialog id="dialog"><article><form method="dialog" id="dialog-form"><label for="reason">Reason</label><input id="reason"><button>Delete</button></form></article></dialog></div></header>
		<div class="overflow-auto" tabindex="0" role="region" aria-labelledby="band-title"><table aria-labelledby="band-title"><tbody><tr><th scope="row">checkout-api</th><td>Live</td></tr></tbody></table></div></section>
		<article><header class="toolbar" id="plain-band"><h3>Notes</h3><div class="actions"><button type="button">Add</button></div></header><p>Body.</p></article>`);
	await page.locator("#dialog").evaluate((dialog) => /** @type {HTMLDialogElement} */ (dialog).showModal());
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
		return { padding: [style("band").paddingTop, style("band").paddingLeft], plain: [style("plain-band").paddingTop, style("plain-band").paddingLeft], justify: style("band").justifyContent, gap: style("band").columnGap, titleMargin: style("band-title").marginTop, end: box("band-end").right, band: box("band").right, dialogForm: style("dialog-form").display };
	});
	// A table card's band takes the first cell's inset; an ordinary card's
	// keeps its own, the same 16px at application density, and both bands
	// are 12px tall on each side (specs/density-and-metrics.md).
	expect(m.padding).toEqual(["12px", "16px"]);
	expect(m.plain).toEqual(["12px", "16px"]);
	expect(m.justify).toBe("space-between");
	// 16px between groups, 8px between wrapped lines.
	expect(m.gap).toBe("16px");
	expect(m.titleMargin).toBe("0px");
	expect(m.band - m.end).toBeCloseTo(16, 0);
	expect(m.dialogForm).toBe("block");
});

test("toolbar: its rules reach the bar and its direct groups only", () => {
	/** @param {import("postcss").Rule} rule @returns {string[]} */
	const resolveSelectors = (rule) => {
		if (rule.parent && rule.parent.type === "rule") {
			const parents = resolveSelectors(/** @type {import("postcss").Rule} */ (rule.parent));
			return rule.selectors.flatMap((child) =>
				parents.map((parent) =>
					child.includes("&") ? child.replace(/&/g, parent) : `${parent} ${child}`,
				),
			);
		}
		return rule.selectors;
	};
	/** @type {string[]} */
	const own = [];
	/** @type {string[]} */
	const others = [];
	postcss.parse(css).walkRules((rule) => {
		const hasDecls = rule.some((node) => node.type === "decl");
		if (!hasDecls) return;
		for (const raw of resolveSelectors(rule)) {
			const selector = raw
				.replace(/:where\(:not\(\.no-cirth,\s*\.no-cirth \*\)\)/g, "")
				.replace(/\s+/g, " ")
				.trim();
			if (!selector.includes(".toolbar")) continue;
			(selector.startsWith(".toolbar") ? own : others).push(selector);
		}
	});
	// The bar, its direct children, a search that holds a search field, and
	// the direct children that sit on a search's last baseline beside it
	// (specs/application-layout.md, question 3). Nothing reaches into a group
	// but the one documented exception: the filter form of that search,
	// kept at the toolbar's end (question 4).
	expect(new Set(own)).toEqual(new Set([
		".toolbar",
		".toolbar > *",
		'.toolbar > :is(search, [role="search"]):has([type="search"])',
		'.toolbar > :is(search, [role="search"]):has([type="search"]) > form',
		'.toolbar:has( > :is(search, [role="search"])) > :is(h1, h2, h3, h4, h5, h6, hgroup, search, [role="search"])',
	]));
	// Elsewhere the class only appears as a member of a selector list, such
	// as the flow's blocks or the search flex-parent exclusion.
	for (const selector of others) expect(selector, selector).toMatch(/[(,]\s*\.toolbar\s*[,)]/);
});

test("toolbar is a class: no classless build emits it; scoped, it stays inside .cirth", async ({ page }) => {
	expect(read("cirth.classless.css")).not.toContain(".toolbar");
	expect(read("cirth.classless.scoped.css")).not.toContain(".toolbar");
	await setContent(page, `<html lang="en"><head><title>Scoped</title><style>${read("cirth.scoped.css")}</style></head><body><div class="cirth"><div class="toolbar" id="in"><p>a</p><p>b</p></div></div><div class="toolbar" id="out"><p>a</p><p>b</p></div></body></html>`);
	const m = await page.evaluate(() => [getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("in"))).display, getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("out"))).display]);
	expect(m).toEqual(["flex", "block"]);
});
