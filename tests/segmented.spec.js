const fs = require("node:fs");
const path = require("node:path");
const { AxeBuilder } = require("@axe-core/playwright");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { controlHeight } = require("./helpers/density");

// fieldset.segmented (gh#107): a segmented control that has to remain a
// real radio group. Every test here pins part of that contract: the
// native keyboard model, form submission, the accessible names, a focus
// indicator and a selection signal that survive forced colours, the 44px
// floor, RTL, because each of them is exactly what the upstream pattern
// (inputs set to display: none) gave up. Since 2026-11-15 the options are
// a recessed track with the chosen one raised on it, the radios unseen
// inside their labels (specs/choice-presentation-and-motion.md).

// Default Safari leaves form controls out of the Tab order (see
// docs-stack.spec.js); Option+Tab is its key for reaching every control,
// and it is what a Safari keyboard user presses.
/** @param {string} browserName */
const tabKey = (browserName) => (browserName === "webkit" ? "Alt+Tab" : "Tab");

/** @param {string} file */
const readCss = (file) =>
	fs.readFileSync(path.join(__dirname, "..", "dist", file), "utf8");

const css = readCss("cirth.css");

const markup = `
	<form>
		<fieldset class="segmented">
			<legend>View</legend>
			<label><input type="radio" name="view" value="list" checked> List</label>
			<label><input type="radio" name="view" value="grid"> Grid</label>
			<label><input type="radio" name="view" value="map" disabled> Map</label>
			<label><input type="radio" name="view" value="table"> Table</label>
		</fieldset>
	</form>`;

/**
 * @param {import("@playwright/test").Page} page
 * @param {{ direction?: "ltr" | "rtl", stylesheet?: string }} [options]
 */
const render = (page, { direction = "ltr", stylesheet = css } = {}) =>
	setContent(
		page,
		`<html dir="${direction}"><head><style>${stylesheet}</style></head>
		<body><main class="container">${markup}</main></body></html>`,
	);

/** @param {import("@playwright/test").Page} page */
const segments = (page) =>
	page.locator("fieldset.segmented > label").evaluateAll((labels) =>
		labels.map((label) => {
			const style = getComputedStyle(label);
			const box = label.getBoundingClientRect();
			const radio = /** @type {HTMLInputElement} */ (label.querySelector("input"));
			const radioStyle = getComputedStyle(radio);
			const chosen = getComputedStyle(label, "::before");
			const radioBox = radio.getBoundingClientRect();
			return {
				value: radio.value,
				left: box.left,
				right: box.right,
				top: box.top,
				width: box.width,
				height: box.height,
				background: style.backgroundColor,
				color: style.color,
				opacity: Number(style.opacity),
				outlineStyle: style.outlineStyle,
				outlineWidth: Number.parseFloat(style.outlineWidth),
				zIndex: style.zIndex,
				startStartRadius: Number.parseFloat(style.borderStartStartRadius),
				endEndRadius: Number.parseFloat(style.borderEndEndRadius),
				inlineStartBorder: Number.parseFloat(style.borderInlineStartWidth),
				inlineEndBorder: Number.parseFloat(style.borderInlineEndWidth),
				radioDisplay: radioStyle.display,
				radioOpacity: Number(radioStyle.opacity),
				radioCover: { left: radioBox.left - box.left, right: box.right - radioBox.right, top: radioBox.top - box.top, bottom: box.bottom - radioBox.bottom },
				chosenOpacity: Number(chosen.opacity),
				chosenBorder: Number.parseFloat(chosen.borderTopWidth),
				chosenBorderColor: chosen.borderTopColor,
				chosenBackground: chosen.backgroundColor,
			};
		}),
	);

test("the group and every option keep their accessible names", async ({ page }) => {
	await render(page);

	const group = page.getByRole("group", { name: "View" });
	await expect(group).toBeVisible();
	await expect(group.getByRole("radio")).toHaveCount(4);
	await expect(group.getByRole("radio", { name: "List" })).toBeChecked();
	await expect(group.getByRole("radio", { name: "Map" })).toBeDisabled();
});

test("arrow keys move the selection natively and skip the disabled option", async ({
	page,
	browserName,
}) => {
	await render(page);

	await page.keyboard.press(tabKey(browserName));
	const list = page.getByRole("radio", { name: "List" });
	await expect(list).toBeFocused();

	await page.keyboard.press("ArrowDown");
	await expect(page.getByRole("radio", { name: "Grid" })).toBeChecked();
	await page.keyboard.press("ArrowDown");
	await expect(page.getByRole("radio", { name: "Table" })).toBeChecked();
	await expect(page.getByRole("radio", { name: "Map" })).not.toBeChecked();
});

test("the checked value submits with the form", async ({ page }) => {
	await render(page);

	await page.getByText("Table").click();
	const data = await page.locator("form").evaluate((form) =>
		Object.fromEntries(new FormData(/** @type {HTMLFormElement} */ (form))),
	);
	expect(data).toEqual({ view: "table" });
});

