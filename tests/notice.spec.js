const fs = require("node:fs");
const path = require("node:path");
const { AxeBuilder } = require("@axe-core/playwright");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// .notice (specs/page-notices.md): a page message whose severity is a look,
// never an announcement. Since the revision of 2026-11-11 it has an edge on
// four sides and no bar; a tinted fill is the family's surface mixed into
// the card's level, and its edge the family's border mixed into that fill,
// one step per scheme since 2026-11-12, with an optional icon.
// Colours are compared with those formulas as the browser resolves them,
// and contrast is measured on the result.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`notice.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");
const presets = { default: "", plain: read("presets/plain.css"), material: read("presets/material.css"), metro: read("presets/metro.css") };
const families = /** @type {const} */ (["success", "warning", "error"]);

// The formulas of the contract: fill per scheme, edge per family and scheme.
const fillPercent = { dark: 40 };
const edgePercent = { light: { success: 55, warning: 55, error: 55 }, dark: { success: 45, warning: 45, error: 45 } };

const markup = `
	<p id="before">The import ran overnight.</p>
	<div class="notice" id="neutral"><h3>Maintenance on Sunday</h3><p>Details are in <a href="#">the status page</a>.</p><p><button type="button" class="outline secondary">Remind me</button></p></div>
	${families.map((severity) => `<div class="notice ${severity}" id="${severity}"><h3>Title</h3><p>Body text with <a href="#">a link</a>.</p><p><button type="button" class="outline secondary">Recover</button> <input aria-label="Value" value="A value"></p></div>`).join("")}
	<form><section class="notice error" id="summary" tabindex="-1" autofocus aria-labelledby="summary-title"><h2 id="summary-title">There is 1 problem with this form</h2><ul><li><a href="#email">Enter an email address</a></li></ul></section>
	<label for="email">Email</label><input id="email" type="email" aria-invalid="true" aria-describedby="email-help"><small id="email-help">Enter an email address.</small></form>
	<article id="card">${["neutral", ...families].map((severity) => `<div class="notice${severity === "neutral" ? "" : ` ${severity}`}" id="nested-${severity}"><p><strong>Saved.</strong> <a href="#">Undo</a></p></div>`).join("")}</article>`;

/** @param {import("@playwright/test").Page} page @param {string} [preset] */
const render = (page, preset = "") => setContent(page, `<html lang="en"><head><title>Notices</title><style>${css}</style><style>${preset}</style></head><body><main class="container">${markup}</main></body></html>`);

