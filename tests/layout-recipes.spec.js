const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// The application shell and the side-by-side labels are recipes, not Cirth
// (specs/application-layout.md): the snippets in docs/src/content/demos/
// carry their own CSS. This checks them as published, over Cirth alone.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`layout-recipes.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");
const demo = (/** @type {string} */ name) => fs.readFileSync(path.join(__dirname, "..", "docs", "src", "content", "demos", `${name}.html`), "utf8");
const shell = demo("recipe-app-shell");
const sideLabels = demo("recipe-side-labels");

/**
 * @param {import("@playwright/test").Browser} browser
 * @param {{ width: number, height?: number, scheme?: "light" | "dark", forced?: boolean, dir?: string, head?: string }} options
 * @param {string} body
 */
const open = async (browser, { width, height = 900, scheme = "light", forced = false, dir = "ltr", head = "" }, body) => {
	const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, forcedColors: forced ? "active" : "none", reducedMotion: "reduce" });
	const page = await context.newPage();
	await setContent(page, `<html lang="en" dir="${dir}"><head><title>Recipe</title><style>${css}</style>${head}</head><body>${body}</body></html>`);
	return { context, page };
};

// WCAG 1.4.12's text spacing, as a reader's style sheet sets it.
const textSpacing = "<style>* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }</style>";

const shellBoxes = () => {
	const box = (/** @type {string} */ selector) => {
		const r = /** @type {Element} */ (document.querySelector(selector)).getBoundingClientRect();
		return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height };
	};
	const header = /** @type {Element} */ (document.querySelector("body > header"));
	const edge = getComputedStyle(header, "::after");
	const main = /** @type {Element} */ (document.querySelector("body > main"));
	return {
		aside: box("body > aside"),
		header: box("body > header"),
		main: box("body > main"),
		crumb: box("body > header > nav"),
		search: box("body > header > search"),
		contentStart: main.getBoundingClientRect().left + Number.parseFloat(getComputedStyle(main).paddingLeft),
		edgeStart: header.getBoundingClientRect().left + Number.parseFloat(edge.left),
		overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
	};
};

for (const width of [1440, 768]) {
	test(`shell (${width}px): a sidebar beside a top bar and a work area, the bar's edge from the content's start`, async ({ browser }) => {
		const { context, page } = await open(browser, { width }, shell);
		const m = await page.evaluate(shellBoxes);
		expect(m.aside.width).toBeCloseTo(240, 0);
		expect(m.header.left).toBeCloseTo(240, 0);
		expect(m.main.left).toBeCloseTo(240, 0);
		expect(m.main.top).toBeCloseTo(m.header.bottom, 0);
		expect(m.edgeStart).toBeCloseTo(m.contentStart, 0);
		expect(m.overflow).toBe(0);
		// The current item's bar lies on the sidebar's edge, and the brand's
		// text on the axis of the items' text.
		const side = await page.evaluate(() => {
			const current = /** @type {Element} */ (document.querySelector("body > aside nav a[aria-current='page']"));
			const words = document.createRange();
			words.selectNodeContents(current);
			const brand = document.createRange();
			brand.selectNodeContents(/** @type {Element} */ (document.querySelector("body > aside > .app-brand")));
			return {
				aside: /** @type {Element} */ (document.querySelector("body > aside")).getBoundingClientRect().left,
				bar: current.getBoundingClientRect().left + Number.parseFloat(getComputedStyle(current, "::after").left),
				text: words.getBoundingClientRect().left,
				brand: brand.getBoundingClientRect().left,
			};
		});
		expect(side.bar).toBeCloseTo(side.aside, 0);
		expect(side.brand).toBeCloseTo(side.text, 0);
		// With the bar outside the item, its ring keeps the others' inset.
		const offsets = await page.evaluate(() => {
			const [first, current] = /** @type {HTMLElement[]} */ ([...document.querySelectorAll("body > aside nav a")]);
			const read = (/** @type {HTMLElement} */ link) => {
				link.focus({ focusVisible: true });
				return link.matches(":focus-visible") ? getComputedStyle(link).outlineOffset : null;
			};
			return { other: read(first), current: read(current), currentIs: current.getAttribute("aria-current") };
		});
		expect(offsets.currentIs).toBe("page");
		// An engine that ignores focusVisible on a scripted focus shows no ring.
		if (offsets.other !== null) expect(offsets.current).toBe(offsets.other);
		await context.close();
	});
}

