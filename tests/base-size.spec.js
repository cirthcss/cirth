const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// One root token, --cirth-base-size, from which the font sizes, the spacing
// scale and the text-bound metrics derive (specs/base-size.md). A size of
// text keeps its ratio to the base; an object or a measure (a checkbox, a
// step of the spacing scale, a dialog's width) keeps its pixels while the
// text is between 14 and 16px and follows it outside, at the ratio of the
// nearer end. At the default, 0.875rem, every value is the pixel it had;
// radii, borders and the touch floors never move. Away from the default a
// length is not a whole pixel, and the engines keep layout lengths to 1/64px
// (Firefox 1/60px), so a scaled value is compared to 0.05px.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`base-size.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

// Sizes of text, at the default base, in pixels: they keep their ratio to it.
const text = {
	"--cirth-base-size": 14,
	"--cirth-font-size-xs": 12,
	"--cirth-font-size-sm": 13,
	"--cirth-font-size-md": 14,
	"--cirth-font-size-lg": 18,
	"--cirth-font-size-7xl": 56,
	"--cirth-label-font-size": 13,
	"--cirth-meta-font-size": 12,
	"--cirth-h1-font-size": 26,
	"--cirth-h5-font-size": 16,
	"--cirth-h6-font-size": 14,
	"--cirth-table-row-height": 32,
};

// Objects and measures, in pixels: the same from 14 to 16px of text.
const objects = {
	"--cirth-space-1": 4,
	"--cirth-space-3": 12,
	"--cirth-space-24": 96,
	"--cirth-spacing": 16,
	"--cirth-flow-group": 24,
	"--cirth-flow-chapter": 32,
	"--cirth-grid-min-column": 256,
	"--cirth-row-min-column": 192,
	"--cirth-modal-max-width": 700,
};

// Drawing details: not derived from the base.
const fixed = {
	"--cirth-radius-sm": 4,
	"--cirth-radius-md": 6,
	"--cirth-radius-xl": 12,
	"--cirth-border-width": 1,
	"--cirth-border-width-2": 2,
};

const markup = `<main class="container">
	<p id="text">Running text</p>
	<h1 id="title">Title</h1>
	<form><label><input type="checkbox" id="check"> Remember</label><label>Name <input type="text" id="field"></label></form>
</main>`;

/**
 * Every token above, resolved on an element, and a few rendered metrics.
 *
 * @param {import("@playwright/test").Page} page
 * @param {string} [scope] a selector the probes go inside
 */
const measure = (page, scope = "body") => page.evaluate(({ names, scope }) => {
	const root = /** @type {Element} */ (document.querySelector(scope));
	const probe = document.createElement("i");
	probe.style.cssText = "display: block; position: absolute;";
	root.append(probe);
	/** @type {Record<string, number>} */
	const out = {};
	for (const name of names) {
		probe.style.inlineSize = `var(${name})`;
		out[name] = Number.parseFloat(getComputedStyle(probe).inlineSize);
	}
	probe.remove();
	/** @param {string} selector */
	const element = (selector) => /** @type {Element} */ (root.querySelector(selector));
	out.text = Number.parseFloat(getComputedStyle(element("p")).fontSize);
	out.title = Number.parseFloat(getComputedStyle(element("h1")).fontSize);
	out.check = element("[type=checkbox]").getBoundingClientRect().width;
	out.fieldBorder = Number.parseFloat(getComputedStyle(element("[type=text]")).borderTopWidth);
	return out;
}, { names: [...Object.keys(text), ...Object.keys(objects), ...Object.keys(fixed)], scope });

/** @param {import("@playwright/test").Page} page @param {string} [css] */
const render = (page, css = "") => setContent(page, `<html lang="en"><head><title>Base</title><style>${read("cirth.css")}</style><style>${css}</style></head><body>${markup}</body></html>`);

// An object's pixels at a base of `base` pixels: the designed value from 14
// to 16, the base's ratio to the nearer end outside.
/** @param {number} px @param {number} base */
const object = (px, base) => (base < 14 ? (px * base) / 14 : base > 16 ? (px * base) / 16 : px);

test.beforeEach(async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
});