// Resolve any colour the browser computes to sRGB through a canvas, then the
// WCAG ratio. Every colour compared here is opaque.
/** @param {{ fillPercent: Record<string, number>, edgePercent: Record<string, Record<string, number>>, scheme: string }} formulas */
const measure = ({ fillPercent, edgePercent, scheme }) => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 1;
	const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));
	/** @param {string} color */
	const rgb = (color) => {
		context.clearRect(0, 0, 1, 1);
		context.fillStyle = "#000";
		context.fillStyle = color;
		context.fillRect(0, 0, 1, 1);
		return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
	};
	/** @param {number[]} channels */
	const luminance = (channels) => {
		const [r, g, b] = channels.map((value) => ((value /= 255) <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	/** @param {string} a @param {string} b */
	const ratio = (a, b) => {
		const [high, low] = [luminance(rgb(a)), luminance(rgb(b))].sort((x, y) => y - x);
		return (high + 0.05) / (low + 0.05);
	};
	/** @param {string} a @param {string} b */
	const distance = (a, b) => Math.max(...rgb(a).map((value, index) => Math.abs(value - rgb(b)[index])));
	const sides = ["top", "right", "bottom", "left"];
	const probe = document.createElement("i");
	document.body.append(probe);
	/** @param {string} value */
	const resolve = (value) => {
		probe.style.color = value;
		return getComputedStyle(probe).color;
	};
	const page = getComputedStyle(document.documentElement).backgroundColor;
	const card = getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("card"))).backgroundColor;
	const result = {};
	for (const id of ["neutral", "success", "warning", "error", "nested-neutral", "nested-success", "nested-warning", "nested-error"]) {
		const notice = /** @type {HTMLElement} */ (document.getElementById(id));
		const style = getComputedStyle(notice);
		const family = id.replace("nested-", "");
		const tinted = family !== "neutral";
		// In light the family's surface half into the canvas, 0.012 darker, so
		// it follows the canvas one step below the cards
		// (specs/depth-and-light.md).
		const fillFormula = scheme === "light"
			? `oklch(from color-mix(in oklab, var(--cirth-${family}-surface) 50%, var(--cirth-canvas)) calc(l - 0.012) c h)`
			: `color-mix(in oklab, var(--cirth-${family}-surface) ${fillPercent[scheme]}%, var(--cirth-card-background-color))`;
		const expected = tinted
			? { fill: resolve(fillFormula), edge: resolve(`color-mix(in oklab, var(--cirth-${family}-border) ${edgePercent[scheme][family]}%, ${fillFormula})`), text: resolve(`var(--cirth-${family}-text)`) }
			: { fill: resolve("var(--cirth-card-background-color)"), edge: resolve("var(--cirth-muted-border-color)"), text: null };
		const title = getComputedStyle(/** @type {HTMLElement} */ (notice.querySelector("h3, strong")));
		const body = notice.querySelector("p:not(:has(strong:first-child))") ?? notice.querySelector("p");
		const link = getComputedStyle(/** @type {HTMLElement} */ (notice.querySelector("a")));
		const button = notice.querySelector("button");
		const input = notice.querySelector("input");
		const under = id.startsWith("nested") ? card : page;
		/** @type {Record<string, unknown>} */ (result)[id] = {
			tinted,
			fillOff: distance(style.backgroundColor, expected.fill),
			edgeOff: sides.map((side) => distance(style.getPropertyValue(`border-${side}-color`), expected.edge)),
			edges: sides.map((side) => `${style.getPropertyValue(`border-${side}-width`)} ${style.getPropertyValue(`border-${side}-style`)}`),
			linkRole: expected.text === null || link.color === expected.text,
			titleSize: title.fontSize,
			bodySize: body ? getComputedStyle(body).fontSize : null,
			titleColor: title.color,
			contrast: {
				edgeOnUnder: ratio(style.borderTopColor, under),
				fillOnUnder: ratio(style.backgroundColor, under),
				edgeOnFill: ratio(style.borderTopColor, style.backgroundColor),
				title: ratio(title.color, style.backgroundColor),
				body: body ? ratio(getComputedStyle(body).color, style.backgroundColor) : null,
				link: ratio(link.color, style.backgroundColor),
				button: button ? ratio(getComputedStyle(button).borderTopColor, getComputedStyle(button).backgroundColor) : null,
				input: input ? ratio(getComputedStyle(input).borderTopColor, getComputedStyle(input).backgroundColor) : null,
			},
			buttonFill: button ? distance(getComputedStyle(button).backgroundColor, style.backgroundColor) : null,
			inputFill: input ? distance(getComputedStyle(input).backgroundColor, style.backgroundColor) : null,
		};
	}
	const invalid = getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("email")));
	/** @type {Record<string, unknown>} */ (result).invalidEdge = ratio(invalid.borderTopColor, page);
	probe.remove();
	return result;
};