test("a disabled option cannot be selected by pointer", async ({ page }) => {
	await render(page);

	await page.getByText("Map").click({ force: true });
	await expect(page.getByRole("radio", { name: "List" })).toBeChecked();
});

test("the segments are one track: no divider, the control height, radios covering them unseen", async ({
	page,
}) => {
	await render(page);
	const boxes = await segments(page);

	for (const box of boxes) {
		expect(box.height, box.value).toBeGreaterThanOrEqual(controlHeight);
		expect(box.width, box.value).toBeGreaterThanOrEqual(controlHeight);
		// Rendered, not display: none: that is the upstream failure. Unseen,
		// and as large as the segment inside its edge, so the radio's box is
		// the target's for a magnifier as for a pointer.
		expect(box.radioDisplay, box.value).not.toBe("none");
		expect(box.radioOpacity, box.value).toBe(0);
		for (const side of Object.values(box.radioCover)) {
			expect(side, box.value).toBeGreaterThanOrEqual(-0.5);
			expect(side, box.value).toBeLessThanOrEqual(1.5);
		}
	}
	// Segments overlap by one edge's width, so no hairline of the page shows
	// between them at a fractional pixel ratio; no divider is drawn.
	for (let index = 1; index < boxes.length; index += 1) {
		const overlap = boxes[index - 1].right - boxes[index].left;
		expect(overlap).toBeGreaterThanOrEqual(0.5);
		expect(overlap).toBeLessThanOrEqual(1.5);
	}
	for (const box of boxes.slice(1, -1)) {
		expect(box.inlineStartBorder + box.inlineEndBorder, box.value).toBe(0);
	}
	expect(boxes[0].inlineStartBorder).toBeGreaterThan(0);
	expect(boxes[3].inlineEndBorder).toBeGreaterThan(0);
	// Only the outer corners are rounded.
	expect(boxes[0].startStartRadius).toBeGreaterThan(0);
	expect(boxes[0].endEndRadius).toBe(0);
	expect(boxes[3].startStartRadius).toBe(0);
	expect(boxes[3].endEndRadius).toBeGreaterThan(0);
});

test("segments run from the inline start in RTL", async ({ page }) => {
	await render(page, { direction: "rtl" });
	const boxes = await segments(page);

	for (let index = 1; index < boxes.length; index += 1) {
		expect(boxes[index].right).toBeLessThanOrEqual(boxes[index - 1].left + 2);
	}
	expect(boxes[0].startStartRadius).toBeGreaterThan(0);
	expect(boxes[3].endEndRadius).toBeGreaterThan(0);
});

test("the selection is a raised surface with an edge, not a colour alone", async ({ page }) => {
	await render(page);
	const [checked, unchecked] = await segments(page);

	expect(checked.chosenOpacity).toBe(1);
	expect(checked.chosenBorder).toBeGreaterThan(0);
	expect(checked.chosenBorderColor).not.toBe(checked.chosenBackground);
	expect(unchecked.chosenOpacity).toBe(0);
	expect(checked.color).not.toBe(unchecked.color);
});

// Disabled is a neutral state, not a transparency (specs/control-emphasis.md):
// the segment takes the disabled ink, with nothing composited at an opacity.
test("a disabled option takes the disabled state once", async ({ page }) => {
	await render(page);
	const all = await segments(page);
	const disabled = all[2];
	const enabled = all[1];

	expect(disabled.opacity).toBe(1);
	expect(disabled.chosenOpacity).toBe(0);
	expect(disabled.color).not.toBe(enabled.color);
});

test("the legend stays above the track, and a hidden last option leaves the ends to the one before", async ({ page }) => {
	await setContent(
		page,
		`<html><head><style>${css}</style></head><body><main class="container">
		<fieldset class="segmented" id="legend"><legend>A long legend that names the group above its options</legend>
		<label><input type="radio" name="l" checked> One</label><label><input type="radio" name="l"> Two</label><label hidden><input type="radio" name="l"> Three</label></fieldset>
		</main></body></html>`,
	);
	const layout = await page.locator("#legend").evaluate((fieldset) => {
		const legend = /** @type {HTMLElement} */ (fieldset.querySelector("legend")).getBoundingClientRect();
		const labels = [...fieldset.querySelectorAll(":scope > label:not([hidden])")].map((label) => ({ box: label.getBoundingClientRect(), style: getComputedStyle(label) }));
		return {
			legendBottom: legend.bottom,
			trackTop: Math.min(...labels.map(({ box }) => box.top)),
			trackWidth: labels.reduce((sum, { box }) => sum + box.width, 0),
			fieldsetWidth: fieldset.getBoundingClientRect().width,
			lastEnd: Number.parseFloat(labels[1].style.borderInlineEndWidth),
			lastRadius: Number.parseFloat(labels[1].style.borderEndEndRadius),
		};
	});
	expect(layout.legendBottom).toBeLessThanOrEqual(layout.trackTop + 0.5);
	expect(layout.trackWidth).toBeLessThan(layout.fieldsetWidth);
	expect(layout.lastEnd).toBeGreaterThan(0);
	expect(layout.lastRadius).toBeGreaterThan(0);
});

