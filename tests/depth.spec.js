const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// Depth and light (specs/depth-and-light.md): levels, the rim, volume and
// translucency, held to the contrast floors the contract names. Every
// colour is read from layout through a canvas, so any notation the engine
// computes resolves to the sRGB it paints; contrast is WCAG's.

const read = (/** @type {string} */ file) => fs.readFileSync(path.join(__dirname, "..", "dist", file), "utf8");
const css = read("cirth.css");
const metro = read("presets/metro.css");

const markup = `<main class="container">
	<article id="card">
		<header id="band"><h2>Deployment settings</h2></header>
		<p>Body</p>
		<p>
			<button id="primary" type="button">Save</button>
			<button id="neutral" type="button" class="secondary">Cancel</button>
			<button id="danger" type="button" class="danger">Delete</button>
			<button id="outline" type="button" class="outline">Outline</button>
		</p>
		<div class="group"><input id="group-field" aria-label="Concurrency" value="4"><button id="group-button" type="button" class="secondary">How it works</button></div>
		<input id="field" aria-label="Release name">
		<label><input id="checked" type="checkbox" checked> Checked</label>
		<label><input id="valid" type="checkbox" checked aria-invalid="false"> Valid</label>
		<label><input id="invalid" type="checkbox" checked aria-invalid="true"> Invalid</label>
		<label><input id="switch-invalid" type="checkbox" role="switch" checked aria-invalid="true"> Switch</label>
		<fieldset class="segmented"><legend>View</legend><label id="chosen"><input type="radio" name="v" checked> All</label><label><input type="radio" name="v"> Live</label></fieldset>
		<p>
			<span class="badge" id="badge-primary">Primary</span>
			<span class="badge secondary" id="badge-secondary">Secondary</span>
			<span class="badge success" id="badge-success">Live</span>
			<span class="badge warning" id="badge-warning">Queued</span>
			<span class="badge error" id="badge-error">Failed</span>
		</p>
		<table><tbody><tr id="selected-row"><td class="selection"><label><input type="checkbox" checked><span class="sr-only">Select</span></label></td><td><span class="badge success" id="badge-selected">Live</span></td></tr></tbody></table>
	</article>
	<p><span class="badge success" id="badge-canvas">Live</span></p>
	<dialog open id="dialog"><article id="dialog-card"><header id="dialog-band"><h2>Roll back?</h2><button class="close" id="close" aria-label="Close"></button></header><p>Nothing is deleted.</p></article></dialog>
	<div popover id="panel"><p>Duplicate</p></div>
	<script>document.getElementById("panel").showPopover();</script>
</main>`;

