const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { roleColour, rowsMatching } = require("./helpers/pixels");
const { setContent } = require("./helpers/render");
const { controlHeight } = require("./helpers/density");

// Sortable headings (specs/sortable-table-headers.md): a .sort link or
// button in a column heading is the heading's one hit area, with no table
// class; the heading's aria-sort, set by the application, is the only state.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`table-sort.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");

const sortable = (/** @type {string} */ classes = "") => `<form method="get" id="form"><div class="overflow-auto" tabindex="0" role="region" aria-labelledby="caption" id="scroller"><table class="${classes}" id="t">
	<caption id="caption">Records ordered by name</caption>
	<thead><tr>
		<th scope="col" aria-sort="ascending" id="h-asc"><button class="sort" type="submit" name="order" value="name-desc" aria-label="Sort name descending" id="asc">Name</button></th>
		<th scope="col" aria-sort="descending" id="h-desc"><button class="sort" type="submit" name="order" value="state-asc" aria-label="Sort state ascending" id="desc">State</button></th>
		<th scope="col" id="h-none"><button class="sort" type="submit" name="order" value="region-asc" aria-label="Sort region ascending" id="none">Region of the deployment target</button></th>
		<th scope="col" aria-sort="none" id="h-explicit"><a class="sort" href="?order=owner-asc" id="link">Owner</a></th>
		<th scope="col" aria-sort="other" id="h-other"><button class="sort" type="submit" name="order" value="custom" aria-label="Order: custom; sort by version" id="other">Version</button></th>
		<th scope="col" id="h-plain">Plain</th>
		<th scope="col" id="h-command"><button type="button" id="command">Edit</button></th>
		<th scope="col" id="h-disabled"><button class="sort" type="submit" disabled id="disabled">Locked</button></th>
	</tr></thead>
	<tbody><tr><th scope="row" id="first">First record</th><td>Ready</td><td>eu-west</td><td>Ana</td><td>4.1</td><td>x</td><td>y</td><td>z</td></tr></tbody>
</table></div></form>`;

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} markup
 * @param {{ dir?: string, style?: string }} [options]
 */
const render = (page, markup, { dir = "ltr", style = css } = {}) =>
	setContent(page, `<html lang="en" dir="${dir}"><head><title>Sort</title><style>${style}</style></head><body><main class="container">${markup}</main></body></html>`);

/** The two marks of a control: shown or not, and where. */
const marks = () =>
	Object.fromEntries(
		["asc", "desc", "none", "link", "other", "disabled"].map((id) => {
			const element = /** @type {HTMLElement} */ (document.getElementById(id));
			const mark = (/** @type {string} */ pseudo) => {
				const s = getComputedStyle(element, pseudo);
				return { shown: s.display !== "none" && s.content !== "none", top: s.borderTopWidth, bottom: s.borderBottomWidth, transform: s.transform };
			};
			return [id, { before: mark("::before"), after: mark("::after") }];
		}),
	);

test("sort: the state comes only from aria-sort: one chevron each way, a pair when unsorted, a bar for another order", async ({ page }) => {
	await render(page, sortable());
	const m = await page.evaluate(marks);
	expect([m.asc.before.shown, m.asc.after.shown], "ascending: the up chevron alone").toEqual([true, false]);
	expect([m.desc.before.shown, m.desc.after.shown], "descending: the down chevron alone").toEqual([false, true]);
	expect([m.none.before.shown, m.none.after.shown], "no aria-sort: both").toEqual([true, true]);
	expect([m.link.before.shown, m.link.after.shown], "aria-sort none: both").toEqual([true, true]);
	expect([m.other.before.shown, m.other.after.shown], "other: one mark").toEqual([true, false]);
	// The bar is a top border only, unrotated; the chevrons are two borders.
	expect(m.other.before.bottom).toBe("0px");
	expect(m.other.before.transform).not.toContain("0.707");
	expect(m.asc.before.top).not.toBe("0px");
	expect(m.desc.after.bottom).not.toBe("0px");
	// Nothing in a heading without .sort.
	const plain = await page.evaluate(() => ["h-plain", "command"].map((id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)), "::after").content));
	expect(plain).toEqual(["none", "none"]);
});