for (const width of [390, 320]) {
	test(`shell (${width}px): the sidebar is a scrolling row under the bar; scrolled, only the search row stays`, async ({ browser }) => {
		const { context, page } = await open(browser, { width, height: 640 }, shell);
		const m = await page.evaluate(shellBoxes);
		expect(m.aside.top).toBeGreaterThanOrEqual(m.header.bottom - 0.5);
		expect(m.search.top).toBeGreaterThan(m.crumb.bottom);
		expect(m.overflow).toBe(0);
		const row = await page.evaluate(() => {
			const list = /** @type {HTMLElement} */ (document.querySelector("body > aside nav ul"));
			const current = /** @type {Element} */ (document.querySelector("body > aside nav a[aria-current='page']"));
			const bar = getComputedStyle(current, "::after");
			const probe = document.createElement("i");
			probe.style.color = "var(--cirth-primary-text)";
			document.body.append(probe);
			const items = [...list.querySelectorAll("li")];
			const tops = items.map((li) => Math.round(li.getBoundingClientRect().top));
			const [a, b] = items.map((li) => li.getBoundingClientRect());
			const header = /** @type {Element} */ (document.querySelector("body > header")).getBoundingClientRect();
			const link = current.getBoundingClientRect();
			// The middle of the gap between the first two items.
			const gapX = a.right + (b.left - a.right) / 2;
			const gapHit = document.elementFromPoint(gapX, (b.top + b.bottom) / 2)?.closest("li");
			return {
				scrolls: list.scrollWidth > list.clientWidth, overflowX: getComputedStyle(list).overflowX,
				bar: bar.borderBottomWidth, barColor: bar.borderBottomColor, accent: getComputedStyle(probe).color, start: bar.borderInlineStartWidth, bottom: bar.bottom, tops: new Set(tops).size,
				clear: link.top - header.bottom, gap: b.left - a.right, gapOwner: gapHit === items[1],
				edge: getComputedStyle(/** @type {Element} */ (document.querySelector("body > aside nav"))).borderBottomWidth,
			};
		});
		expect(row.scrolls).toBe(true);
		expect(row.overflowX).toBe("auto");
		expect(Number.parseFloat(row.bar)).toBeGreaterThan(1);
		expect(row.barColor).toBe(row.accent);
		expect(row.start, "one bar only").toBe("0px");
		expect(row.bottom, "on the item's bottom edge").toBe("0px");
		expect(row.tops, "the items share one line").toBe(1);
		expect(row.clear, "the current item stands clear of the bar's edge").toBeGreaterThanOrEqual(6);
		expect(row.gap).toBeCloseTo(4, 0);
		expect(row.gapOwner, "the gap belongs to the item after it").toBe(true);
		expect(Number.parseFloat(row.edge), "the row closes with an edge").toBeGreaterThan(0);
		await page.evaluate(() => window.scrollTo(0, 400));
		const scrolled = await page.evaluate(shellBoxes);
		expect(scrolled.crumb.bottom, "the breadcrumb leaves the viewport").toBeLessThanOrEqual(0.5);
		const padding = await page.evaluate(() => Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.querySelector("body > header"))).paddingBottom));
		expect(scrolled.search.top).toBeCloseTo(padding, 0);
		// Focus stops below what stays of the bar.
		const scrollPadding = await page.evaluate(() => Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingBlockStart));
		expect(scrollPadding).toBeGreaterThanOrEqual(scrolled.header.bottom);
		await context.close();
	});
}