/** @param {import("@playwright/test").Page} page */
const probe = (page) => page.evaluate(() => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 1;
	const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));
	/** @param {string} color @returns {number[]} sRGB 0..1 and alpha */
	const rgba = (color) => {
		g.clearRect(0, 0, 1, 1);
		g.fillStyle = "#000";
		g.fillStyle = color;
		g.fillRect(0, 0, 1, 1);
		return [...g.getImageData(0, 0, 1, 1).data].map((v) => v / 255);
	};
	/** @param {number[]} top @param {number[]} under */
	const over = (top, under) => top.slice(0, 3).map((v, i) => v * top[3] + under[i] * (1 - top[3])).concat(1);
	const lin = (/** @type {number} */ v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
	const luminance = (/** @type {number[]} */ c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
	const ratio = (/** @type {number[]} */ a, /** @type {number[]} */ b) => {
		const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
		return (high + 0.05) / (low + 0.05);
	};
	const style = (/** @type {string} */ id, /** @type {string | null} */ pseudo = null) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)), pseudo);
	const token = (/** @type {string} */ id, /** @type {string} */ name) => {
		const span = document.createElement("span");
		/** @type {Element} */ (document.getElementById(id)).append(span);
		span.style.color = `var(${name})`;
		const value = getComputedStyle(span).color;
		span.remove();
		return value;
	};
	const canvasColor = rgba(getComputedStyle(document.documentElement).backgroundColor);
	const card = over(rgba(style("card").backgroundColor), canvasColor);
	const dialogCard = rgba(style("dialog-card").backgroundColor);
	// A button's worst painted pixel: the fill under the bottom of its volume.
	const volume = (/** @type {string} */ id) => {
		const s = style(id);
		const fill = over(rgba(s.backgroundColor), card);
		// The darkest stop of the gradient: black at its highest alpha.
		const alphas = [...s.backgroundImage.matchAll(/(?:oklch\(0 0 0|rgba\(0, 0, 0,) \/? ?([\d.]+)\)/g)].map((match) => Number(match[1]));
		const alpha = alphas.length ? Math.max(...alphas) : 0;
		return { fill, bottom: over([0, 0, 0, alpha], fill), label: rgba(s.color) };
	};
	const buttons = Object.fromEntries(["primary", "neutral", "danger"].map((id) => {
		const v = volume(id);
		return [id, { ratio: Math.min(ratio(v.label, v.fill), ratio(v.label, v.bottom)), shaded: v.bottom.some((channel, i) => channel !== v.fill[i]) }];
	}));
	// Marks: the drawn mark against its fill, by state.
	const mark = (/** @type {string} */ id) => ratio(rgba(style(id, "::before").backgroundColor), over(rgba(style(id).backgroundColor), card));
	const thumb = ratio(rgba(style("switch-invalid", "::before").backgroundColor), over(rgba(style("switch-invalid").backgroundColor), card));
	// Badges: text on the fill mixed into the surface they sit on.
	const badge = (/** @type {string} */ id, /** @type {number[]} */ under) => ratio(rgba(style(id).color), over(rgba(style(id).backgroundColor), under));
	const panel = rgba(token("panel", "--cirth-popover-background-color"));
	const mix = Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById("panel"))).getPropertyValue("--cirth-floating-background-mix")) / 100;
	const composite = (/** @type {number[]} */ back) => panel.slice(0, 3).map((v, i) => v * mix + back[i] * (1 - mix)).concat(1);
	const texts = ["--cirth-ink", "--cirth-muted-color", "--cirth-primary-text"].map((name) => rgba(token("panel", name)));
	const glass = Math.min(...[[0, 0, 0, 1], [1, 1, 1, 1]].flatMap((back) => texts.map((t) => ratio(t, composite(back)))));
	const band = (/** @type {string} */ bandId, /** @type {number[]} */ body) => ratio(over(rgba(style(bandId).backgroundColor), body), body);
	// A level's ring: the layer drawn as a 1px spread with no offset or blur;
	// the engine may serialise its colour first or last. How much lighter,
	// over the canvas, than the surface it outlines.
	const ringOver = (/** @type {string} */ id, /** @type {number[]} */ surface) => {
		const layers = style(id).boxShadow.split(/,(?![^(]*\))/).map((layer) => layer.trim());
		const layer = layers.find((candidate) => / 0px 0px 0px 1px/.test(` ${candidate}`) && !candidate.includes("inset"));
		return layer ? luminance(over(rgba(layer.replace(/ ?0px 0px 0px 1px ?/, "").trim()), canvasColor)) - luminance(surface) : null;
	};
	return {
		dark: matchMedia("(prefers-color-scheme: dark)").matches,
		buttons,
		fieldEdge: Math.min(ratio(rgba(style("field").borderTopColor), card), ratio(rgba(style("field").borderTopColor), canvasColor)),
		checkedEdge: (() => {
			// The mark's edge is its inset ring; its colour is the layer's.
			const inset = style("checked").boxShadow.split(/,(?![^(]*\))/).find((layer) => layer.includes("inset")) ?? "";
			const color = /(oklch|rgba?|color)\([^)]*\)/.exec(inset)?.[0] ?? "transparent";
			return Math.min(ratio(rgba(color), card), ratio(rgba(color), canvasColor));
		})(),
		chosenEdge: ratio(rgba(style("chosen", "::before").borderTopColor), over(rgba(style("chosen").backgroundColor), card)),
		marks: { checked: mark("checked"), valid: mark("valid"), invalid: mark("invalid") },
		thumb,
		badges: {
			card: ["primary", "secondary", "success", "warning", "error"].map((name) => badge(`badge-${name}`, card)),
			canvas: badge("badge-canvas", canvasColor),
			selected: badge("badge-selected", over(rgba(style("selected-row").backgroundColor), card)),
			hue: [style("badge-selected").backgroundColor, style("badge-success").backgroundColor],
		},
		glass,
		bands: { card: band("band", card), dialog: band("dialog-band", dialogCard) },
		rings: { card: ringOver("card", card), dialog: ringOver("dialog-card", dialogCard), menu: ringOver("panel", panel) },
		cardEdge: style("card").borderTopColor,
		shadows: { card: style("card").boxShadow, primary: style("primary").boxShadow, outline: style("outline").boxShadow, group: style("group-button").boxShadow, close: style("close").boxShadow, closeImage: style("close").backgroundImage, groupImage: style("group-button").backgroundImage, groupEdge: style("group-button").borderTopColor, fieldEdgeColor: style("group-field").borderTopColor },
	};
});

