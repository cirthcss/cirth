const fs = require("node:fs");
const path = require("node:path");
const { AxeBuilder } = require("@axe-core/playwright");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// fieldset.segmented (gh#107): a segmented control that has to remain a
// real radio group. Every test here pins part of that contract: the
// native keyboard model, form submission, the accessible names, a focus
// indicator and a selection signal that survive forced colours, the 44px
// floor, RTL, because each of them is exactly what the upstream pattern
// (inputs set to display: none) gave up.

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
			return {
				value: radio.value,
				left: box.left,
				right: box.right,
				width: box.width,
				height: box.height,
				background: style.backgroundColor,
				opacity: Number(style.opacity),
				outlineStyle: style.outlineStyle,
				outlineWidth: Number.parseFloat(style.outlineWidth),
				startStartRadius: Number.parseFloat(style.borderStartStartRadius),
				endEndRadius: Number.parseFloat(style.borderEndEndRadius),
				radioDisplay: radioStyle.display,
				radioOpacity: Number(radioStyle.opacity),
				radioBorder: Number.parseFloat(radioStyle.borderTopWidth),
				dot: getComputedStyle(radio, "::before").scale,
				radioWidth: radio.getBoundingClientRect().width,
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

test("segments are joined, meet the 44px floor, and keep the radios rendered", async ({
	page,
}) => {
	await render(page);
	const boxes = await segments(page);

	for (const box of boxes) {
		expect(box.height, box.value).toBeGreaterThanOrEqual(44);
		expect(box.width, box.value).toBeGreaterThanOrEqual(44);
		// Rendered, not display: none: that is the upstream failure.
		expect(box.radioDisplay, box.value).not.toBe("none");
		expect(box.radioWidth, box.value).toBeGreaterThan(0);
	}
	// Adjacent segments share one border instead of drawing two.
	for (let index = 1; index < boxes.length; index += 1) {
		expect(boxes[index].left).toBeLessThan(boxes[index - 1].right);
	}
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

test("the selection is not conveyed by colour alone", async ({ page }) => {
	await render(page);
	const [checked, unchecked] = await segments(page);

	expect(checked.background).not.toBe(unchecked.background);
	// The checked radio keeps its dot, a shape on the accent; an empty one
	// has none (specs/choice-marks.md).
	expect(checked.dot).toBe("1");
	expect(unchecked.dot).toBe("0");
});

// Disabled is a neutral state, not a transparency (specs/control-emphasis.md):
// the segment takes the wash every disabled control takes, once, with
// nothing composited at an opacity on the segment or on its radio.
test("a disabled option takes the disabled state once", async ({ page }) => {
	await render(page);
	const all = await segments(page);
	const disabled = all[2];
	const enabled = all[1];

	expect(disabled.opacity).toBe(1);
	expect(disabled.radioOpacity).toBe(1);
	expect(disabled.background).not.toBe(enabled.background);
});

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} browserName
 */
const expectSegmentFocusOutline = async (page, browserName) => {
	const before = (await segments(page))[0];
	expect(before.outlineStyle === "none" || before.outlineWidth === 0).toBe(true);

	await page.keyboard.press(tabKey(browserName));
	const [focused] = await segments(page);
	expect(focused.outlineStyle).toBe("solid");
	expect(focused.outlineWidth).toBeGreaterThan(0);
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

		// The fill is gone; the dot is what still tells the options apart.
		const [checked, unchecked] = await segments(page);
		expect(checked.dot).toBe("1");
		expect(unchecked.dot).toBe("0");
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

// One row or one column (specs/segmented-row-or-column.md): narrower than
// n × 7rem for n options, the group is a column whose first and last
// segments carry the rounded corners; never a wrapped joined line.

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
				// Borders shared, not doubled.
				expect(Math.abs(labels[index].top - (labels[index - 1].bottom - 1)), id).toBeLessThanOrEqual(0.5);
			}
			expect(labels[0].corners, id).toEqual([true, true, false, false]);
			expect(labels.at(-1)?.corners, id).toEqual([false, false, true, true]);
		}
	});
}

test("three short options stay one row at 390px and become a column at 320px", async ({ page }) => {
	const views = group("views", ["List", "Grid", "Map"]);
	await page.setViewportSize({ width: 390, height: 900 });
	await renderAt(page, views);
	expect((await layoutOf(page, "views")).lines).toBe(1);
	await page.setViewportSize({ width: 320, height: 900 });
	await renderAt(page, views);
	expect((await layoutOf(page, "views")).lines).toBe(3);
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
	await page.setViewportSize({ width: 320, height: 900 });
	await renderAt(page, group("views", ["List", "Grid", "Map"]), { direction: "rtl" });
	const column = await layoutOf(page, "views");
	expect(column.lines).toBe(3);
	expect(column.labels[0].corners).toEqual([true, true, false, false]);
});

test("a row narrowed below its labels wraps them between words and keeps every radio round", async ({ page }) => {
	await page.setViewportSize({ width: 700, height: 900 });
	await renderAt(page, group("contexts", contexts, 0));
	const result = await page.locator("#contexts").evaluate((fieldset) => ({
		lines: new Set([...fieldset.querySelectorAll(":scope > label")].map((label) => Math.round(label.getBoundingClientRect().top))).size,
		radios: [...fieldset.querySelectorAll("input")].map((radio) => {
			const box = radio.getBoundingClientRect();
			return Math.abs(box.width - box.height);
		}),
		fits: fieldset.scrollWidth <= fieldset.clientWidth + 1,
	}));
	expect(result.lines).toBe(1);
	expect(result.fits).toBe(true);
	for (const difference of result.radios) expect(difference).toBeLessThanOrEqual(0.5);
});