test("the track stands as tall as a button and a field beside it", async ({ page }) => {
	await setContent(
		page,
		`<html><head><style>${css}</style></head><body><main class="container"><div class="actions">
		<fieldset class="segmented" id="seg"><legend class="sr-only">View</legend><label><input type="radio" name="v" checked> List</label><label><input type="radio" name="v"> Grid</label></fieldset>
		<button id="button">Export</button><input id="field" aria-label="Filter" style="inline-size: 10rem"></div></main></body></html>`,
	);
	const heights = await page.evaluate(() =>
		["#seg > label", "#button", "#field"].map((selector) => /** @type {Element} */ (document.querySelector(selector)).getBoundingClientRect().height),
	);
	expect(Math.abs(heights[0] - heights[1])).toBeLessThanOrEqual(0.5);
	expect(Math.abs(heights[0] - heights[2])).toBeLessThanOrEqual(0.5);
});

test("motion: the new choice is there at once, the old one fades; reduced motion moves nothing", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await render(page);
	await page.getByText("Grid").click();
	const running = await page.evaluate(() =>
		document
			.getAnimations()
			.map((animation) => /** @type {KeyframeEffect} */ (animation.effect).target)
			.filter((target) => target instanceof HTMLLabelElement)
			.map((label) => /** @type {HTMLInputElement} */ (label.querySelector("input")).value),
	);
	// Only the option that lost the choice moves: its surface and its ink.
	expect(running.length).toBeGreaterThan(0);
	for (const value of running) expect(value).toBe("list");
	const [, grid] = await segments(page);
	expect(grid.chosenOpacity).toBe(1);

	await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.getByText("Table").click();
	expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test("on paper the choice keeps its edge", async ({ page }) => {
	await render(page);
	await page.emulateMedia({ media: "print" });
	const [checked] = await segments(page);
	expect(checked.chosenOpacity).toBe(1);
	expect(checked.chosenBorder).toBeGreaterThan(0);
	expect(checked.chosenBorderColor).not.toBe("rgba(0, 0, 0, 0)");
});

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} browserName
 */
const expectSegmentFocusOutline = async (page, browserName) => {
	const before = (await segments(page))[0];
	expect(before.outlineStyle === "none" || before.outlineWidth === 0).toBe(true);

	await page.keyboard.press(tabKey(browserName));
	const [focused, next] = await segments(page);
	expect(focused.outlineStyle).toBe("solid");
	expect(focused.outlineWidth).toBeGreaterThan(0);
	// The next segment never covers the ring: the focused one is lifted
	// above it, or, with the glider, which draws the chosen surface under
	// every option (specs/motion-system.md), the options paint no fill and
	// none is lifted.
	if (await page.evaluate(() => CSS.supports("anchor-scope", "all"))) {
		// Transparent: forced colours keep the alpha, not the channels.
		expect(next.background).toMatch(/^rgba\(\d+, \d+, \d+, 0\)$/);
		expect(next.zIndex).toBe("auto");
	} else {
		expect(Number(focused.zIndex)).toBeGreaterThan(0);
	}
};

test("keyboard focus outlines the whole segment", async ({ page, browserName }) => {
	await render(page);
	await expectSegmentFocusOutline(page, browserName);
});

test.describe("forced-colors: active", () => {
	test.use({ contextOptions: { forcedColors: "active" } });

	test("focus and selection stay visible without author colours", async ({
		page,
		browserName,
	}) => {
		await render(page);
		expect(
			await page.evaluate(() => matchMedia("(forced-colors: active)").matches),
		).toBe(true);

		await expectSegmentFocusOutline(page, browserName);

		// The fills are gone; the chosen surface keeps a wider edge in a
		// system colour, and no other option has one.
		const [checked, unchecked] = await segments(page);
		expect(checked.chosenOpacity).toBe(1);
		expect(checked.chosenBorder).toBeGreaterThanOrEqual(2);
		expect(checked.chosenBorderColor).not.toBe("rgba(0, 0, 0, 0)");
		expect(unchecked.chosenOpacity).toBe(0);
	});
});

test("axe finds no violations in the segmented group", async ({
	page,
	browserName,
}) => {
	await render(page);
	await page.keyboard.press(tabKey(browserName));

	const results = await new AxeBuilder({ page })
		.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
		.include("fieldset.segmented")
		.analyze();
	expect(results.violations.map((violation) => violation.id)).toEqual([]);
});

test("the classless build has no opt-in", async ({ page }) => {
	await render(page, { stylesheet: readCss("cirth.classless.css") });

	const display = await page
		.locator("fieldset.segmented")
		.evaluate((fieldset) => getComputedStyle(fieldset).display);
	expect(display).toBe("block");
});

// One row or one column (specs/choice-presentation-and-motion.md): narrower
// than n × 5rem for n rendered options up to three, n × 5.5rem from four,
// the group is a column whose first and last segments carry the rounded
// corners; never a wrapped joined line.

