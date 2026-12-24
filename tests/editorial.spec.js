const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// The editorial layer (specs/editorial-layer.md): one class, `.editorial`,
// in an opt-in stylesheet loaded after Cirth and any preset. On `html` it
// gives the whole page the reading presentation; on any other element, that
// region alone. Loaded without the class, it changes nothing.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`editorial.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const core = read("cirth.css");
const editorial = read("cirth.editorial.css");

/** @param {string} id */
const content = (id) => `<section id="${id}">
	<h1 id="${id}-h1">Release notes</h1>
	<p id="${id}-p">Running text of the page, long enough to be a paragraph.</p>
	<h2 id="${id}-h2">Highlights</h2>
	<p>What changed.</p>
	<h3 id="${id}-h3">Forms</h3>
	<p>Fields and labels.</p>
	<h6 id="${id}-h6">Small title</h6>
	<form><label id="${id}-label">Name <input type="text" id="${id}-field"></label><label><input type="checkbox" id="${id}-check"> Remember</label></form>
	<div class="overflow-auto"><table><tbody><tr><td>One</td></tr><tr id="${id}-row"><td>Two</td></tr><tr><td>Three</td></tr></tbody></table></div>
</section>`;

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} id
 */
const measure = (page, id) => page.evaluate((id) => {
	/** @param {string} suffix */
	const element = (suffix) => /** @type {HTMLElement} */ (document.getElementById(`${id}-${suffix}`));
	/** @param {string} suffix */
	const style = (suffix) => getComputedStyle(element(suffix));
	const section = /** @type {HTMLElement} */ (document.getElementById(id));
	const probe = document.createElement("i");
	probe.style.cssText = "display: block; position: absolute;";
	section.append(probe);
	/** @param {string} name */
	const token = (name) => {
		probe.style.inlineSize = `var(${name})`;
		return Number.parseFloat(getComputedStyle(probe).inlineSize);
	};
	const out = {
		text: Number.parseFloat(style("p").fontSize),
		leading: Number.parseFloat(style("p").lineHeight),
		h1: [Number.parseFloat(style("h1").fontSize), Number.parseFloat(style("h1").lineHeight)],
		h2: [Number.parseFloat(style("h2").fontSize), Number.parseFloat(style("h2").lineHeight)],
		h3: Number.parseFloat(style("h3").fontSize),
		h6: Number.parseFloat(style("h6").fontSize),
		// The space above a heading: a section step before h2, a group step before h3.
		beforeH2: Number.parseFloat(style("h2").marginTop),
		beforeH3: Number.parseFloat(style("h3").marginTop),
		label: Number.parseFloat(getComputedStyle(element("label")).fontSize),
		field: element("field").getBoundingClientRect().height,
		check: element("check").getBoundingClientRect().width,
		row: element("row").getBoundingClientRect().height,
		spacing: token("--cirth-spacing"),
		space4: token("--cirth-space-4"),
		cap: token("--cirth-container-max-width"),
		radius: token("--cirth-border-radius"),
	};
	probe.remove();
	return out;
}, id);

/** @param {string} [head] @param {string} [body] @param {string} [htmlClass] */
const doc = (head = "", body = "", htmlClass = "") => `<html lang="en"${htmlClass ? ` class="${htmlClass}"` : ""}><head><title>Editorial</title><style>${core}</style>${head}</head><body><main class="container">${body}</main></body></html>`;

const reading = {
	text: 16,
	leading: 24,
	h1: [40, 48],
	h2: [34, 40],
	h3: 28,
	h6: 16,
	beforeH2: 48,
	beforeH3: 32,
	label: 14,
	field: 42,
	check: 20,
	row: 44,
	spacing: 16,
	space4: 16,
	cap: 960,
	radius: 6,
};