for (const scheme of /** @type {const} */ (["light", "dark"])) {
	for (const [preset, sheet] of Object.entries(presets)) {
		test(`notice (${preset}, ${scheme}): an edge on four sides, no bar, each severity in its family's roles, legibly`, async ({ browser }) => {
			const context = await browser.newContext({ colorScheme: scheme });
			const page = await context.newPage();
			await render(page, sheet);
			const result = /** @type {Record<string, any>} */ (await page.evaluate(measure, { fillPercent, edgePercent, scheme }));
			for (const [id, notice] of Object.entries(result)) {
				if (id === "invalidEdge") continue;
				// The fill and edge are the contract's formulas, to a channel.
				expect(notice.fillOff, `${id} fill`).toBeLessThanOrEqual(1);
				expect(Math.max(...notice.edgeOff), `${id} edge colour on every side`).toBeLessThanOrEqual(1);
				expect(notice.edges, `${id}: a 1px edge on four sides, no bar`).toEqual(Array(4).fill("1px solid"));
				expect(notice.contrast.title, `${id} title`).toBeGreaterThanOrEqual(4.5);
				if (notice.contrast.body !== null) expect(notice.contrast.body, `${id} body`).toBeGreaterThanOrEqual(4.5);
				expect(notice.contrast.link, `${id} link`).toBeGreaterThanOrEqual(4.5);
				if (notice.tinted) {
					// A tinted fill reads apart from what it sits on, the page or a
					// card (the 2026-11-11 fills measured 1.01:1); its edge is a tint
					// of the family, visible on both, and well under the invalid
					// field's full status edge. Design values, not WCAG ones.
					expect(notice.contrast.fillOnUnder, `${id} fill against what it sits on`).toBeGreaterThanOrEqual(1.04);
					expect(notice.contrast.edgeOnUnder, `${id} edge against what it sits on`).toBeGreaterThanOrEqual(1.8);
					expect(notice.contrast.edgeOnFill, `${id} edge against its fill`).toBeGreaterThanOrEqual(1.8);
					expect(notice.contrast.edgeOnUnder * 2, `${id} edge against the invalid field's`).toBeLessThan(result.invalidEdge);
					expect(notice.linkRole, `${id} link in the family's text role`).toBe(true);
				}
				if (!id.startsWith("nested")) {
					// The title is the message's first line, at the body size, in the
					// heading ink.
					expect(notice.titleSize).toBe(notice.bodySize);
					expect(notice.titleColor, `${id} title in the heading ink`).toBe(result.neutral.titleColor);
				}
				if (notice.contrast.button !== null) {
					// A nested outline button and field paint the notice's fill and
					// keep a visible edge on it.
					expect(notice.buttonFill, `${id} button surface`).toBeLessThanOrEqual(1);
					expect(notice.contrast.button, `${id} button edge`).toBeGreaterThanOrEqual(3);
				}
				if (notice.contrast.input !== null) {
					expect(notice.inputFill, `${id} field surface`).toBeLessThanOrEqual(1);
					expect(notice.contrast.input, `${id} field edge`).toBeGreaterThanOrEqual(3);
				}
			}
			await context.close();
		});
	}
}

test("notice: a div notice after a paragraph takes the element step; notices are a line inside", async ({ page }) => {
	await render(page);
	const gaps = await page.evaluate(() => {
		const before = /** @type {HTMLElement} */ (document.getElementById("before")).getBoundingClientRect();
		const neutral = /** @type {HTMLElement} */ (document.getElementById("neutral"));
		const [title, body] = [...neutral.children].map((element) => element.getBoundingClientRect());
		return { step: neutral.getBoundingClientRect().top - before.bottom, inside: body.top - title.bottom };
	});
	expect(gaps.step).toBeCloseTo(16, 0);
	expect(gaps.inside).toBeCloseTo(8, 0);
});

test("notice: an error summary that receives focus shows the focus ring", async ({ page }) => {
	await render(page);
	await page.locator("#summary").focus();
	await page.keyboard.press("Shift");
	const ring = await page.locator("#summary").evaluate((element) => ({ focused: document.activeElement === element, style: getComputedStyle(element).outlineStyle, width: getComputedStyle(element).outlineWidth }));
	expect(ring.focused).toBe(true);
	expect(ring.style).toBe("solid");
	expect(Number.parseFloat(ring.width)).toBeGreaterThanOrEqual(2);
});