/** @param {string} name @param {string[]} options @param {number} [checked] */
const group = (name, options, checked = 0) =>
	`<fieldset class="segmented" id="${name}"><legend>${name}</legend>${options
		.map((option, index) => `<label><input type="radio" name="${name}" value="${index}"${index === checked ? " checked" : ""}> ${option}</label>`)
		.join("")}</fieldset>`;

const contexts = ["All", "Marketing", "Application UI", "E-commerce", "Blog & articles"];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} body
 * @param {{ direction?: "ltr" | "rtl" }} [options]
 */
const renderAt = (page, body, { direction = "ltr" } = {}) =>
	setContent(page, `<html dir="${direction}"><head><style>${css}</style></head><body><main class="container">${body}</main></body></html>`);

/** @param {import("@playwright/test").Page} page @param {string} id */
const layoutOf = (page, id) =>
	page.locator(`#${id}`).evaluate((fieldset) => {
		const labels = [...fieldset.querySelectorAll(":scope > label")].map((label) => {
			const box = label.getBoundingClientRect();
			const style = getComputedStyle(label);
			return { left: box.left, right: box.right, top: box.top, bottom: box.bottom, width: box.width, corners: [style.borderStartStartRadius, style.borderStartEndRadius, style.borderEndEndRadius, style.borderEndStartRadius].map((value) => value !== "0px") };
		});
		const lines = new Set(labels.map((label) => Math.round(label.top))).size;
		return { labels, lines, documentFits: document.documentElement.scrollWidth <= innerWidth, fieldset: fieldset.getBoundingClientRect().width };
	});

test("one row at 1280px: four rounded outer corners, nothing wraps", async ({ page }) => {
	await renderAt(page, group("contexts", contexts, 2) + group("days", days, 3));
	for (const id of ["contexts", "days"]) {
		const { labels, lines } = await layoutOf(page, id);
		expect(lines, id).toBe(1);
		expect(labels[0].corners, id).toEqual([true, false, false, true]);
		expect(labels.at(-1)?.corners, id).toEqual([false, true, true, false]);
		for (const label of labels.slice(1, -1)) expect(label.corners).toEqual([false, false, false, false]);
	}
});

for (const width of [390, 320]) {
	test(`one column at ${width}px for five and seven options, joined, corners on the ends`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await renderAt(page, group("contexts", contexts, 2) + group("days", days, 3));
		for (const id of ["contexts", "days"]) {
			const { labels, lines, documentFits } = await layoutOf(page, id);
			expect(documentFits, id).toBe(true);
			expect(lines, id).toBe(labels.length);
			for (const label of labels) {
				expect(Math.abs(label.left - labels[0].left), id).toBeLessThanOrEqual(0.5);
				expect(Math.abs(label.width - labels[0].width), id).toBeLessThanOrEqual(0.5);
			}
			for (let index = 1; index < labels.length; index++) {
				// One track: segments overlap by an edge, no divider between them.
				const overlap = labels[index - 1].bottom - labels[index].top;
				expect(overlap, id).toBeGreaterThanOrEqual(0.5);
				expect(overlap, id).toBeLessThanOrEqual(1.5);
			}
			expect(labels[0].corners, id).toEqual([true, true, false, false]);
			expect(labels.at(-1)?.corners, id).toEqual([false, false, true, true]);
		}
	});
}

test("three short options stay a row on a 320px page; a 12rem box makes them a column", async ({ page }) => {
	const views = group("views", ["List", "Grid", "Map"]);
	await page.setViewportSize({ width: 320, height: 900 });
	await renderAt(page, views);
	expect((await layoutOf(page, "views")).lines).toBe(1);
	await renderAt(page, `<div style="inline-size: 12rem">${views}</div>`);
	expect((await layoutOf(page, "views")).lines).toBe(3);
});

// Every word of the label's text on one line: it may wrap between words or
// after a hyphen, never inside one.
/** @param {Element} label */
const wordsWhole = (label) => {
	const node = [...label.childNodes].find((child) => child.nodeType === Node.TEXT_NODE && child.textContent?.trim());
	if (!node) return true;
	return [...(node.textContent ?? "").matchAll(/[^\s-]+-?/g)].every((match) => {
		const range = document.createRange();
		range.setStart(node, match.index ?? 0);
		range.setEnd(node, (match.index ?? 0) + match[0].length);
		return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size === 1;
	});
};