const application = {
	text: 14,
	leading: 20,
	h1: [26, 32],
	h2: [22, 28],
	h3: 20,
	h6: 14,
	beforeH2: 24,
	beforeH3: 24,
	label: 13,
	field: 36,
	check: 20,
	row: 32,
	spacing: 16,
	space4: 16,
	radius: 6,
};

// A row in the middle of a body, its rule included; away from the default
// base a row is laid out to a whole pixel, so it is compared to half a
// pixel.
/** @param {number} actual @param {number} expected */
const expectRow = (actual, expected) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(0.5);

/**
 * @param {Record<string, number | number[]>} actual
 * @param {Record<string, number | number[]>} expected
 * @param {string} label
 */
const expectMetrics = (actual, expected, label) => {
	for (const [key, value] of Object.entries(expected)) {
		if (key === "row") {
			expectRow(/** @type {number} */ (actual.row), /** @type {number} */ (value));
			continue;
		}
		const values = Array.isArray(value) ? value : [value];
		const got = /** @type {number[]} */ ([actual[key]].flat());
		values.forEach((v, i) => expect(got[i], `${label}: ${key}`).toBeCloseTo(v, 0));
	}
};

test.beforeEach(async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 1600 });
});

test("on html it gives the whole page the reading presentation", async ({ page }) => {
	await setContent(page, doc(`<style>${editorial}</style>`, content("whole"), "editorial"));
	expectMetrics(await measure(page, "whole"), reading, "html.editorial");
	// The root keeps the reader's 100%, so rem is unchanged.
	expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe("16px");
});

test("on a section it reads in that region and leaves the screen around it", async ({ page }) => {
	await setContent(page, doc(`<style>${editorial}</style>`, `${content("app")}<article class="editorial" id="region-wrap">${content("region")}</article>`));
	expectMetrics(await measure(page, "region"), reading, "region");
	expectMetrics(await measure(page, "app"), application, "screen around it");
});

test("loaded without the class it changes nothing", async ({ page }) => {
	await setContent(page, doc("", content("before")));
	const before = await measure(page, "before");
	await setContent(page, doc(`<style>${editorial}</style>`, content("before")));
	expect(await measure(page, "before")).toEqual(before);
});

test("with a preset it keeps the preset's identity and flow knob", async ({ page }) => {
	const metro = read("presets/metro.css");
	await setContent(page, doc(`<style>${metro}</style><style>${editorial}</style>`, content("metro"), "editorial"));
	const m = await measure(page, "metro");
	// Metro's 20px knob holds: the section step is three of it, the group two.
	expect(m.spacing).toBeCloseTo(20, 1);
	expect(m.beforeH2).toBeCloseTo(60, 0);
	expect(m.beforeH3).toBeCloseTo(40, 0);
	expect(m.text).toBeCloseTo(16, 1);
	expect(m.h1[0]).toBeCloseTo(40, 1);
	const weight = await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.getElementById("metro-h1"))).fontWeight);
	expect(weight, "Metro's semilight headings").toBe("350");
	expect(m.radius, "Metro's square corners").toBe(0);
});

test("a base set on .editorial moves the region's sizes with it", async ({ page }) => {
	await setContent(page, doc(`<style>${editorial}</style><style>.editorial { --cirth-base-size: 1.125rem; }</style>`, `<article class="editorial">${content("large")}</article>`));
	const m = await measure(page, "large");
	const ratio = 18 / 16;
	expect(m.text).toBeCloseTo(18, 1);
	expect(m.h1[0]).toBeCloseTo(40 * ratio, 1);
	// The spacing scale follows the component knob, the page's.
	expect(m.space4).toBeCloseTo(16, 1);
	expectRow(m.row, 44 * ratio);
	expect(m.check).toBeCloseTo(20 * ratio, 0);
	expect(m.radius, "radii do not follow the base").toBe(6);
});