for (const scheme of /** @type {const} */ (["light", "dark"])) {
	test(`shell (${scheme}): muted text and links on the bar keep 4.5:1 over black and white content`, async ({ browser }) => {
		const { context, page } = await open(browser, { width: 1440, scheme }, shell);
		const ratios = await page.evaluate(() => {
			const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
			if (!canvas) throw new Error("no canvas");
			const probe = document.createElement("i");
			document.body.append(probe);
			const paint = (/** @type {string[]} */ layers) => {
				canvas.clearRect(0, 0, 1, 1);
				for (const layer of layers) {
					probe.style.color = layer;
					canvas.fillStyle = getComputedStyle(probe).color;
					canvas.fillRect(0, 0, 1, 1);
				}
				return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
			};
			const luminance = (/** @type {number[]} */ rgb) => {
				const [r, g, b] = rgb.map((c) => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
				return 0.2126 * r + 0.7152 * g + 0.0722 * b;
			};
			const ratio = (/** @type {number[]} */ a, /** @type {number[]} */ b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
			const bar = getComputedStyle(/** @type {Element} */ (document.querySelector("body > header"))).backgroundColor;
			const result = [];
			for (const under of ["#000", "#fff"]) {
				const ground = paint([under, bar]);
				for (const text of ["var(--cirth-muted-color)", "var(--cirth-primary-text)"]) result.push(ratio(paint([text]), ground));
			}
			return result;
		});
		for (const value of ratios) expect(value).toBeGreaterThanOrEqual(4.5);
		await context.close();
	});
}

test("shell (forced colors): the bar is opaque, and the current item keeps its bar", async ({ browser }) => {
	for (const width of [1440, 390]) {
		const { context, page } = await open(browser, { width, forced: true }, shell);
		const m = await page.evaluate(() => {
			const header = getComputedStyle(/** @type {Element} */ (document.querySelector("body > header")));
			const bar = getComputedStyle(/** @type {Element} */ (document.querySelector("body > aside nav a[aria-current='page']")), "::after");
			// The system colour itself: WebKit's emulation matches the media
			// query without forcing the page's colours.
			const probe = document.createElement("i");
			probe.style.color = "Canvas";
			document.body.append(probe);
			return { alpha: header.backgroundColor, filter: header.backdropFilter, content: bar.content, start: [bar.borderInlineStartWidth, bar.borderInlineStartColor], end: [bar.borderBottomWidth, bar.borderBottomColor], canvas: getComputedStyle(probe).color };
		});
		expect(m.alpha).not.toMatch(/\/|rgba/);
		expect(m.filter).toBe("none");
		expect(m.content).not.toBe("none");
		const [barWidth, barColor] = width < 768 ? m.end : m.start;
		expect(Number.parseFloat(barWidth), `${width}px`).toBeGreaterThan(1);
		expect(barColor, `${width}px`).not.toBe(m.canvas);
		if (width < 768) {
			// One bar only, and the row is not faded.
			expect(m.start[0]).toBe("0px");
			expect(await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.querySelector("body > aside nav ul"))).maskImage)).toBe("none");
		}
		await context.close();
	}
});

test("shell: the markup reads in the order the narrow layout shows, and Tab starts in the top bar", async ({ browser }) => {
	for (const width of [1440, 390]) {
		const { context, page } = await open(browser, { width, height: 640 }, shell);
		const order = await page.evaluate(() => [...document.body.children].filter((e) => e.tagName !== "STYLE").map((e) => e.tagName.toLowerCase()));
		expect(order).toEqual(["header", "aside", "main"]);
		const m = await page.evaluate(shellBoxes);
		if (width < 768) {
			expect(m.aside.top).toBeGreaterThanOrEqual(m.header.bottom - 0.5);
			expect(m.main.top).toBeGreaterThanOrEqual(m.aside.bottom - 0.5);
		}
		await page.keyboard.press("Tab");
		expect(await page.evaluate(() => Boolean(document.activeElement?.closest("body > header"))), `${width}px`).toBe(true);
		await context.close();
	}
});