// A query sees the group's width, never its labels: the thresholds are set
// above common labels of up to eight letters, in the widest system font
// measured too (DejaVu Sans, system-ui on many Linux desktops), so at the
// threshold, and a rem above it, a row holds them whole, and beside a
// button in a line of actions never covers it; a pixel below it the group
// is a column. Longer words are past that promise: they may break inside
// their option, never push the track out of the group.
for (const [name, options, whole] of /** @type {[string, string[], boolean][]} */ ([
	["billing", ["Monthly", "Yearly", "Lifetime"], true],
	["sizes", ["Small", "Medium", "Large"], true],
	["sections", ["Overview", "Activity", "Settings", "Members"], true],
	["contexts", contexts, false],
])) {
	test(`${name}: a row at its threshold and above it overflows nothing; a pixel below it, a column`, async ({ page }) => {
		const threshold = (options.length <= 3 ? 5 : 5.5) * options.length;
		for (const extra of [0, 1]) {
			await renderAt(
				page,
				`<div style="inline-size: ${threshold + extra}rem" id="box">${group(name, options)}</div>
				<div class="actions" id="line">${group(`${name}-line`, options)}<button type="button" id="beside">Export</button></div>`,
			);
			const state = await page.evaluate(
				({ id, whole, source }) => {
					const isWhole = /** @type {(label: Element) => boolean} */ (new Function(`return ${source}`)());
					const fieldset = /** @type {HTMLElement} */ (document.getElementById(id));
					const labels = [...fieldset.querySelectorAll(":scope > label")];
					const line = /** @type {HTMLElement} */ (document.getElementById(`${id}-line`));
					const lineLabels = [...line.querySelectorAll(":scope > label")];
					const button = /** @type {HTMLElement} */ (document.getElementById("beside")).getBoundingClientRect();
					return {
						lines: new Set(labels.map((label) => Math.round(label.getBoundingClientRect().top))).size,
						fits: fieldset.scrollWidth <= fieldset.clientWidth + 1,
						inside: labels.every((label) => label.scrollWidth <= label.clientWidth + 1),
						words: !whole || [...labels, ...lineLabels].every(isWhole),
						page: document.documentElement.scrollWidth <= innerWidth,
						clear: Math.max(...lineLabels.map((label) => label.getBoundingClientRect().right)) <= button.left + 0.5,
					};
				},
				{ id: name, whole, source: wordsWhole.toString() },
			);
			expect(state, `${name} at ${threshold + extra}rem`).toEqual({ lines: 1, fits: true, inside: true, words: true, page: true, clear: true });
		}
		await renderAt(page, `<div style="inline-size: calc(${threshold}rem - 1px)">${group(name, options)}</div>`);
		expect((await layoutOf(page, name)).lines, `${name} a pixel below its threshold`).toBe(options.length);
	});
}

test("the threshold counts rendered options: a hidden one leaves room for a row", async ({ page }) => {
	const plan = (/** @type {boolean} */ hidden) =>
		`<div style="inline-size: 13rem"><fieldset class="segmented" id="plan"><legend>Plan</legend><label><input type="radio" name="plan" checked> Monthly</label><label${hidden ? " hidden" : ""}><input type="radio" name="plan"> Weekly</label><label><input type="radio" name="plan"> Yearly</label></fieldset></div>`;
	const lines = () =>
		page.locator("#plan").evaluate((fieldset) => new Set([...fieldset.querySelectorAll(":scope > label:not([hidden])")].map((label) => Math.round(label.getBoundingClientRect().top))).size);
	// Two rendered options need 12rem, three 18rem.
	await renderAt(page, plan(true));
	expect(await lines()).toBe(1);
	await renderAt(page, plan(false));
	expect(await lines()).toBe(3);
});

test("in a line of actions or a toolbar the options fill the group: the next item follows at the gap", async ({ page }) => {
	const body = `<div class="actions" id="line">${group("views", ["List", "Grid", "Map", "Table"])}<button type="button" id="next">Export</button></div>
		<div class="toolbar" id="bar"><div class="actions"><button type="button">New</button></div>${group("sizes", ["Small", "Medium", "Large"])}</div>
		<table><tbody><tr><td class="actions">${group("cell", ["List", "Grid"])}</td></tr></tbody></table>`;
	await renderAt(page, body);
	const wide = await page.evaluate(() => {
		/** @param {string} id */
		const end = (id) => Math.max(...[...document.querySelectorAll(`#${id} > label`)].map((label) => label.getBoundingClientRect().right));
		const next = /** @type {HTMLElement} */ (document.getElementById("next")).getBoundingClientRect();
		const line = /** @type {HTMLElement} */ (document.getElementById("line"));
		return {
			toNext: next.left - end("views"),
			gap: Number.parseFloat(getComputedStyle(line).columnGap),
			toBarEnd: /** @type {HTMLElement} */ (document.getElementById("bar")).getBoundingClientRect().right - end("sizes"),
		};
	});
	expect(Math.abs(wide.toNext - wide.gap)).toBeLessThanOrEqual(0.5);
	expect(Math.abs(wide.toBarEnd)).toBeLessThanOrEqual(0.5);
	// A table cell that carries .actions is not a line.
	expect(await page.locator("#cell").evaluate((fieldset) => getComputedStyle(fieldset).justifyContent)).not.toBe("stretch");
	// On a phone the four options are a column on a line of their own, as
	// wide as the line.
	await page.setViewportSize({ width: 320, height: 900 });
	await renderAt(page, body);
	const narrow = await layoutOf(page, "views");
	expect(narrow.lines).toBe(4);
	const lineWidth = await page.locator("#line").evaluate((line) => line.getBoundingClientRect().width);
	for (const label of narrow.labels) expect(Math.abs(label.width - lineWidth)).toBeLessThanOrEqual(0.5);
});