for (const colorScheme of /** @type {const} */ (["light", "dark"])) {
	test(`${colorScheme}: labels, edges, marks, badges and glass hold their floors`, async ({ browser }) => {
		const context = await browser.newContext({ colorScheme, reducedMotion: "reduce" });
		try {
			const page = await context.newPage();
			await setContent(page, `<style>${css}</style>${markup}`);
			const m = await probe(page);

			for (const [name, value] of Object.entries(m.buttons)) {
				expect(value.ratio, `the ${name} button's label at its worst pixel`).toBeGreaterThanOrEqual(4.5);
				expect(value.shaded, `the ${name} button has no volume (maintainer, 2026-12-10)`).toBe(false);
			}
			expect(m.fieldEdge, "a field's edge on a card and on the canvas").toBeGreaterThanOrEqual(3);
			expect(m.checkedEdge, "a checked mark's edge on a card and on the canvas (D1)").toBeGreaterThanOrEqual(3);
			expect(m.chosenEdge, "the chosen segment's edge on its track").toBeGreaterThanOrEqual(3);
			for (const [state, value] of Object.entries(m.marks)) expect(value, `a ${state} mark on its fill (D12)`).toBeGreaterThanOrEqual(3);
			expect(m.thumb, "an invalid switch's thumb on its fill (D12)").toBeGreaterThanOrEqual(3);
			for (const value of [...m.badges.card, m.badges.canvas, m.badges.selected]) expect(value, "a badge's text on its fill").toBeGreaterThanOrEqual(4.5);
			expect(m.badges.hue[0], "a badge on a selected row keeps the fill it has on the card").toBe(m.badges.hue[1]);
			expect(m.glass, "ink, muted and accent text over a translucent panel on black and white content").toBeGreaterThanOrEqual(4.5);
			expect(Math.abs(m.bands.card - m.bands.dialog), "a band reads the same against its body in a card and a dialog (D14)").toBeLessThanOrEqual(0.02);
			if (m.dark) for (const [name, value] of Object.entries(m.rings)) expect(value, `a ${name}'s ring is lighter than its surface (D13)`).toBeGreaterThan(0);

			// Cards float without an edge; filled buttons take the control's
			// depth; the quiet variants, a group's members and the close
			// control stay flat.
			expect(m.cardEdge).toBe("rgba(0, 0, 0, 0)");
			expect(m.shadows.card, "the card's rim and level").toContain("inset");
			expect(m.shadows.primary, "a filled button has a depth").not.toMatch(/^(none|rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)$/);
			for (const key of /** @type {const} */ (["outline", "group", "close"])) expect(m.shadows[key], `the ${key} button has no level`).toMatch(/^(none|rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)$/);
			expect(m.shadows.closeImage, "the close control has no volume").toBe("none");
			expect(m.shadows.groupImage, "a group's button has no volume").toBe("none");
			expect(m.shadows.groupEdge, "a group's neutral button takes the field's edge").toBe(m.shadows.fieldEdgeColor);
		} finally {
			await context.close();
		}
	});
}