for (const [width, height] of [[1440, 480], [390, 640], [320, 600]]) {
	test(`shell (${width}x${height}): moving focus back up never stops under the top bar`, async ({ browser }) => {
		const { context, page } = await open(browser, { width, height }, shell);
		await page.evaluate(() => {
			const focusable = [...document.querySelectorAll("main :is(a[href], button, input, select)")];
			/** @type {HTMLElement} */ (focusable.at(-1)).focus();
		});
		const hidden = [];
		for (let step = 0; step < 24; step++) {
			await page.keyboard.press("Shift+Tab");
			const m = await page.evaluate(() => {
				const active = document.activeElement;
				if (!active || !active.closest("main")) return null;
				const header = /** @type {Element} */ (document.querySelector("body > header")).getBoundingClientRect();
				const r = active.getBoundingClientRect();
				return { name: active.textContent?.trim().slice(0, 20) || active.getAttribute("name"), top: r.top, bar: header.bottom };
			});
			if (!m) break;
			if (m.top < m.bar - 1) hidden.push(m);
		}
		expect(hidden).toEqual([]);
		await context.close();
	});
}

test("shell (390px): a focused item of the row stops before the fade, and the fade is at the row's end in both directions", async ({ browser }) => {
	for (const dir of ["ltr", "rtl"]) {
		const { context, page } = await open(browser, { width: 320, height: 640, dir }, shell);
		const m = await page.evaluate(() => {
			const list = /** @type {HTMLElement} */ (document.querySelector("body > aside nav ul"));
			const links = [...list.querySelectorAll("a")];
			// focus() scrolls the row to the item in Chromium and Firefox and not
			// in WebKit; scrollIntoView() is the scroll that focus asks for, and
			// it reads the row's scroll padding in all three.
			/** @type {HTMLElement} */ (links.at(-2)).focus();
			/** @type {HTMLElement} */ (links.at(-2)).scrollIntoView({ block: "nearest", inline: "nearest" });
			const item = /** @type {Element} */ (links.at(-2)).getBoundingClientRect();
			const box = list.getBoundingClientRect();
			return { mask: getComputedStyle(list).maskImage, itemStart: item.left, itemEnd: item.right, left: box.left, right: box.right };
		});
		expect(m.mask, dir).toContain(dir === "rtl" ? "to right" : "to left");
		if (dir === "rtl") expect(m.itemStart - m.left, dir).toBeGreaterThanOrEqual(47);
		else expect(m.right - m.itemEnd, dir).toBeGreaterThanOrEqual(47);
		await context.close();
	}
});

const longLabels = sideLabels.replace("Display name", "Anzeigename im Arbeitsbereich").replace("Time zone", "Zeitzone für Benachrichtigungen");

