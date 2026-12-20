const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { controlHeight } = require("./helpers/density");

// Selected rows (specs/selected-table-rows.md): a body row's checkbox in its
// .selection cell is its only selection source and the cell its only opt-in;
// checked, the row paints a tint of the accent and the checkbox stays the
// non-colour signal.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`table-selection.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");

/** @param {number} i @param {string} [attributes] @param {string} [extra] */
const row = (i, attributes = "", extra = "") => `<tr id="r${i}"><td class="selection"><label id="l${i}"><input type="checkbox" name="record" value="r${i}" id="c${i}" ${attributes}><span class="sr-only">Select record ${i}</span></label></td><th scope="row"><a href="#r${i}" id="a${i}">record-${i}</a></th><td id="t${i}">Ready</td>${extra}</tr>`;

const selectable = (/** @type {string} */ classes = "striped") => `<form id="bulk" method="post"><div class="overflow-auto" tabindex="0" role="region" aria-labelledby="caption"><table class="${classes}" id="t">
	<caption id="caption">Records available for selection</caption>
	<thead><tr><th scope="col" class="selection"><label id="all-label"><input type="checkbox" id="all" checked><span class="sr-only">Select all</span></label></th><th scope="col">Name</th><th scope="col">State</th><th scope="col">Flag</th></tr></thead>
	<tbody>
		${row(0, "", '<td><input type="checkbox" checked id="data-flag" aria-label="Archived"></td>')}
		${row(1, "checked", "<td></td>")}
		${row(2, "", "<td></td>")}
		${row(3, "checked disabled", "<td></td>")}
		${row(4, "", "<td></td>")}
		<tr id="nested"><td class="selection"><label><input type="checkbox" id="c-nested"><span class="sr-only">Select nested</span></label></td><td colspan="3"><table><tbody><tr><td class="selection"><label><input type="checkbox" checked><span class="sr-only">Inner</span></label></td><td>Inner</td></tr></tbody></table></td></tr>
	</tbody></table></div></form>`;

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} markup
 * @param {{ style?: string }} [options]
 */
const render = (page, markup, { style = css } = {}) =>
	setContent(page, `<html lang="en"><head><title>Selection</title><style>${style}</style></head><body><main class="container">${markup}</main></body></html>`);

const fills = () => {
	const probe = document.createElement("i");
	probe.style.backgroundColor = "color-mix(in oklab, var(--cirth-primary) 8%, var(--cirth-surface))";
	/** @type {HTMLElement} */ (document.getElementById("t")).append(probe);
	const tint = getComputedStyle(probe).backgroundColor;
	probe.remove();
	const fill = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.querySelector(`#${id} > :nth-child(2)`))).backgroundColor;
	return { tint, rows: ["r0", "r1", "r2", "r3", "r4", "nested"].map(fill) };
};

test("selection: only a checked row checkbox in its .selection cell tints the row; disabled checked stays tinted, indeterminate does not", async ({ page }) => {
	await render(page, selectable());
	await page.locator("#c4").evaluate((box) => {
		/** @type {HTMLInputElement} */ (box).indeterminate = true;
	});
	const m = await page.evaluate(fills);
	const [r0, r1, r2, r3, r4, nested] = m.rows;
	// r0 has a checked data checkbox and the header's select-all is checked:
	// neither selects it. r0 and r2 keep their stripe.
	expect(r1).toBe(m.tint);
	expect(r3, "disabled and checked: still selected").toBe(m.tint);
	expect(r0).not.toBe(m.tint);
	expect(r2).not.toBe(m.tint);
	expect(r4, "indeterminate, not checked").not.toBe(m.tint);
	expect(nested, "a nested table's checkbox does not select the outer row").not.toBe(m.tint);
	expect(r0, "the stripe stays on unselected odd rows").not.toBe("rgba(0, 0, 0, 0)");
});

test("selection: clicking the label or pressing Space toggles the row; a disabled box does not change; the form submits the checked values", async ({ page }) => {
	await render(page, selectable());
	await page.locator("#l2").click();
	expect((await page.evaluate(fills)).rows[2]).toBe((await page.evaluate(fills)).tint);
	await page.locator("#c2").focus();
	await page.keyboard.press("Space");
	expect((await page.evaluate(fills)).rows[2]).not.toBe((await page.evaluate(fills)).tint);
	await page.locator("#l3").click({ force: true });
	expect(await page.locator("#c3").isChecked()).toBe(true);
	// Clicking the row's text does not select it.
	await page.locator("#t4").click();
	expect(await page.locator("#c4").isChecked()).toBe(false);
	const values = await page.evaluate(() => new FormData(/** @type {HTMLFormElement} */ (document.getElementById("bulk"))).getAll("record"));
	expect(values).toEqual(["r1"]);
});