test("sort: the control is the heading's one hit area, the 36px head band, its label where a cell's text starts", async ({ page }) => {
	await render(page, sortable());
	const m = await page.evaluate(() => {
		const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		const text = (/** @type {string} */ id) => {
			const range = document.createRange();
			range.selectNodeContents(/** @type {HTMLElement} */ (document.getElementById(id)));
			return range.getBoundingClientRect();
		};
		return {
			heading: { padding: style("h-asc").padding, width: box("h-asc").width },
			control: box("asc"),
			label: text("asc").left,
			bodyText: text("first").left,
			command: [style("h-command").paddingTop, style("command").backgroundColor],
			plainHeading: Number.parseFloat(style("h-plain").paddingTop).toFixed(1),
			wrapped: { height: box("none").height, lines: new Set([...(() => { const r = document.createRange(); r.selectNodeContents(/** @type {HTMLElement} */ (document.getElementById("none"))); return r.getClientRects(); })()].map((rect) => Math.round(rect.top))).size, overflow: style("none").textOverflow, whiteSpace: style("none").whiteSpace },
			font: [style("asc").fontSize, style("asc").fontWeight, style("asc").color, style("h-asc").color],
			link: [style("link").color, style("h-explicit").color, style("link").textDecorationLine],
		};
	});
	// A heading's direct button is a control cell, a quarter padding; a sort
	// control's heading keeps none, and its control the cell's.
	expect(m.heading.padding).toBe("0px");
	expect(Math.abs(m.control.width - m.heading.width)).toBeLessThanOrEqual(1);
	// The head band, its collapsed rule counted half (specs/density-and-metrics.md).
	expect(m.control.height).toBeGreaterThanOrEqual(34.5);
	expect(m.control.width).toBeGreaterThanOrEqual(24);
	expect(Math.abs(m.label - m.bodyText)).toBeLessThanOrEqual(1);
	// Other buttons in headings keep their own look; text headings their padding.
	expect(m.command[0]).toBe("4px");
	expect(m.command[1]).not.toBe("rgba(0, 0, 0, 0)");
	expect(m.plainHeading).toBe("8.9");
	// In a region that scrolls a long label keeps one line and the table
	// scrolls (specs/density-and-metrics.md); nothing is truncated.
	expect(m.wrapped.whiteSpace).toBe("nowrap");
	expect(m.wrapped.overflow).toBe("clip");
	// The heading's type and ink: the meta size at the medium weight; a link
	// reads as the heading, not as a link colour.
	expect(m.font[0]).toBe("12px");
	expect(m.font[1]).toBe("500");
	expect(m.font[2]).toBe(m.font[3]);
	expect(m.link[0]).toBe(m.link[1]);
	expect(m.link[2]).toBe("none");
});

test("sort: compact keeps a target above the WCAG minimum and the label on the compact inset", async ({ page }) => {
	await render(page, sortable("compact"));
	const m = await page.evaluate(() => {
		const box = /** @type {HTMLElement} */ (document.getElementById("asc")).getBoundingClientRect();
		const style = getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("asc")));
		return { height: box.height, width: box.width, padding: [style.paddingTop, style.paddingLeft] };
	});
	expect(m.height).toBeGreaterThanOrEqual(24);
	expect(m.width).toBeGreaterThanOrEqual(24);
	expect(m.padding).toEqual(["6px", "12px"]);
});

test("sort: Tab reaches the control, the inset ring is drawn whole inside the scroller, and the form submits the chosen order", async ({ page, browserName }) => {
	await render(page, sortable());
	await page.locator("#scroller").focus();
	await page.keyboard.press("Tab");
	// WebKit leaves buttons out of the Tab order by default, as Safari does:
	// focus moves by script after a keyboard step, which still counts as
	// keyboard focus for :focus-visible.
	if (browserName !== "webkit") await expect(page.locator("#asc")).toBeFocused();
	else {
		await page.keyboard.press("Shift+Tab");
		await page.locator("#asc").evaluate((button) => /** @type {HTMLElement} */ (button).focus());
	}
	const outline = await page.evaluate(() => {
		const s = getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("asc")));
		return [s.outlineStyle, s.outlineOffset, s.outlineWidth];
	});
	expect(outline[0]).toBe("solid");
	expect(parseFloat(outline[1])).toBe(-parseFloat(outline[2]));
	// The ring's pixels at the control's top edge, inside the scroller.
	const box = /** @type {{ x: number, y: number, width: number, height: number }} */ (await page.locator("#asc").boundingBox());
	// Three rows from the control's top edge, which can fall on half a pixel.
	const shot = await page.screenshot({ clip: { x: box.x + box.width / 2 - 4, y: box.y, width: 8, height: 3 } });
	const rows = await rowsMatching(page, shot, await roleColour(page, "--cirth-primary-focus"), 40);
	expect(rows.some((count) => count === 8), JSON.stringify(rows)).toBe(true);
	// Submission is the native form's: the chosen control's name and value.
	const order = await page.evaluate(() => {
		const form = /** @type {HTMLFormElement} */ (document.getElementById("form"));
		return new Promise((resolve) => {
			form.addEventListener("submit", (event) => {
				event.preventDefault();
				resolve(new FormData(form, /** @type {SubmitEvent} */ (event).submitter).get("order"));
			}, { once: true });
			/** @type {HTMLElement} */ (document.getElementById("desc")).click();
		});
	});
	expect(order).toBe("state-asc");
});