test("in a line of actions, with its legend visually hidden, the track and the button share a centre", async ({ page }) => {
	await renderAt(
		page,
		`<div class="actions">${group("views", ["List", "Grid", "Map"]).replace("<legend>", '<legend class="sr-only">')}<button type="button" id="beside">Export</button></div>`,
	);
	const centres = await page.evaluate(() => {
		const track = /** @type {HTMLElement} */ (document.querySelector("#views > label")).getBoundingClientRect();
		const button = /** @type {HTMLElement} */ (document.getElementById("beside")).getBoundingClientRect();
		return { track: (track.top + track.bottom) / 2, button: (button.top + button.bottom) / 2 };
	});
	expect(Math.abs(centres.track - centres.button)).toBeLessThanOrEqual(0.5);
});

test("with text spacing for reading (WCAG 1.4.12) a row at its threshold breaks a word before it covers the next control", async ({ page }) => {
	const spacing = "<style>* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }</style>";
	for (const [name, options] of /** @type {[string, string[]][]} */ ([
		["billing", ["Monthly", "Yearly", "Lifetime"]],
		["sections", ["Overview", "Activity", "Settings", "Members"]],
		["contexts", contexts],
	])) {
		await renderAt(page, `${spacing}<div class="actions">${group(name, options)}<button type="button" id="beside">Export</button></div>`);
		const state = await page.locator(`#${name}`).evaluate((fieldset) => {
			const labels = [...fieldset.querySelectorAll(":scope > label")];
			const button = /** @type {HTMLElement} */ (document.getElementById("beside")).getBoundingClientRect();
			return {
				fits: fieldset.scrollWidth <= fieldset.clientWidth + 1,
				inside: labels.every((label) => label.scrollWidth <= label.clientWidth + 1),
				clear: Math.max(...labels.map((label) => label.getBoundingClientRect().right)) <= button.left + 0.5,
				page: document.documentElement.scrollWidth <= innerWidth,
			};
		});
		expect(state, name).toEqual({ fits: true, inside: true, clear: true, page: true });
	}
});

test("the ends and the overlap follow the rendered options: a hidden first option, a hidden input between two", async ({ page }) => {
	for (const direction of /** @type {const} */ (["ltr", "rtl"])) {
		for (const width of ["auto", "8rem"]) {
			await renderAt(
				page,
				`<div style="inline-size: ${width}"><fieldset class="segmented" id="h"><legend>Plan</legend><label hidden><input type="radio" name="h"> Gone</label><label><input type="radio" name="h" checked> One</label><input type="hidden" name="token" value="1"><label><input type="radio" name="h"> Two</label></fieldset></div>`,
				{ direction },
			);
			const geometry = await page.locator("#h").evaluate((fieldset) => {
				const box = fieldset.getBoundingClientRect();
				const style = getComputedStyle(fieldset);
				const [first, second] = [...fieldset.querySelectorAll(":scope > label:not([hidden])")].map((label) => label.getBoundingClientRect());
				const legend = /** @type {HTMLElement} */ (fieldset.querySelector("legend")).getBoundingClientRect();
				const start = getComputedStyle(fieldset).direction === "rtl" ? box.right - Number.parseFloat(style.borderRightWidth) - first.right : first.left - box.left - Number.parseFloat(style.borderLeftWidth);
				const column = Math.abs(first.left - second.left) < 1;
				const overlap = column ? first.bottom - second.top : (getComputedStyle(fieldset).direction === "rtl" ? second.right - first.left : first.right - second.left);
				return { start, legendAbove: legend.bottom <= Math.min(first.top, second.top) + 0.5, overlap, column };
			});
			const label = `${direction}, ${width}`;
			expect(Math.abs(geometry.start), `${label}: first rendered option at the start`).toBeLessThanOrEqual(0.5);
			expect(geometry.legendAbove, `${label}: legend above the track`).toBe(true);
			expect(geometry.overlap, `${label}: overlap`).toBeGreaterThanOrEqual(0.5);
			expect(geometry.overlap, `${label}: overlap`).toBeLessThanOrEqual(1.5);
		}
	}
});

test("container-type: normal keeps a row as wide as its options beside a button", async ({ page }) => {
	await renderAt(
		page,
		`<div class="actions">${group("tools", ["Preview", "Code"]).replace('id="tools"', 'id="tools" style="container-type: normal"')}<button type="button" id="after">Copy</button></div>`,
	);
	const gaps = await page.evaluate(() => {
		const labels = [...document.querySelectorAll("#tools > label")].map((label) => label.getBoundingClientRect());
		const button = /** @type {Element} */ (document.getElementById("after")).getBoundingClientRect();
		const actions = getComputedStyle(/** @type {Element} */ (document.querySelector(".actions"))).columnGap;
		return { after: button.left - (labels.at(-1)?.right ?? 0), gap: Number.parseFloat(actions), lines: new Set(labels.map((label) => Math.round(label.top))).size };
	});
	expect(gaps.lines).toBe(1);
	expect(Math.abs(gaps.after - gaps.gap)).toBeLessThanOrEqual(0.5);
});