test("selection: the label fills the row, is at least as wide as a control, and the cell sizes to it", async ({ page }) => {
	await render(page, selectable());
	const m = await page.evaluate(() => {
		const label = /** @type {HTMLElement} */ (document.getElementById("l1")).getBoundingClientRect();
		const row = /** @type {HTMLElement} */ (document.getElementById("r1")).getBoundingClientRect();
		const cell = /** @type {HTMLElement} */ (document.querySelector("#r1 > td.selection")).getBoundingClientRect();
		const box = /** @type {HTMLElement} */ (document.getElementById("c1")).getBoundingClientRect();
		const style = getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("c1")));
		return { label: [label.width, label.height], row: row.height, cell: cell.width, box: [box.width, box.height], margin: style.margin };
	});
	expect(m.label[0]).toBeGreaterThanOrEqual(controlHeight);
	// As tall as the row, its rule aside, and above WCAG 2.5.8's 24px
	// (specs/density-and-metrics.md).
	expect(m.label[1]).toBeCloseTo(m.row - 1, 0);
	expect(m.label[1]).toBeGreaterThanOrEqual(24);
	expect(m.cell - m.label[0], "the column is the label's width").toBeLessThanOrEqual(1);
	// The mark's 20px box; the label around it is the target.
	expect(m.box[0]).toBeCloseTo(20, 0);
	expect(m.margin).toBe("0px");
});

for (const preset of ["", "plain", "material", "metro"]) {
	for (const scheme of /** @type {const} */ (["light", "dark"])) {
		test(`selection (${preset || "default"}, ${scheme}): every text role keeps 4.5:1 on the tint, on the canvas and in a card`, async ({ browser }) => {
			const context = await browser.newContext({ colorScheme: scheme });
			const page = await context.newPage();
			const style = preset ? `${css}${read(`presets/${preset}.css`)}` : css;
			await render(page, `${selectable()}<article><table id="card-table"><tbody>${row(9, "checked", "<td></td>")}</tbody></table></article>`, { style });
			const ratios = await page.evaluate(() => {
				const canvas = document.createElement("canvas");
				canvas.width = canvas.height = 1;
				const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));
				const rgb = (/** @type {string} */ value) => {
					const probe = document.createElement("i");
					probe.style.color = `color-mix(in srgb, ${value} 100%, transparent)`;
					document.body.append(probe);
					const computed = getComputedStyle(probe).color;
					probe.remove();
					const m = computed.match(/color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)/);
					if (m) return m.slice(1, 4).map((c) => Math.min(1, Math.max(0, Number(c))));
					context.fillStyle = computed;
					context.fillRect(0, 0, 1, 1);
					return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((c) => c / 255);
				};
				const lum = (/** @type {number[]} */ c) => {
					const [r, g, b] = c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
					return 0.2126 * r + 0.7152 * g + 0.0722 * b;
				};
				const ratio = (/** @type {number[]} */ a, /** @type {number[]} */ b) => {
					const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
					return (x + 0.05) / (y + 0.05);
				};
				const roles = ["var(--cirth-ink)", "var(--cirth-ink-strong)", "var(--cirth-primary-text)", "var(--cirth-link-visited-color)", "var(--cirth-muted-color)"];
				return ["r1", "r9"].map((id) => {
					const cell = /** @type {HTMLElement} */ (document.querySelector(`#${id} > :nth-child(3)`));
					const tint = rgb(getComputedStyle(cell).backgroundColor);
					return Math.min(...roles.map((role) => {
						const probe = document.createElement("span");
						probe.style.color = role;
						cell.append(probe);
						const colour = rgb(getComputedStyle(probe).color);
						probe.remove();
						return ratio(colour, tint);
					}));
				});
			});
			for (const value of ratios) expect(value).toBeGreaterThanOrEqual(4.5);
			await context.close();
		});
	}
}

test("selection: a field in a selected row paints the row's tint; the checkbox stays visible in forced colours and print", async ({ page }) => {
	await render(page, `<table id="t"><tbody><tr id="r"><td class="selection"><label><input type="checkbox" checked id="c"><span class="sr-only">Select</span></label></td><td><input aria-label="Quantity" value="2" id="field"></td><td id="text">Ready</td></tr></tbody></table>`);
	const m = await page.evaluate(() => [getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("field"))).backgroundColor, getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("text"))).backgroundColor]);
	expect(m[0]).toBe(m[1]);
	await page.emulateMedia({ forcedColors: "active" });
	const forced = await page.evaluate(() => {
		const s = getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("c")));
		return [s.borderTopStyle, s.borderTopWidth, s.borderTopColor];
	});
	expect(forced[0]).toBe("solid");
	expect(forced[2]).not.toBe("rgba(0, 0, 0, 0)");
	await page.emulateMedia({ forcedColors: "none", media: "print" });
	const print = await page.evaluate(() => {
		const s = getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("c")));
		return [s.printColorAdjust, /** @type {HTMLInputElement} */ (document.getElementById("c")).checked, getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("c")), "::before").display];
	});
	expect(print).toEqual(["exact", true, "block"]);
});

test("selection: no row cursor, no ARIA grid, no aria-selected", async ({ page }) => {
	await render(page, selectable());
	const m = await page.evaluate(() => ({ cursor: getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("t1"))).cursor, role: document.getElementById("t")?.getAttribute("role"), selected: document.querySelector("[aria-selected]") }));
	expect(m).toEqual({ cursor: "auto", role: null, selected: null });
});

test("selection is a class: the classless builds have none", () => {
	for (const file of ["cirth.classless.css", "cirth.classless.scoped.css"]) {
		expect(read(file)).not.toContain(".selectable");
		expect(read(file)).not.toContain(".selection");
	}
});