test("notice: an error summary with autofocus has focus when the page loads", async ({ page }) => {
	// A real navigation, so the browser runs its autofocus steps.
	await page.route("http://cirth.test/settings", (route) =>
		route.fulfill({ contentType: "text/html", body: `<!doctype html><html lang="en"><head><title>Settings</title><style>${css}</style></head><body><main class="container">${markup}</main></body></html>` }),
	);
	await page.goto("http://cirth.test/settings");
	await expect(page.locator("#summary")).toBeFocused();
	await page.locator('#summary a[href="#email"]').press("Enter");
	await expect(page.locator("#email")).toBeFocused();
});

test("notice: its link moves focus to the invalid field it names", async ({ page }) => {
	await render(page);
	await page.locator('#summary a[href="#email"]').click();
	await expect(page.locator("#email")).toBeFocused();
});

test("notice: forced colours, as emulated, keep an edge on four sides and no bar", async ({ browser }) => {
	const context = await browser.newContext({ forcedColors: "active" });
	const page = await context.newPage();
	await render(page);
	expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);
	for (const id of ["neutral", "success", "warning", "error"]) {
		const edges = await page.locator(`#${id}`).evaluate((element) => ["top", "right", "bottom", "left"].map((side) => `${getComputedStyle(element).getPropertyValue(`border-${side}-width`)} ${getComputedStyle(element).getPropertyValue(`border-${side}-style`)}`));
		expect(edges, id).toEqual(Array(4).fill("1px solid"));
	}
	await context.close();
});

// Real forced colours: Firefox with the page's colours overridden paints the
// edge in a system colour on four sides, as for a card; the severity is in
// the title's words. Read from the painted pixels at the middle of the
// inline-start and inline-end edges against the fill just inside them.
test("notice: in forced colours every notice is a painted 1px box", async ({ browserName }) => {
	test.skip(browserName !== "firefox", "Firefox paints forced colours from a preference; the others only emulate the media query");
	const { firefox } = require("playwright");
	const forced = await firefox.launch({ firefoxUserPrefs: { "browser.display.document_color_use": 2 } });
	const page = await forced.newPage({ viewport: { width: 800, height: 900 } });
	await render(page);
	expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);
	/** @param {{ x: number, y: number, width: number, height: number }} clip */
	const strip = async (clip) => {
		const shot = await page.screenshot({ clip });
		return page.evaluate(async (data) => {
			const image = new Image();
			image.src = `data:image/png;base64,${data}`;
			await image.decode();
			const canvas = document.createElement("canvas");
			canvas.width = image.width;
			canvas.height = image.height;
			const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
			context.drawImage(image, 0, 0);
			return [...Array(Math.max(image.width, image.height)).keys()].map((index) => [...context.getImageData(image.width > 1 ? index : 0, image.width > 1 ? 0 : index, 1, 1).data].join(","));
		}, shot.toString("base64"));
	};
	for (const id of ["neutral", "success", "warning", "error"]) {
		const box = /** @type {{ x: number, y: number, width: number, height: number }} */ (await page.locator(`#${id}`).boundingBox());
		const x = Math.round(box.x);
		const y = Math.round(box.y);
		const width = Math.round(box.x + box.width) - x;
		const height = Math.round(box.y + box.height) - y;
		// A row through the middle and a column through the middle, each from
		// edge to edge of the box: the first and last pixel are the edge, 4px
		// in is the fill, and nothing in between is a bar.
		const row = await strip({ x, y: Math.round(box.y + box.height / 2), width, height: 1 });
		const column = await strip({ x: Math.round(box.x + box.width / 2), y, width: 1, height });
		for (const [side, line] of /** @type {const} */ ([["inline", row], ["block", column]])) {
			expect(line[0], `${id}: the ${side}-start edge is painted`).not.toBe(line[4]);
			expect(line.at(-1), `${id}: the ${side}-end edge is painted`).not.toBe(line.at(-5));
		}
		expect(row[2], `${id}: no bar beyond the 1px edge`).toBe(row[4]);
	}
	await forced.close();
});