test("the region keeps the page's knob; set on the region, the knob moves its whole rhythm", async ({ page }) => {
	/** @param {string} css */
	const rhythm = async (css) => {
		await setContent(page, doc(`<style>${editorial}</style><style>${css}</style>`, `<article class="editorial"><p id="one">One.</p><p id="two">Two.</p><h2 id="section">Section</h2><p>Three.</p></article>`));
		return page.evaluate(() => {
			/** @param {string} id */
			const element = (id) => /** @type {Element} */ (document.getElementById(id));
			return {
				text: Number.parseFloat(getComputedStyle(element("one")).fontSize),
				paragraphs: Math.round(element("two").getBoundingClientRect().top - element("one").getBoundingClientRect().bottom),
				section: Math.round(Number.parseFloat(getComputedStyle(element("section")).marginTop)),
			};
		});
	};
	expect(await rhythm("")).toEqual({ text: 16, paragraphs: 16, section: 48 });
	// A base on the region: the text grows, the rhythm is still the page's.
	expect(await rhythm(".editorial { --cirth-base-size: 1.125rem; }")).toEqual({ text: 18, paragraphs: 16, section: 48 });
	// The knob on the region too: every step follows it, the line and
	// element steps included.
	expect(await rhythm(".editorial { --cirth-base-size: 1.125rem; --cirth-spacing: 1.125rem; }")).toEqual({ text: 18, paragraphs: 18, section: 54 });
});

// A segmented group's thresholds are in em of the group, so in a 16px
// region they are a seventh wider: a row from there holds its words whole,
// and a pixel below it the group is a column (specs/base-size.md).
test("a segmented group in a region turns into a column at thresholds that follow its text", async ({ page }) => {
	for (const [name, options] of /** @type {[string, string[]][]} */ ([
		["billing", ["Monthly", "Yearly", "Lifetime"]],
		["sections", ["Overview", "Activity", "Settings", "Members"]],
	])) {
		const threshold = Math.ceil((options.length <= 3 ? 80 : 88) * options.length * (16 / 14));
		for (const width of [threshold - 1, threshold, threshold + 16]) {
			await setContent(page, doc(`<style>${editorial}</style>`, `<article class="editorial"><div style="inline-size: ${width}px"><fieldset class="segmented" id="${name}"><legend>${name}</legend>${options.map((option, index) => `<label><input type="radio" name="${name}"${index ? "" : " checked"}> ${option}</label>`).join("")}</fieldset></div></article>`));
			const state = await page.evaluate((name) => {
				const labels = [.../** @type {Element} */ (document.getElementById(name)).querySelectorAll(":scope > label")];
				const lines = new Set(labels.map((label) => Math.round(label.getBoundingClientRect().top))).size;
				const whole = labels.every((label) => {
					const node = /** @type {Text} */ ([...label.childNodes].find((child) => child.nodeType === Node.TEXT_NODE && child.textContent?.trim()));
					const range = document.createRange();
					range.selectNodeContents(node);
					return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size === 1;
				});
				return { lines, whole };
			}, name);
			if (width < threshold) expect(state.lines, `${name} at ${width}px`).toBe(options.length);
			else expect(state, `${name} at ${width}px`).toEqual({ lines: 1, whole: true });
		}
	}
});

// The documented recipe for a region under a screen's title: two steps down
// the layer's ladder, on the layer's own scale (docs/src/pages/editorial.md).
test("the recipe for a region under a screen's title puts its h2 and h3 under the screen's h1", async ({ page }) => {
	const recipe = ".release-notes { --cirth-h2-font-size: var(--cirth-font-size-2xl); --cirth-h3-font-size: var(--cirth-font-size-xl); }";
	for (const base of ["", ".editorial { --cirth-base-size: 1.125rem; }"]) {
		await setContent(page, doc(`<style>${editorial}</style><style>${recipe}${base}</style>`, `<header class="toolbar"><h1 id="screen">Deployments</h1></header><article class="editorial release-notes"><h2 id="h2">What changed</h2><p>Text.</p><h3 id="h3">Upgrade notes</h3><p>Text.</p></article>`));
		const sizes = await page.evaluate(() => ["screen", "h2", "h3"].map((id) => Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById(id))).fontSize)));
		const ratio = base ? 18 / 16 : 1;
		expect(sizes[0], "the screen's title").toBeCloseTo(26, 1);
		expect(sizes[1], "h2").toBeCloseTo(24 * ratio, 1);
		expect(sizes[2], "h3").toBeCloseTo(20 * ratio, 1);
	}
});