test("in a flex row or a table cell the group keeps a row instead of collapsing", async ({ page }) => {
	await renderAt(
		page,
		`<div class="actions">${group("toolbar", ["List", "Grid", "Map"])}<button type="button">Export</button></div>
		<table><tbody><tr><th scope="row">View</th><td>${group("cell", ["List", "Grid", "Map"])}</td></tr></tbody></table>`,
	);
	for (const id of ["toolbar", "cell"]) {
		const { lines, labels } = await layoutOf(page, id);
		expect(lines, id).toBe(1);
		expect(labels[0].width, id).toBeGreaterThan(44);
	}
});

test("the column keeps keyboard selection, submission and the focus ring", async ({ page, browserName }) => {
	await page.setViewportSize({ width: 320, height: 900 });
	await renderAt(page, `<form>${group("contexts", contexts, 0)}</form>`);
	await page.keyboard.press(tabKey(browserName));
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("ArrowDown");
	expect(await page.evaluate(() => new FormData(/** @type {HTMLFormElement} */ (document.querySelector("form"))).get("contexts"))).toBe("2");
	const ring = await page.locator("#contexts > label:nth-of-type(3)").evaluate((label) => getComputedStyle(label).outlineStyle);
	expect(ring).toBe("solid");
});

test("right to left: the row starts at the right, the column keeps its corners", async ({ page }) => {
	await renderAt(page, group("views", ["List", "Grid", "Map"]), { direction: "rtl" });
	const row = await layoutOf(page, "views");
	expect(row.labels[0].left).toBeGreaterThan(row.labels[1].left);
	await renderAt(page, `<div style="inline-size: 12rem">${group("views", ["List", "Grid", "Map"])}</div>`, { direction: "rtl" });
	const column = await layoutOf(page, "views");
	expect(column.lines).toBe(3);
	expect(column.labels[0].corners).toEqual([true, true, false, false]);
});

test("a row above its threshold keeps every word whole, and each radio covers its label", async ({ page }) => {
	await page.setViewportSize({ width: 700, height: 900 });
	await renderAt(page, group("contexts", contexts, 0));
	const result = await page.locator("#contexts").evaluate(
		(fieldset, source) => {
			const isWhole = /** @type {(label: Element) => boolean} */ (new Function(`return ${source}`)());
			const labels = [...fieldset.querySelectorAll(":scope > label")];
			return {
				width: fieldset.getBoundingClientRect().width,
				lines: new Set(labels.map((label) => Math.round(label.getBoundingClientRect().top))).size,
				words: labels.every(isWhole),
				radios: [...fieldset.querySelectorAll("input")].map((radio) => {
					const box = radio.getBoundingClientRect();
					const label = /** @type {HTMLElement} */ (radio.parentElement).getBoundingClientRect();
					return Math.abs(label.height - box.height);
				}),
				fits: fieldset.scrollWidth <= fieldset.clientWidth + 1,
			};
		},
		wordsWhole.toString(),
	);
	// Five options need 32.5rem; the page gives the group more.
	expect(result.width).toBeGreaterThan(32.5 * 16);
	expect(result.lines).toBe(1);
	expect(result.words).toBe(true);
	expect(result.fits).toBe(true);
	for (const difference of result.radios) expect(difference).toBeLessThanOrEqual(2.5);
});

test("hidden set or removed after the first render moves the ends, the overlap and the layout", async ({ page }) => {
	const options = ["One", "Two", "Three"].map((option, index) => `<label id="o${index}"><input type="radio" name="g"${index ? "" : " checked"}> ${option}</label>`).join("");
	const read = () =>
		page.locator("#g").evaluate((fieldset) => {
			const labels = [...fieldset.querySelectorAll(":scope > label:not([hidden])")];
			const boxes = labels.map((label) => label.getBoundingClientRect());
			const styles = labels.map((label) => getComputedStyle(label));
			const column = new Set(boxes.map((box) => Math.round(box.left))).size === 1;
			const rtl = getComputedStyle(fieldset).direction === "rtl";
			return {
				column,
				corners: styles.map((style) => [style.borderStartStartRadius, style.borderStartEndRadius, style.borderEndEndRadius, style.borderEndStartRadius].map((value) => value !== "0px")),
				overlaps: boxes.slice(1).map((box, index) => (column ? boxes[index].bottom - box.top : rtl ? box.right - boxes[index].left : boxes[index].right - box.left)),
			};
		});
	/** @param {() => Promise<unknown>} change */
	const settle = async (change) => {
		await change();
		await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
	};
	// The corners each shown option should carry: the ends of a row at its
	// inline sides, of a column at its top and bottom; none between.
	/** @param {boolean} column @param {number} count */
	const expected = (column, count) =>
		Array.from({ length: count }, (_, index) => {
			const first = index === 0;
			const last = index === count - 1;
			return column ? [first, first, last, last] : [first, last, last, first];
		});
	// 14rem holds two options as a row (12rem) and not three (18rem).
	for (const direction of /** @type {const} */ (["ltr", "rtl"])) {
		await renderAt(page, `<div style="inline-size: 14rem"><fieldset class="segmented" id="g"><legend>Group</legend>${options}</fieldset></div>`, { direction });
		for (const id of ["o0", "o1", "o2"]) {
			await settle(() => page.evaluate((target) => { /** @type {HTMLElement} */ (document.getElementById(target)).hidden = true; }, id));
			const hidden = await read();
			expect(hidden.column, `${direction}: ${id} hidden`).toBe(false);
			expect(hidden.corners, `${direction}: ${id} hidden`).toEqual(expected(false, 2));
			for (const overlap of hidden.overlaps) {
				expect(overlap).toBeGreaterThanOrEqual(0.5);
				expect(overlap).toBeLessThanOrEqual(1.5);
			}
			await settle(() => page.evaluate((target) => { /** @type {HTMLElement} */ (document.getElementById(target)).hidden = false; }, id));
			const shown = await read();
			expect(shown.column, `${direction}: ${id} shown again`).toBe(true);
			expect(shown.corners, `${direction}: ${id} shown again`).toEqual(expected(true, 3));
			for (const overlap of shown.overlaps) {
				expect(overlap).toBeGreaterThanOrEqual(0.5);
				expect(overlap).toBeLessThanOrEqual(1.5);
			}
		}
	}
});