// A button's depth (maintainer, 2026-12-10, direction B): no volume, a 1px
// ring and a shadow of 2px at rest, 3px under the pointer, never a card's
// level: a control sits in the form, it does not float above it.
/** @param {string} value */
const layers = (value) => [...value.matchAll(/(?:rgba?|oklch|oklab|color)\([^)]*\)\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px/g)].map((match) => ({ x: Number(match[1]), y: Number(match[2]), blur: Number(match[3]), spread: Number(match[4]) }));
for (const colorScheme of /** @type {const} */ (["light", "dark"])) {
	test(`${colorScheme}: a raised button rests on a 1px ring and a 2px shadow, 3px under the pointer, with no volume`, async ({ browser }) => {
		const context = await browser.newContext({ colorScheme, reducedMotion: "reduce" });
		try {
			const page = await context.newPage();
			await setContent(page, `<style>${css}</style><main class="container"><article><p><button id="primary" type="button">Save</button> <button id="neutral" type="button" class="secondary">Cancel</button> <button id="danger" type="button" class="danger">Delete</button></p></article></main>`);
			for (const id of ["primary", "neutral", "danger"]) {
				const rest = await page.locator(`#${id}`).evaluate((element) => ({ shadow: getComputedStyle(element).boxShadow, image: getComputedStyle(element).backgroundImage }));
				expect(rest.image, `${id}: no volume`).toBe("none");
				const atRest = layers(rest.shadow);
				expect(atRest[0], `${id}: a 1px ring first`).toEqual({ x: 0, y: 0, blur: 0, spread: 1 });
				expect(Math.max(...atRest.map((layer) => layer.blur)), `${id}: a 2px shadow at rest`).toBe(2);
				await page.locator(`#${id}`).hover();
				const hover = layers(await page.locator(`#${id}`).evaluate((element) => getComputedStyle(element).boxShadow));
				expect(hover[0], `${id}: the ring under the pointer`).toEqual({ x: 0, y: 0, blur: 0, spread: 1 });
				expect(Math.max(...hover.map((layer) => layer.blur)), `${id}: a 3px shadow under the pointer`).toBe(3);
				await page.mouse.move(0, 0);
			}
		} finally {
			await context.close();
		}
	});
}

// A checked mark stands 3:1 on its surface by its fill alone, and draws no
// edge of another colour: in the dark scheme a light edge around a dark
// fill read as a glow (maintainer, 2026-12-11). The white mark or thumb
// keeps 3:1 on the fill. On the canvas, a card and a menu's surface, the
// lightest a mark sits on.
for (const colorScheme of /** @type {const} */ (["light", "dark"])) {
	test(`${colorScheme}: a checked mark's fill is its edge and holds 3:1 on every surface, with its mark 3:1 on it`, async ({ browser }) => {
		const context = await browser.newContext({ colorScheme, reducedMotion: "reduce" });
		try {
			const page = await context.newPage();
			const marks = (/** @type {string} */ at) => `<label><input type="checkbox" role="switch" id="switch-${at}" checked> Live</label> <label><input type="checkbox" id="box-${at}" checked> Notify</label> <label><input type="radio" name="r-${at}" id="radio-${at}" checked> Stable</label>`;
			await setContent(page, `<style>${css}</style><main class="container"><p id="canvas-row">${marks("canvas")}</p><article id="card-surface"><p>${marks("card")}</p></article><div id="menu-surface" style="padding:1rem;background-color:var(--cirth-popover-background-color)">${marks("menu")}</div></main>`);
			const m = await page.evaluate(() => {
				const cv = document.createElement("canvas");
				cv.width = cv.height = 1;
				const g = /** @type {CanvasRenderingContext2D} */ (cv.getContext("2d", { willReadFrequently: true }));
				const rgb = (/** @type {string} */ c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = "#000"; g.fillStyle = c; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data]; };
				const lum = (/** @type {string} */ c) => { const [r, gg, b] = rgb(c).slice(0, 3).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * gg + 0.0722 * b; };
				const ratio = (/** @type {string} */ a, /** @type {string} */ b) => { const [h, l] = [lum(a), lum(b)].sort((x, y) => y - x); return (h + 0.05) / (l + 0.05); };
				const surfaces = {
					canvas: getComputedStyle(document.documentElement).backgroundColor,
					card: getComputedStyle(/** @type {Element} */ (document.getElementById("card-surface"))).backgroundColor,
					menu: getComputedStyle(/** @type {Element} */ (document.getElementById("menu-surface"))).backgroundColor,
				};
				return Object.entries(surfaces).flatMap(([at, surface]) => ["switch", "box", "radio"].map((kind) => {
					const input = /** @type {Element} */ (document.getElementById(`${kind}-${at}`));
					const style = getComputedStyle(input);
					const inset = style.boxShadow.split(/,(?![^(]*\))/).find((layer) => layer.includes("inset")) ?? "";
					const edge = kind === "switch" ? style.borderTopColor : /(oklch|rgba?|color)\([^)]*\)/.exec(inset)?.[0] ?? "";
					const mark = getComputedStyle(input, "::before").backgroundColor;
					return { name: `${kind} on the ${at}`, edge: edge === style.backgroundColor, fill: ratio(style.backgroundColor, surface), mark: ratio(mark, style.backgroundColor) };
				}));
			});
			for (const entry of m) {
				expect(entry.edge, `${entry.name}: the edge is the fill`).toBe(true);
				expect(entry.fill, `${entry.name}: the fill on its surface`).toBeGreaterThanOrEqual(3);
				expect(entry.mark, `${entry.name}: the mark or thumb on the fill`).toBeGreaterThanOrEqual(3);
			}
		} finally {
			await context.close();
		}
	});
}