test("in the scoped build it works on the scope root and inside it", async ({ page }) => {
	await setContent(page, `<html lang="en"><head><title>Editorial</title><style>${read("cirth.scoped.css")}</style><style>${editorial}</style></head><body>
		<div class="cirth editorial" id="root-wrap">${content("root")}</div>
		<div class="cirth" id="outer-wrap">${content("outer")}<section class="editorial">${content("inner")}</section></div>
	</body></html>`);
	for (const id of ["root", "inner"]) {
		const m = await measure(page, id);
		expect(m.text, id).toBeCloseTo(16, 1);
		expect(m.h1[0], id).toBeCloseTo(40, 1);
		expectRow(m.row, 44);
	}
	const outer = await measure(page, "outer");
	expect(outer.text).toBeCloseTo(14, 1);
	expectRow(outer.row, 32);
});

// The classless builds take the layer as their one class, from the separate
// stylesheet (specs/classless-applications.md): on html the whole page reads,
// and the body's landmarks stop at the 960px measure.
test("in the classless builds, html.editorial gives the reading presentation and the landmarks stop at 960px", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 1600 });
	// A table takes the landmark's whole track, where running text keeps its
	// own measure.
	const wide = `<table id="wide"><tbody><tr><td>One</td><td>Two</td><td>Three</td></tr></tbody></table>`;
	await setContent(page, `<html lang="en" class="editorial"><head><title>Editorial</title><style>${read("cirth.classless.css")}</style><style>${editorial}</style></head><body><main>${content("classless")}${wide}</main></body></html>`);
	expectMetrics(await measure(page, "classless"), { ...reading, cap: 960 }, "classless html.editorial");
	expect(await page.locator("#wide").evaluate((el) => el.getBoundingClientRect().width)).toBeLessThanOrEqual(960);
	await setContent(page, `<html lang="en"><head><title>Editorial</title><style>${read("cirth.classless.css")}</style></head><body><main>${wide}</main></body></html>`);
	expect(await page.locator("#wide").evaluate((el) => el.getBoundingClientRect().width), "without the layer the landmark takes the full width").toBeGreaterThan(960);
});

test("in the classless scoped build it works on the scope root", async ({ page }) => {
	await setContent(page, `<html lang="en"><head><title>Editorial</title><style>${read("cirth.classless.scoped.css")}</style><style>${editorial}</style></head><body>
		<div class="cirth editorial">${content("root")}</div>
		<div class="cirth">${content("outer")}</div>
	</body></html>`);
	const root = await measure(page, "root");
	expect(root.text).toBeCloseTo(16, 1);
	expect(root.h1[0]).toBeCloseTo(40, 1);
	expectRow(root.row, 44);
	const outer = await measure(page, "outer");
	expect(outer.text).toBeCloseTo(14, 1);
	expectRow(outer.row, 32);
});