test("at the default base every derived value is the pixel it had", async ({ page }) => {
	await render(page);
	const m = await measure(page);
	for (const [name, px] of Object.entries({ ...text, ...objects, ...fixed })) expect(m[name], name).toBeCloseTo(px, 2);
	expect(m.text).toBeCloseTo(14, 2);
	expect(m.title).toBeCloseTo(26, 2);
	// The checkbox box is 1.5em of its own size, an object.
	expect(m.check).toBeCloseTo(20, 1);
});

for (const base of [12, 15, 16, 20]) {
	test(`at a base of ${base}px text keeps its ratio, objects and spaces take three stretches, radii and borders stay`, async ({ page }) => {
		await render(page, `:root { --cirth-base-size: ${base / 16}rem; }`);
		const m = await measure(page);
		for (const [name, px] of Object.entries(text)) expect(m[name], name).toBeCloseTo((px * base) / 14, 1);
		for (const [name, px] of Object.entries(objects)) expect(m[name], name).toBeCloseTo(object(px, base), 1);
		for (const [name, px] of Object.entries(fixed)) expect(m[name], name).toBeCloseTo(px, 2);
		expect(m.text).toBeCloseTo(base, 1);
		expect(m.title).toBeCloseTo((26 * base) / 14, 1);
		expect(m.check, "a 20px checkbox").toBeCloseTo(object(20, base), 1);
		expect(m.fieldBorder).toBe(1);
	});
}

test("a token set directly still wins over its derivation", async ({ page }) => {
	await render(page, ":root { --cirth-base-size: 1.25rem; --cirth-space-3: 10px; --cirth-h1-font-size: 2rem; }");
	const m = await measure(page);
	expect(m["--cirth-space-3"]).toBe(10);
	expect(m.title).toBe(32);
	expect(m["--cirth-spacing"], "the other values still follow the base").toBeCloseTo(20, 1);
});

test("a base on a theme root draws that region at its base; a base set on a plain element is not enough", async ({ page }) => {
	// In the scoped build `.cirth` is the theme root, so a region that sets
	// its base there gets every derived token again. On a plain element the
	// derived tokens keep the value computed on the root: the region must
	// redeclare them (specs/base-size.md, the editorial layer).
	await setContent(page, `<html lang="en"><head><title>Base</title><style>${read("cirth.scoped.css")}</style></head><body>
		<div class="cirth" id="app">${markup}</div>
		<div class="cirth" id="reading" style="--cirth-base-size: 1.25rem">${markup}</div>
		<div class="cirth" id="outer"><div id="plain" style="--cirth-base-size: 1.25rem">${markup}</div></div>
	</body></html>`);
	const app = await measure(page, "#app");
	const reading = await measure(page, "#reading");
	const plain = await measure(page, "#plain");
	expect(app.text).toBeCloseTo(14, 2);
	expect(app["--cirth-space-3"]).toBeCloseTo(12, 2);
	expect(reading.text).toBeCloseTo(20, 2);
	expect(reading["--cirth-space-3"]).toBeCloseTo(15, 1);
	expect(reading["--cirth-radius-md"]).toBeCloseTo(6, 2);
	expect(plain["--cirth-base-size"]).toBe(20);
	expect(plain.text, "the derived size was computed on the theme root").toBeCloseTo(14, 2);
});

test("the DTCG export resolves each derived size at the default base and keeps its CSS", async () => {
	for (const scheme of ["light", "dark"]) {
		const tokens = JSON.parse(read(`tokens/${scheme}.tokens.json`));
		expect(tokens["base-size"].$value, scheme).toEqual({ value: 0.875, unit: "rem" });
		expect(tokens["base-unit"], scheme).toBeUndefined();
		expect(tokens["font-size-md"].$value, scheme).toBe("{base-size}");
		expect(tokens["font-size-lg"].$value, scheme).toEqual({ value: 1.125, unit: "rem" });
		expect(tokens["space-3"].$value, scheme).toEqual({ value: 0.75, unit: "rem" });
		expect(tokens["space-3"].$extensions["com.github.cirthcss"].css, scheme).toBe("calc(var(--cirth-component-spacing) * 12 / 16)");
		expect(tokens["component-spacing"].$value, scheme).toEqual({ value: 1, unit: "rem" });
		expect(tokens["spacing"].$value, scheme).toEqual({ value: 1, unit: "rem" });
		expect(tokens["modal-max-width"].$value, scheme).toEqual({ value: 43.75, unit: "rem" });
		expect(tokens["table-row-height"].$value, scheme).toEqual({ value: 2, unit: "rem" });
		expect(tokens["flow-element"].$value, scheme).toBe("{spacing}");
		const unrepresented = tokens.$extensions["com.github.cirthcss"].unrepresented;
		expect(Object.keys(unrepresented).filter((name) => name.startsWith("space-") || name.startsWith("font-size-")), scheme).toEqual([]);
	}
});