test("Metro turns the materials off with its tokens", async ({ page }) => {
	await setContent(page, `<style>${css}${metro}</style>${markup}`);
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		const panel = style("panel");
		return { card: style("card").boxShadow, edge: style("card").borderTopColor, button: style("primary").boxShadow, image: style("primary").backgroundImage, filter: panel.backdropFilter, panel: panel.boxShadow };
	});
	// Off is a zero transparent shadow, which a halo can compose onto.
	const off = /^(none|rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)$/;
	expect(m.card).toMatch(off);
	expect(m.edge, "a visible card edge").not.toBe("rgba(0, 0, 0, 0)");
	expect(m.button).toMatch(off);
	expect(m.image).toBe("none");
	expect(m.filter).toBe("none");
	expect(m.panel).toMatch(off);
});

test("more contrast makes floating panels opaque, with no blur", async ({ browser, browserName }) => {
	test.skip(browserName !== "chromium", "prefers-contrast is emulated in Chromium");
	const context = await browser.newContext({ contrast: "more" });
	try {
		const page = await context.newPage();
		await setContent(page, `<style>${css}</style>${markup}`);
		const panel = await page.evaluate(() => {
			const s = getComputedStyle(/** @type {Element} */ (document.getElementById("panel")));
			const canvas = document.createElement("canvas");
			const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
			g.fillStyle = s.backgroundColor;
			g.fillRect(0, 0, 1, 1);
			return { alpha: g.getImageData(0, 0, 1, 1).data[3], filter: s.backdropFilter };
		});
		expect(panel).toEqual({ alpha: 255, filter: "none" });
	} finally {
		await context.close();
	}
});

const presetSheets = { default: "", material: read("presets/material.css"), metro: read("presets/metro.css") };