test("side labels (long labels, 320px, text spacing): a label wraps instead of pushing the fields out", async ({ browser }) => {
	const { context, page } = await open(browser, { width: 320, head: textSpacing }, `<main class="container">${longLabels}</main>`);
	const m = await page.evaluate(() => {
		const form = /** @type {Element} */ (document.querySelector(".app-side-labels"));
		const fields = [...form.querySelectorAll("input:not([type=checkbox]), select, textarea")].map((e) => e.getBoundingClientRect());
		return { form: form.getBoundingClientRect(), narrowest: Math.min(...fields.map((f) => f.width)), right: Math.max(...fields.map((f) => f.right)), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
	});
	expect(m.overflow).toBe(0);
	expect(m.right).toBeLessThanOrEqual(m.form.right + 0.5);
	// The label column is at most 40%, or the longest word's width when that
	// is more: here 43% of the form, the fields keep the rest.
	expect(m.narrowest).toBeGreaterThanOrEqual(m.form.width * 0.4);
	await context.close();
});

for (const [name, markup] of [["short labels", sideLabels], ["long labels", longLabels]]) {
	for (const width of [1440, 600]) {
		test(`side labels (${name}, ${width}px): one column of labels, one of fields, 12px and a group step apart`, async ({ browser }) => {
			const { context, page } = await open(browser, { width }, `<main class="container">${markup}</main>`);
			const m = await page.evaluate(() => {
				const form = /** @type {Element} */ (document.querySelector(".app-side-labels"));
				const fields = [...form.querySelectorAll("input:not([type=checkbox]), select, textarea")].map((e) => e.getBoundingClientRect());
				const labels = [...form.querySelectorAll(":scope > label")].map((l) => l.getBoundingClientRect());
				const text = [...form.querySelectorAll(":scope > label:not(:has(> [type=checkbox]))")].map((l) => {
					const range = document.createRange();
					range.selectNodeContents(l);
					range.setEndBefore(/** @type {Node} */ (l.querySelector("input, select, textarea")));
					return range.getBoundingClientRect();
				});
				const option = /** @type {Element} */ (form.querySelector(":scope > label:has(> [type=checkbox])")).getBoundingClientRect();
				const button = /** @type {Element} */ (form.querySelector(":scope > button")).getBoundingClientRect();
				return { form: form.getBoundingClientRect().left, fields: fields.map((f) => f.left), widths: fields.map((f) => f.width), labelEnd: Math.max(...text.map((t) => t.right)), labelStarts: text.map((t) => t.left), gaps: labels.slice(1).map((l, i) => l.top - labels[i].bottom), option: option.left, button: button.left, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
			});
			for (const left of m.fields) expect(left).toBeCloseTo(m.fields[0], 0);
			for (const left of m.labelStarts) expect(left).toBeCloseTo(m.form, 0);
			expect(m.fields[0] - m.labelEnd).toBeGreaterThanOrEqual(11.5);
			for (const gap of m.gaps) expect(gap).toBeCloseTo(24, 0);
			expect(m.option).toBeCloseTo(m.fields[0], 0);
			expect(m.button).toBeCloseTo(m.fields[0], 0);
			for (const fieldWidth of m.widths) expect(fieldWidth).toBeLessThanOrEqual(640.5);
			expect(m.overflow).toBe(0);
			await context.close();
		});
	}

	test(`side labels (${name}, 390px): stacks labels above full-width fields below 36rem`, async ({ browser }) => {
		const { context, page } = await open(browser, { width: 390 }, `<main class="container">${markup}</main>`);
		const m = await page.evaluate(() => {
			const form = /** @type {Element} */ (document.querySelector(".app-side-labels"));
			const formBox = form.getBoundingClientRect();
			const pairs = [...form.querySelectorAll(":scope > label:not(:has(> [type=checkbox]))")].map((l) => {
				const field = /** @type {Element} */ (l.querySelector("input, select, textarea"));
				const range = document.createRange();
				range.selectNodeContents(l);
				range.setEndBefore(field);
				return { labelBottom: range.getBoundingClientRect().bottom, fieldTop: field.getBoundingClientRect().top, fieldWidth: field.getBoundingClientRect().width, fieldLeft: field.getBoundingClientRect().left };
			});
			return { formWidth: formBox.width, formLeft: formBox.left, pairs, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
		});
		for (const p of m.pairs) {
			expect(p.fieldTop, "field sits below its label on narrow viewport").toBeGreaterThanOrEqual(p.labelBottom - 1);
			expect(p.fieldLeft, "field starts at form inline-start").toBeCloseTo(m.formLeft, 0);
			expect(p.fieldWidth, "field takes full form width").toBeCloseTo(m.formWidth, 0);
		}
		expect(m.overflow).toBe(0);
		await context.close();
	});
}