test("an article that takes the class keeps a card's inset, whatever the preset's knob, in every build", async ({ page }) => {
	const metro = read("presets/metro.css");
	/** @type {[string, (markup: string) => string][]} */
	const builds = [
		["cirth.css", (markup) => markup],
		["cirth.scoped.css", (markup) => `<div class="cirth">${markup}</div>`],
		["cirth.classless.css", (markup) => markup],
		["cirth.classless.scoped.css", (markup) => `<div class="cirth">${markup}</div>`],
	];
	for (const [build, wrap] of builds) {
		await setContent(page, `<html lang="en"><head><title>Editorial</title><style>${read(build)}</style><style>${metro}</style><style>${editorial}</style></head><body><main class="container">${wrap(`<article class="editorial" id="card"><h2>Notes</h2><p>Text.</p></article>`)}</main></body></html>`);
		const inset = await page.evaluate(() => {
			const card = getComputedStyle(/** @type {Element} */ (document.getElementById("card")));
			return [card.paddingTop, card.paddingInlineStart];
		});
		expect(inset, build).toEqual(["16px", "16px"]);
	}
});

test("scrolling tables keep single-line headers and 160px row heads in core, wrap headers with a 120px floor in .editorial, and let body td wrap in both", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 900 });
	const table = (/** @type {string} */ id) => `<div class="overflow-auto" id="${id}-scroll" tabindex="0" role="region" aria-label="${id}"><table>
		<thead><tr><th id="${id}-ch">Area</th><th>What it sets</th><th>M3 source</th><th class="numeric">Rows</th></tr></thead>
		<tbody>
			<tr><th scope="row" id="${id}-rh">Colour</th><td id="${id}-td">Accent, canvas, ink, muted and secondary text and the contrast surface across light and dark schemes.</td><td>Color roles</td><td class="numeric" id="${id}-num">12 rows</td></tr>
			<tr><th scope="row" id="${id}-code-rh"><code>--cirth-primary</code></th><td>The accent input token.</td><td>Primary</td><td class="numeric">1 row</td></tr>
		</tbody>
	</table></div>`;
	const editorialProse = `<div class="overflow-auto" id="ed-prose-scroll" tabindex="0" role="region" aria-label="Reference"><table>
		<thead><tr><th>Area</th><th>What it sets</th><th>M3 source</th></tr></thead>
		<tbody><tr><td>Colour</td><td>Accent, canvas, ink, muted and secondary text across light and dark schemes.</td><td><a href="#">Color roles</a></td></tr></tbody>
	</table></div>`;
	await setContent(page, doc(`<style>${editorial}</style>`, `<div style="max-inline-size: 358px">${table("core")}<section class="editorial">${table("ed")}${editorialProse}</section></div>`));
	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		const scroll = (/** @type {string} */ id) => {
			const el = /** @type {HTMLElement} */ (document.getElementById(id));
			return { scrollW: el.scrollWidth, clientW: el.clientWidth };
		};
		return {
			core: { ch: s("core-ch").whiteSpace, rh: s("core-rh").whiteSpace, td: s("core-td").whiteSpace, num: s("core-num").whiteSpace, rhMin: Number.parseFloat(s("core-rh").minInlineSize), codeRhMin: Number.parseFloat(s("core-code-rh").minInlineSize) },
			ed: { ch: s("ed-ch").whiteSpace, rh: s("ed-rh").whiteSpace, td: s("ed-td").whiteSpace, num: s("ed-num").whiteSpace, rhMin: Number.parseFloat(s("ed-rh").minInlineSize), codeRhMin: Number.parseFloat(s("ed-code-rh").minInlineSize) },
			prose: scroll("ed-prose-scroll"),
		};
	});
	expect(m.core).toEqual({ ch: "nowrap", rh: "nowrap", td: "normal", num: "nowrap", rhMin: 160, codeRhMin: 160 });
	expect(m.ed).toEqual({ ch: "normal", rh: "normal", td: "normal", num: "nowrap", rhMin: 120, codeRhMin: 136 });
	expect(m.prose.scrollW, "editorial 3-column prose table fits 358px without horizontal scroll").toBeLessThanOrEqual(m.prose.clientW);
});

test("the screen builds do not carry the class", async () => {
	for (const file of ["cirth.css", "cirth.classless.css", "cirth.scoped.css", "cirth.classless.scoped.css"]) {
		expect(read(file), file).not.toContain(".editorial");
	}
});