test("a group set to container-type: normal keeps its words whole in a table cell", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 900 });
	await renderAt(
		page,
		`<div class="overflow-auto"><table><thead><tr><th>Name</th><th>Owner</th><th>View</th></tr></thead><tbody><tr><td>Quarterly report</td><td>Finance team</td><td>${group("cell", ["Summary", "Details"]).replace('id="cell"', 'id="cell" style="container-type: normal"')}</td></tr></tbody></table></div>`,
	);
	const words = await page.locator("#cell").evaluate(
		(fieldset, source) => {
			const isWhole = /** @type {(label: Element) => boolean} */ (new Function(`return ${source}`)());
			return [...fieldset.querySelectorAll(":scope > label")].every(isWhole);
		},
		wordsWhole.toString(),
	);
	expect(words).toBe(true);
});

// F1 (specs/application-first-direction.md): the radio is unseen in its segment,
// so a validity state it carries showed nowhere. The segment shows it with
// the tokens a standalone radio takes: the track edge and the chosen edge
// take the state's edge colour, the ring the state's focus colour.
test("a segmented group shows aria-invalid and native invalidity on its visible parts", async ({ page }) => {
	const group = (/** @type {string} */ id, /** @type {string} */ attributes, checked = true) =>
		`<fieldset class="segmented" id="${id}"><legend>${id}</legend><label><input type="radio" name="${id}" ${checked ? "checked" : ""} ${attributes}> One</label><label><input type="radio" name="${id}" ${attributes}> Two</label></fieldset>`;
	await setContent(
		page,
		`<html><head><style>${css}</style></head><body><main class="container"><form onsubmit="return false">
		${group("none", "")}
		${group("invalid", 'aria-invalid="true"')}
		${group("valid", 'aria-invalid="false"')}
		${group("native", "required", false)}
		<span id="invalid-ref" style="color: var(--cirth-form-element-invalid-border-color)">x</span>
		<span id="valid-ref" style="color: var(--cirth-form-element-valid-border-color)">x</span>
		<span id="focus-ref" style="color: var(--cirth-form-element-invalid-focus-color)">x</span>
		<button id="submit">Submit</button></form></main></body></html>`,
	);
	await page.locator("#submit").click();
	await page.locator("#invalid input").first().focus();
	const read = await page.evaluate(() => {
		/** @param {string} selector @param {string} [pseudo] */
		const style = (selector, pseudo) => getComputedStyle(/** @type {Element} */ (document.querySelector(selector)), pseudo);
		/** @param {string} id */
		const group = (id) => ({
			edges: [...document.querySelectorAll(`#${id} > label`)].map((label) => getComputedStyle(label).borderBlockStartColor),
			chosen: style(`#${id} > label`, "::before").borderBlockStartColor,
		});
		return {
			none: group("none"),
			invalid: group("invalid"),
			valid: group("valid"),
			native: group("native"),
			nativeMatches: /** @type {Element} */ (document.querySelector("#native input")).matches(":user-invalid"),
			ring: style("#invalid > label").outlineColor,
			invalidColor: style("#invalid-ref").color,
			validColor: style("#valid-ref").color,
			focusColor: style("#focus-ref").color,
		};
	});
	expect(read.nativeMatches).toBe(true);
	expect(read.none.edges).not.toContain(read.invalidColor);
	expect(read.none.chosen).not.toBe(read.invalidColor);
	expect(read.invalid.edges).toEqual([read.invalidColor, read.invalidColor]);
	expect(read.invalid.chosen).toBe(read.invalidColor);
	expect(read.valid.edges).toEqual([read.validColor, read.validColor]);
	expect(read.valid.chosen).toBe(read.validColor);
	expect(read.native.edges).toEqual([read.invalidColor, read.invalidColor]);
	expect(read.ring).toBe(read.focusColor);
});