test("sort: names, column headers and sort state stay native; the marks add no text", async ({ page }) => {
	await render(page, sortable());
	await expect(page.getByRole("button", { name: "Sort name descending" })).toHaveCount(1);
	await expect(page.getByRole("columnheader", { name: "Sort name descending" })).toHaveAttribute("aria-sort", "ascending");
	await expect(page.getByRole("link", { name: "Owner" })).toHaveCount(1);
	const content = await page.evaluate(() => [getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("asc")), "::before").content, getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("asc")), "::after").content]);
	for (const value of content) expect(['""', "none"]).toContain(value);
	expect(await page.locator("table").getAttribute("role")).toBeNull();
});

test("sort: hover, active and disabled differ from rest; marks keep their ink in forced colours and print", async ({ page }) => {
	await render(page, sortable());
	const rest = await page.evaluate(() => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("desc"))).backgroundColor);
	await page.locator("#desc").hover();
	const hover = await page.evaluate(() => {
		const s = getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("desc")));
		return [s.backgroundColor, s.textDecorationLine];
	});
	expect(rest).toBe("rgba(0, 0, 0, 0)");
	expect(hover[0]).not.toBe(rest);
	expect(hover[1]).toBe("underline");
	const disabled = await page.evaluate(() => {
		const probe = document.createElement("i");
		probe.style.color = "var(--cirth-disabled-color)";
		document.body.append(probe);
		return [getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("disabled"))).color, getComputedStyle(probe).color];
	});
	expect(disabled[0]).toBe(disabled[1]);
	for (const media of /** @type {const} */ ([{ forcedColors: "active" }, { media: "print" }])) {
		await page.emulateMedia(media);
		const ink = await page.evaluate(() => {
			const control = /** @type {HTMLElement} */ (document.getElementById("asc"));
			const mark = getComputedStyle(control, "::before");
			return { mark: mark.borderTopColor, control: getComputedStyle(control).color, style: mark.borderTopStyle, width: mark.borderTopWidth };
		});
		expect(ink.style, JSON.stringify(media)).toBe("solid");
		expect(ink.width).not.toBe("0px");
		expect(ink.mark).toBe(ink.control);
		expect(ink.mark).not.toBe("rgba(0, 0, 0, 0)");
	}
});

test("sort: in RTL the marks sit at the inline end, on the left; a .numeric heading keeps its label at the end", async ({ page }) => {
	await render(page, `${sortable()}<div class="overflow-auto" tabindex="0" role="region" aria-label="Numbers"><table><thead><tr><th scope="col">Name</th><th scope="col" class="numeric" aria-sort="descending"><button class="sort" type="button" id="numeric">Errors</button></th></tr></thead><tbody><tr><th scope="row">a</th><td class="numeric" id="number">1,284</td></tr></tbody></table></div>`, { dir: "rtl" });
	const m = await page.evaluate(() => {
		const control = /** @type {HTMLElement} */ (document.getElementById("asc")).getBoundingClientRect();
		const range = document.createRange();
		range.selectNodeContents(/** @type {HTMLElement} */ (document.getElementById("asc")));
		const label = range.getBoundingClientRect();
		const numeric = document.createRange();
		numeric.selectNodeContents(/** @type {HTMLElement} */ (document.getElementById("numeric")));
		const number = document.createRange();
		number.selectNodeContents(/** @type {HTMLElement} */ (document.getElementById("number")));
		const mark = getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("asc")), "::before");
		return { control, label, markLeft: parseFloat(mark.left), numericLeft: numeric.getBoundingClientRect().left, numberLeft: number.getBoundingClientRect().left };
	});
	// The label starts at the right, the mark sits within the left padding.
	expect(m.control.right - m.label.right).toBeCloseTo(12, 0);
	expect(m.markLeft).toBeLessThan(16);
	// RTL end is the left: label and numbers end on the same edge.
	expect(Math.abs(m.numericLeft - m.numberLeft)).toBeLessThanOrEqual(1);
});

test("sort: the control alone opts in; a button in a nested table's heading sorts nothing outside it", async ({ page }) => {
	await render(page, `<table id="outer"><thead><tr><th scope="col" id="outer-head">Group</th></tr></thead><tbody><tr><td><table><thead><tr><th scope="col" aria-sort="ascending" id="inner-head"><button class="sort" type="button" id="inner-sort">Name</button></th></tr></thead><tbody><tr><td>a</td></tr></tbody></table></td></tr></tbody></table>`);
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ id, /** @type {string | undefined} */ pseudo = undefined) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)), pseudo);
		return { inner: style("inner-head").paddingTop, outer: Number.parseFloat(style("outer-head").paddingTop).toFixed(1), mark: style("inner-sort", "::before").display, label: style("inner-sort").display };
	});
	// The outer head keeps the 36px band's padding at its 12px text.
	expect(m).toEqual({ inner: "0px", outer: "8.9", mark: "block", label: "flex" });
});

test("sort is a class: the classless builds have none", () => {
	for (const file of ["cirth.classless.css", "cirth.classless.scoped.css"]) {
		expect(read(file)).not.toContain(".sortable");
		expect(read(file)).not.toContain(".sort");
	}
});