// Three inputs (specs/base-size.md): the base sets the text and the objects
// bound to it, --cirth-component-spacing the space inside the components
// (the spacing scale), --cirth-spacing the rhythm between blocks. Each knob
// leaves what the others set, and neither moves a control or a row.
const screen = `<main class="container">
	<p id="one">One.</p><p id="two">Two.</p>
	<article class="card" id="card"><p>Card.</p></article>
	<div class="notice" id="notice">Saved.</div>
	<div class="overflow-auto"><table><tbody><tr><td id="cell">One</td></tr><tr id="row"><td>Two</td></tr><tr><td>Three</td></tr></tbody></table></div>
	<form><label><input type="checkbox" id="check"> Remember</label><label>Name <input type="text" id="field"></label></form>
	<div popover id="pop">Menu</div>
</main>`;

/** @param {import("@playwright/test").Page} page @param {string} css @param {string} [wrap] */
const knobs = async (page, css, wrap = "") => {
	const body = wrap ? `<main class="container"><section class="${wrap}">${screen}</section></main>` : screen;
	await setContent(page, `<html lang="en"><head><title>Knobs</title><style>${read("cirth.css")}</style><style>${read("cirth.editorial.css")}</style><style>${css}</style></head><body>${body}</body></html>`);
	await page.evaluate(() => /** @type {HTMLElement} */ (document.getElementById("pop")).showPopover());
	return page.evaluate(() => {
		/** @param {string} id */
		const element = (id) => /** @type {Element} */ (document.getElementById(id));
		/** @param {string} id */
		const style = (id) => getComputedStyle(element(id));
		return {
			text: Number.parseFloat(style("one").fontSize),
			paragraphs: Math.round(element("two").getBoundingClientRect().top - element("one").getBoundingClientRect().bottom),
			card: Number.parseFloat(style("card").paddingInlineStart),
			notice: Number.parseFloat(style("notice").paddingInlineStart),
			cell: Number.parseFloat(style("cell").paddingInlineStart),
			popover: Number.parseFloat(style("pop").paddingInlineStart),
			row: Math.round(element("row").getBoundingClientRect().height),
			field: Math.round(element("field").getBoundingClientRect().height),
			check: Math.round(element("check").getBoundingClientRect().width),
		};
	});
};

test("the component knob moves the space inside the components, and not the rhythm, the text or a target", async ({ page }) => {
	const base = await knobs(page, "");
	expect(base).toEqual({ text: 14, paragraphs: 16, card: 16, notice: 16, cell: 12, popover: 12, row: 32, field: 36, check: 20 });
	const tight = await knobs(page, ":root { --cirth-component-spacing: 0.75rem; }");
	expect(tight).toEqual({ ...base, card: 12, notice: 12, cell: 9, popover: 9 });
});

test("the rhythm knob moves the space between blocks, and not the components", async ({ page }) => {
	const base = await knobs(page, "");
	const open = await knobs(page, ":root { --cirth-spacing: 1.25rem; }");
	expect(open).toEqual({ ...base, paragraphs: 20 });
});

test("a region keeps the page's knobs, and a knob set on the region moves its components", async ({ page }) => {
	const page14 = await knobs(page, ":root { --cirth-component-spacing: 0.75rem; }", "editorial");
	expect(page14.text).toBe(16);
	expect(page14.card, "the page's component knob").toBe(12);
	const own = await knobs(page, ".editorial { --cirth-component-spacing: 1.25rem; }", "editorial");
	expect(own.card, "the region's own component knob").toBe(20);
	expect(own.paragraphs, "the rhythm is still the page's").toBe(16);
});