// States the review of 2026-12-10 found uncovered: the focus halo on every
// theme, the ring against its halo, a pressed button, a selection's edge
// under the pointer, indeterminate and on a switch (D1), and the dark menu
// against the card beneath.
for (const [preset, sheet] of Object.entries(presetSheets)) for (const colorScheme of /** @type {const} */ (["light", "dark"])) {
	test(`${preset}, ${colorScheme}: focus halo, pressed level and selected edges in every state`, async ({ browser, browserName }) => {
		const context = await browser.newContext({ colorScheme, reducedMotion: "reduce" });
		try {
			const page = await context.newPage();
			await setContent(page, `<style>${css}${sheet}</style><main class="container"><article id="card">
				<p><input id="before" aria-label="Before"> <button id="focus" type="button">Save</button></p>
				<p><button id="press" type="button">Press</button></p>
				<div class="group"><input aria-label="Concurrency" value="4"><button id="group-press" type="button">Go</button></div>
				<label id="hover-label"><input id="hover-mark" type="checkbox" checked> Hovered</label>
				<label><input id="mixed" type="checkbox"> Mixed</label>
				<label><input id="switch" type="checkbox" role="switch" checked> Switch</label>
			</article><div popover id="menu"><p>Item</p></div><script>document.getElementById("menu").showPopover();</script></main>`);
			await page.evaluate(() => { /** @type {HTMLInputElement} */ (document.getElementById("mixed")).indeterminate = true; });

			// The halo: keyboard focus on a filled button.
			// WebKit on macOS moves Tab between fields only; Alt+Tab reaches buttons.
			await page.focus("#before");
			await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
			const focus = await page.evaluate(() => {
				const canvas = document.createElement("canvas");
				canvas.width = canvas.height = 1;
				const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));
				const rgba = (/** @type {string} */ color) => { g.clearRect(0, 0, 1, 1); g.fillStyle = "#000"; g.fillStyle = color; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].map((v) => v / 255); };
				const over = (/** @type {number[]} */ top, /** @type {number[]} */ under) => top.slice(0, 3).map((v, i) => v * top[3] + under[i] * (1 - top[3])).concat(1);
				const lin = (/** @type {number} */ v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
				const luminance = (/** @type {number[]} */ c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
				const ratio = (/** @type {number[]} */ a, /** @type {number[]} */ b) => { const [h, l] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (h + 0.05) / (l + 0.05); };
				const style = getComputedStyle(/** @type {Element} */ (document.getElementById("focus")));
				const card = over(rgba(getComputedStyle(/** @type {Element} */ (document.getElementById("card"))).backgroundColor), rgba(getComputedStyle(document.documentElement).backgroundColor));
				const ring = rgba(style.outlineColor);
				return { shadow: style.boxShadow, ringOnHalo: ratio(ring, over([...ring.slice(0, 3), 0.2], card)) };
			});
			if (preset === "default") {
				expect(focus.shadow, "a focused button draws its halo").toMatch(/0px 0px 0px 6px/);
			} else {
				expect(focus.shadow, `${preset} zeroes the outer focus halo`).toMatch(/0px 0px 0px 0px$/);
			}
			expect(focus.ringOnHalo, "the focus ring against its own halo").toBeGreaterThanOrEqual(3);

			// Pressed: back to the resting level; a group's member flat and still.
			const rest = await page.locator("#press").evaluate((element) => getComputedStyle(element).boxShadow);
			const box = /** @type {{ x: number, y: number, width: number, height: number }} */ (await page.locator("#press").boundingBox());
			await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
			await page.mouse.down();
			const pressed = await page.locator("#press").evaluate((element) => getComputedStyle(element).boxShadow);
			await page.mouse.up();
			expect(pressed, "a pressed button settles on its resting level").toBe(rest);
			const group = /** @type {{ x: number, y: number, width: number, height: number }} */ (await page.locator("#group-press").boundingBox());
			await page.mouse.move(group.x + group.width / 2, group.y + group.height / 2);
			await page.mouse.down();
			const groupPressed = await page.locator("#group-press").evaluate((element) => ({ shadow: getComputedStyle(element).boxShadow, transform: getComputedStyle(element).transform, translate: getComputedStyle(element).translate }));
			await page.mouse.up();
			expect(groupPressed.shadow, "a group's member stays flat when pressed").toMatch(/^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px$/);
			expect(groupPressed.transform).toBe("none");
			expect(groupPressed.translate, "a group's member does not move").toBe("none");

			await page.hover("#hover-label");
			const m = await page.evaluate(() => {
				const canvas = document.createElement("canvas");
				canvas.width = canvas.height = 1;
				const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));
				const rgba = (/** @type {string} */ color) => { g.clearRect(0, 0, 1, 1); g.fillStyle = "#000"; g.fillStyle = color; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].map((v) => v / 255); };
				const over = (/** @type {number[]} */ top, /** @type {number[]} */ under) => top.slice(0, 3).map((v, i) => v * top[3] + under[i] * (1 - top[3])).concat(1);
				const lin = (/** @type {number} */ v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
				const luminance = (/** @type {number[]} */ c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
				const ratio = (/** @type {number[]} */ a, /** @type {number[]} */ b) => { const [h, l] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (h + 0.05) / (l + 0.05); };
				const style = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
				const canvasColor = rgba(getComputedStyle(document.documentElement).backgroundColor);
				const card = over(rgba(style("card").backgroundColor), canvasColor);
				const insetColor = (/** @type {string} */ id) => /(oklch|oklab|lch|lab|hsla?|hwb|rgba?|color)\([^)]*\)/.exec(style(id).boxShadow.split(/,(?![^(]*\))/).find((layer) => layer.includes("inset")) ?? "")?.[0] ?? "transparent";
				const edge = (/** @type {string} */ color) => Math.min(ratio(rgba(color), card), ratio(rgba(color), canvasColor));
				// The clicks above light-dismiss the popover: open it to read it.
				const pop = /** @type {HTMLElement} */ (document.getElementById("menu"));
				if (!pop.matches(":popover-open")) pop.showPopover();
				const menu = over(rgba(style("menu").backgroundColor), canvasColor);
				return {
					dark: matchMedia("(prefers-color-scheme: dark)").matches,
					hovered: edge(insetColor("hover-mark")),
					mixed: edge(insetColor("mixed")),
					switchEdge: edge(style("switch").borderTopColor),
					menuOnCard: ratio(menu, card),
				};
			});
			expect(m.hovered, "a checked mark's edge under the pointer (D1)").toBeGreaterThanOrEqual(3);
			expect(m.mixed, "an indeterminate mark's edge (D1)").toBeGreaterThanOrEqual(3);
			expect(m.switchEdge, "a checked switch's edge (D1)").toBeGreaterThanOrEqual(3);
			if (m.dark && preset === "default") expect(m.menuOnCard, "a dark menu against the card beneath").toBeGreaterThanOrEqual(1.15);
		} finally {
			await context.close();
		}
	});
}