// In print every notice is the same hairline box and a tinted notice's links
// take the print ink, whichever scheme was on screen.
// The optional icon (revision 2026-11-12): an svg first child sits in the
// start padding, beside the first line, in the family's edge colour; the
// next child starts the message; a notice without one is unchanged.
const iconSvg = '<svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="7" fill="currentColor"/></svg>';
const iconMarkup = `${["", ...families].map((family) => `<div class="notice${family ? ` ${family}` : ""}" id="icon-${family || "neutral"}">${iconSvg}<h3>Title</h3><p>Body</p></div>`).join("")}<div class="notice success" id="no-icon"><h3>Title</h3><p>Body</p></div>`;

for (const scheme of /** @type {const} */ (["light", "dark"])) {
	test(`notice: printed from the ${scheme} scheme, the hairline on four sides and links in the print ink`, async ({ page }) => {
		await page.emulateMedia({ media: "print", colorScheme: scheme });
		await render(page);
		const printed = await page.evaluate(() => {
			const probe = document.createElement("i");
			document.body.append(probe);
			probe.style.color = "var(--cirth-print-border-color)";
			const hairline = getComputedStyle(probe).color;
			probe.style.color = "var(--cirth-print-color)";
			const ink = getComputedStyle(probe).color;
			probe.remove();
			return ["neutral", "success", "warning", "error", "summary"].map((id) => {
				const notice = /** @type {HTMLElement} */ (document.getElementById(id));
				const style = getComputedStyle(notice);
				const link = notice.querySelector("a");
				return {
					id,
					edges: ["top", "right", "bottom", "left"].every((side) => style.getPropertyValue(`border-${side}-color`) === hairline && style.getPropertyValue(`border-${side}-width`) === "1px"),
					link: link ? getComputedStyle(link).color === ink : true,
					// No fill even with background graphics printed.
					fill: style.backgroundColor === "rgba(0, 0, 0, 0)" && style.backgroundImage === "none",
				};
			});
		});
		for (const notice of printed) {
			expect(notice.edges, `${notice.id} hairline`).toBe(true);
			expect(notice.link, `${notice.id} link in the print ink`).toBe(true);
			expect(notice.fill, `${notice.id} prints no fill`).toBe(true);
		}
	});

	test(`notice: printed from the ${scheme} scheme, an optional icon is in the print ink`, async ({ page }) => {
		await page.emulateMedia({ media: "print", colorScheme: scheme });
		await setContent(page, `<html lang="en"><head><title>Icons</title><style>${css}</style></head><body><main class="container">${iconMarkup}</main></body></html>`);
		const icons = await page.evaluate(() => {
			const probe = document.createElement("i");
			probe.style.color = "var(--cirth-print-color)";
			document.body.append(probe);
			const ink = getComputedStyle(probe).color;
			return [...document.querySelectorAll(".notice > svg")].map((svg) => getComputedStyle(svg).color === ink);
		});
		expect(icons).toEqual([true, true, true, true]);
	});
}

test("notice: no axe violation on the documented patterns", async ({ page }) => {
	await render(page);
	const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
	expect(results.violations).toEqual([]);
});