// A forced dark subtree on a light page keeps a preset's materials, and a
// popover there takes the dark shadow (the CSS review of 2026-12-10).
for (const [preset, sheet] of Object.entries(presetSheets)) {
	test(`${preset}: a forced dark subtree keeps the theme's materials`, async ({ page }) => {
		await setContent(page, `<style>${css}${sheet}</style><main class="container"><section data-theme="dark"><article id="card">Card</article><div id="pop" popover>Pop</div></section></main>`);
		const m = await page.evaluate(() => {
			const pop = /** @type {HTMLElement} */ (document.getElementById("pop"));
			pop.showPopover();
			const probe = document.createElement("i");
			probe.style.boxShadow = "var(--cirth-box-shadow)";
			document.querySelector("section")?.append(probe);
			return { edge: getComputedStyle(/** @type {Element} */ (document.getElementById("card"))).borderTopColor, popover: getComputedStyle(pop).boxShadow, shared: getComputedStyle(probe).boxShadow };
		});
		const flat = ["material", "metro"].includes(preset);
		if (flat) expect(m.edge, "a flat preset's card keeps its edge in a dark subtree").not.toBe("rgba(0, 0, 0, 0)");
		else expect(m.edge, "a card stays edgeless in a dark subtree").toBe("rgba(0, 0, 0, 0)");
		expect(m.popover, "a popover takes the subtree's shadow").toBe(m.shared);
	});
}

test("more contrast gives cards and floating panels the container edge again", async ({ browser, browserName }) => {
	test.skip(browserName !== "chromium", "prefers-contrast is emulated in Chromium");
	const context = await browser.newContext({ contrast: "more" });
	try {
		const page = await context.newPage();
		await setContent(page, `<style>${css}</style>${markup}`);
		const edges = await page.evaluate(() => ["card", "panel"].map((id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id))).borderTopColor));
		for (const edge of edges) expect(edge).not.toBe("rgba(0, 0, 0, 0)");
	} finally {
		await context.close();
	}
});