for (const dir of /** @type {const} */ (["ltr", "rtl"])) {
	test(`notice (${dir}): an optional icon sits in the start padding beside the title, in the family's edge colour`, async ({ page }) => {
		await setContent(page, `<html lang="en" dir="${dir}"><head><title>Icons</title><style>${css}</style></head><body><main class="container">${iconMarkup}</main></body></html>`);
		const measured = await page.evaluate(() => {
			/** @param {string} id */
			const read = (id) => {
				const notice = /** @type {HTMLElement} */ (document.getElementById(id));
				const box = notice.getBoundingClientRect();
				const svg = notice.querySelector("svg");
				const title = /** @type {HTMLElement} */ (notice.querySelector("h3"));
				const t = title.getBoundingClientRect();
				const s = svg?.getBoundingClientRect();
				const probe = document.createElement("i");
				notice.append(probe);
				const family = ["success", "warning", "error"].find((name) => notice.classList.contains(name));
				probe.style.color = family ? `var(--cirth-${family}-border)` : "var(--cirth-muted-color)";
				const expected = getComputedStyle(probe).color;
				probe.remove();
				return {
					svg: s ? { width: s.width, height: s.height, start: document.dir === "rtl" ? box.right - s.right : s.left - box.left, centre: s.top + s.height / 2 - (t.top + t.height / 2), colour: getComputedStyle(/** @type {SVGElement} */ (svg)).color, expected } : null,
					titleStart: document.dir === "rtl" ? box.right - t.right : t.left - box.left,
					titleTop: t.top - box.top,
					titleSize: getComputedStyle(title).fontSize,
					bodySize: getComputedStyle(/** @type {HTMLElement} */ (notice.querySelector("p"))).fontSize,
				};
			};
			return Object.fromEntries(["icon-neutral", "icon-success", "icon-warning", "icon-error", "no-icon"].map((id) => [id, read(id)]));
		});
		const plain = measured["no-icon"];
		for (const id of ["icon-neutral", "icon-success", "icon-warning", "icon-error"]) {
			const notice = measured[id];
			const svg = /** @type {NonNullable<typeof notice.svg>} */ (notice.svg);
			expect(svg.width, `${id} icon size`).toBeCloseTo(16, 0);
			expect(svg.start, `${id} icon in the start padding`).toBeCloseTo(17, 0);
			expect(Math.abs(svg.centre), `${id} icon centred on the title's line`).toBeLessThanOrEqual(1);
			expect(svg.colour, `${id} icon colour`).toBe(svg.expected);
			expect(notice.titleStart, `${id} title after the icon`).toBeCloseTo(plain.titleStart + 28, 0);
			expect(notice.titleTop, `${id} title on the first line`).toBeCloseTo(plain.titleTop, 0);
			expect(notice.titleSize, `${id} title at the body size`).toBe(notice.bodySize);
		}
	});
}

test("notice: in forced colours an icon stays, in the system text colour", async ({ browser }) => {
	const context = await browser.newContext({ forcedColors: "active" });
	const page = await context.newPage();
	await setContent(page, `<html lang="en"><head><title>Icons</title><style>${css}</style></head><body><main class="container">${iconMarkup}<i id="system" style="color: CanvasText"></i></main></body></html>`);
	// Firefox and Chromium repaint the words in CanvasText; WebKit matches
	// the query without repainting, so the icon is compared with the system
	// colour itself, not with the notice's text.
	const colours = await page.evaluate(() => ({
		system: getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("system"))).color,
		icons: [...document.querySelectorAll(".notice > svg")].map((svg) => getComputedStyle(svg).color),
	}));
	expect(colours.icons).toHaveLength(4);
	for (const icon of colours.icons) expect(icon).toBe(colours.system);
	await context.close();
});

test("notice: the scoped build draws the same edge inside .cirth, and nothing outside it", async ({ page }) => {
	await setContent(page, `<html lang="en"><head><title>Scoped</title><style>${read("cirth.scoped.css")}</style></head><body><div class="cirth"><div class="notice error" id="inside"><p><strong>Failed.</strong></p></div></div><div class="notice error" id="outside"><p>Outside</p></div></body></html>`);
	const edges = (/** @type {string} */ id) => page.locator(`#${id}`).evaluate((element) => ["top", "right", "bottom", "left"].map((side) => `${getComputedStyle(element).getPropertyValue(`border-${side}-width`)} ${getComputedStyle(element).getPropertyValue(`border-${side}-style`)}`));
	expect(await edges("inside")).toEqual(Array(4).fill("1px solid"));
	expect(await edges("outside")).toEqual(Array(4).fill("0px none"));
});

test("notice is a class, so the classless builds have none", () => {
	expect(read("cirth.classless.css")).not.toContain(".notice");
	expect(read("cirth.classless.scoped.css")).not.toContain(".notice");
});
