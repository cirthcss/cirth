const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { listPresetNames } = require("../scripts/lib/presets");

// Application presets (specs/application-presets.md): Material and Metro
// over the application core, token-only; Plain removed. Material follows its
// own design language as far as the existing tokens reach: 40px controls,
// its heading ladder, a 2px checkbox corner, outlined cards, menus without
// an edge (it returns under more contrast), a faint ring at rest in light, a
// shadow under the pointer and no press movement, emphasized motion, a dark
// red label on the dark danger button. Every size is read from layout or from a probe, never from the
// stylesheet's text.

const root = path.join(__dirname, "..");
/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(root, "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`presets.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const core = read("cirth.css");
const editorial = read("cirth.editorial.css");
const presets = { material: read("presets/material.css"), metro: read("presets/metro.css") };

const screen = `<main class="container">
	<h1 id="h1">Deployments</h1><h2 id="h2">Recent</h2><h3 id="h3">Settings</h3><h4 id="h4">Group</h4><h5 id="h5">Item</h5><h6 id="h6">Detail</h6>
	<p id="p1">First paragraph.</p><p id="p2">Second paragraph.</p>
	<aside><nav aria-label="Section"><ul><li><a id="nav-current" href="#h1" aria-current="page">Overview</a><ul id="nav-nested"><li><a id="nav-child" href="#h3">Sub-item</a></li></ul></li><li><a id="nav-other" href="#h2">Activity</a></li></ul></nav></aside>
	<form onsubmit="return false"><label>Name <input type="text" id="field"></label><label>Region <select id="select"><option>eu-central</option></select></label>
		<label><input type="checkbox" id="check"> Notify</label>
		<label><input type="checkbox" role="switch" id="switch-off"> Alerts</label>
		<label><input type="checkbox" role="switch" id="switch-on" checked> Live</label>
		<label>Level <input type="range" id="range" value="50"></label>
		<progress id="progress" value="60" max="100"></progress>
		<span class="badge" id="badge">Active</span>
		<p><button type="submit" id="button">Save</button> <button type="button" class="secondary" id="secondary">Discard</button> <button type="button" class="ghost" id="ghost">Export</button> <button type="button" class="danger" id="danger">Delete</button></p>
		<div class="group"><input type="text" id="group-input" aria-label="Filter"><button type="button" id="group-button">Apply</button></div>
		<fieldset class="segmented" id="segmented"><legend>View</legend><label id="segment"><input type="radio" name="v" checked> List</label><label id="segment-mid"><input type="radio" name="v"> Grid</label><label id="segment-last"><input type="radio" name="v"> Tree</label></fieldset></form>
	<section class="card" id="card"><header id="band"><h2>Card</h2></header><p>Body.</p><label>Card field <input type="text" id="card-field"></label></section>
	<table id="table"><thead><tr><th scope="col">Name</th></tr></thead><tbody><tr><td id="cell">api</td></tr></tbody></table>
	<dialog id="dialog" open><section class="card" id="dialog-panel"><header><h2>Confirm</h2></header><p>Body.</p></section></dialog>
	<div popover id="popover"><p>Hint.</p></div>
</main>`;

/**
 * @param {{ preset?: string, scheme?: string, head?: string, htmlClass?: string }} options
 */
const doc = ({ preset = "", scheme = "light", head = "", htmlClass = "" }) => `<html lang="en" data-theme="${scheme}"${htmlClass ? ` class="${htmlClass}"` : ""}><head><title>Presets</title><style>${core}</style><style>${preset ? presets[/** @type {"material" | "metro"} */ (preset)] : ""}</style>${htmlClass === "editorial" ? `<style>${editorial}</style>` : ""}${head}</head><body>${screen}</body></html>`;

/** @param {import("@playwright/test").Page} page */
const measure = (page) => page.evaluate(() => {
	/** @param {string} id */
	const el = (id) => /** @type {HTMLElement} */ (document.getElementById(id));
	/** @param {string} id */
	const style = (id) => getComputedStyle(el(id));
	/** @param {string} id */
	const height = (id) => el(id).getBoundingClientRect().height;
	const probe = document.createElement("i");
	probe.style.cssText = "display: block; position: absolute;";
	document.body.append(probe);
	/** @param {string} name */
	const length = (name) => {
		probe.style.inlineSize = `var(${name})`;
		return Number.parseFloat(getComputedStyle(probe).inlineSize);
	};
	/** @param {string} name */
	const raw = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
	/** @param {string} name */
	const duration = (name) => {
		probe.style.transitionDuration = `var(${name})`;
		return Number.parseFloat(getComputedStyle(probe).transitionDuration) * 1000;
	};
	/** @param {string} name */
	const easing = (name) => {
		probe.style.transitionTimingFunction = `var(${name})`;
		return getComputedStyle(probe).transitionTimingFunction;
	};
	/** @param {string} name */
	const color = (name) => {
		probe.style.color = `var(${name})`;
		return getComputedStyle(probe).color;
	};
	// A colour as painted, so a mix written in another space compares as sRGB.
	const canvas = /** @type {CanvasRenderingContext2D} */ (document.createElement("canvas").getContext("2d", { willReadFrequently: true }));
	/** @param {string} value */
	const painted = (value) => {
		canvas.clearRect(0, 0, 1, 1);
		canvas.fillStyle = value;
		canvas.fillRect(0, 0, 1, 1);
		const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
		return a === 0 ? "transparent" : `rgb(${r}, ${g}, ${b})`;
	};
	el("popover").showPopover();
	const out = {
		field: height("field"),
		select: height("select"),
		button: height("button"),
		secondary: height("secondary"),
		segment: height("segment"),
		secondaryRing: style("secondary").boxShadow,
		secondaryBackground: painted(style("secondary").backgroundColor),
		secondaryBorder: painted(style("secondary").borderTopColor),
		secondaryBorderWidth: Number.parseFloat(style("secondary").borderTopWidth),
		secondaryLabel: style("secondary").color,
		fieldRadius: Number.parseFloat(style("field").borderTopLeftRadius),
		fieldBorderWidth: Number.parseFloat(style("field").borderTopWidth),
		fieldPadInline: Number.parseFloat(style("field").paddingInlineStart),
		buttonRadius: Number.parseFloat(style("button").borderTopLeftRadius),
		buttonPadInline: Number.parseFloat(style("button").paddingInlineStart),
		groupButtonRadius: Number.parseFloat(style("group-button").borderTopRightRadius),
		cardRadius: Number.parseFloat(style("card").borderTopLeftRadius),
		cardBorderWidth: Number.parseFloat(style("card").borderTopWidth),
		cellBorderWidth: Number.parseFloat(style("cell").borderBottomWidth),
		dialogRadius: Number.parseFloat(style("dialog-panel").borderTopLeftRadius),
		dialogPadding: Number.parseFloat(style("dialog-panel").paddingLeft),
		navCurrentBg: painted(style("nav-current").backgroundColor),
		navCurrentColor: painted(style("nav-current").color),
		navCurrentRadius: Number.parseFloat(style("nav-current").borderTopLeftRadius),
		navOtherRadius: Number.parseFloat(style("nav-other").borderTopLeftRadius),
		navCurrentBarWidth: Number.parseFloat(getComputedStyle(el("nav-current"), "::after").borderInlineStartWidth),
		navNestedRailWidth: Number.parseFloat(style("nav-nested").borderInlineStartWidth),
		controlBorderColor: painted(color("--cirth-form-element-border-color")),
		headings: ["h1", "h2", "h3", "h4", "h5", "h6"].map((id) => Number.parseFloat(style(id).fontSize)),
		text: Number.parseFloat(style("p1").fontSize),
		paragraphGap: el("p2").getBoundingClientRect().top - el("p1").getBoundingClientRect().bottom,
		// The drawn mark's corner is the token; the box adds a 2px transparent band around it.
		checkRadius: length("--cirth-checkbox-border-radius"),
		checkBoxRadius: Number.parseFloat(style("check").borderTopLeftRadius),
		cardInset: Number.parseFloat(style("card").paddingTop) || Number.parseFloat(getComputedStyle(el("card").querySelector("p") || el("card")).marginInlineStart),
		cardBorder: style("card").borderTopColor,
		cardBorderPainted: painted(style("card").borderTopColor),
		separator: color("--cirth-muted-border-color"),
		cardBackground: painted(style("card").backgroundColor),
		cardFieldBackground: painted(style("card-field").backgroundColor),
		rangeThumbActive: painted(color("--cirth-range-thumb-active-color")),
		rangeTrack: painted(color("--cirth-range-border-color")),
		rangeActiveBorder: painted(color("--cirth-range-active-border-color")),
		primaryColor: painted(color("--cirth-primary")),
		segmentedSelectedBorder: painted(color("--cirth-segmented-selected-border-color")),
		raised: painted(color("--cirth-surface-raised")),
		overlay: painted(color("--cirth-surface-overlay")),
		canvasPainted: painted(color("--cirth-canvas")),
		bandBackground: painted(style("band").backgroundColor),
		popoverBackground: painted(style("popover").backgroundColor),
		popoverBorder: painted(style("popover").borderTopColor),
		popoverRadius: Number.parseFloat(style("popover").borderTopLeftRadius),
		badgeRadius: Number.parseFloat(style("badge").borderTopLeftRadius),
		ghostBg: painted(style("ghost").backgroundColor),
		switchOffBg: painted(style("switch-off").backgroundColor),
		switchOffBorder: painted(style("switch-off").borderTopColor),
		switchOffBorderWidth: Number.parseFloat(style("switch-off").borderTopWidth),
		switchOffRadius: Number.parseFloat(style("switch-off").borderTopLeftRadius),
		switchOffThumbBg: painted(getComputedStyle(el("switch-off"), "::before").backgroundColor),
		switchOffThumbRadius: Number.parseFloat(getComputedStyle(el("switch-off"), "::before").borderTopLeftRadius),
		switchOnBg: painted(style("switch-on").backgroundColor),
		segmentRadius: Number.parseFloat(style("segment").borderTopLeftRadius),
		segmentMidBorderLeft: painted(style("segment-mid").borderLeftColor),
		segmentChosenColor: painted(style("segment").color),
		progressBg: painted(style("progress").backgroundColor),
		progressBorder: painted(style("progress").borderTopColor),
		dialogBackground: painted(style("dialog-panel").backgroundColor),
		dialogBandBackground: painted(getComputedStyle(/** @type {Element} */ (el("dialog-panel").querySelector("header"))).backgroundColor),
		cellHeight: height("cell"),
		h1Weight: Number.parseFloat(style("h1").fontWeight),
		focusHaloWidth: length("--cirth-focus-halo-width"),
		choiceBorderWidth: length("--cirth-choice-border-width"),
		rangeThumbRadius: Number.parseFloat(getComputedStyle(el("range"), "::-webkit-slider-thumb").borderTopLeftRadius) || 0,
		rangeThumbWidth: length("--cirth-range-thumb-width"),
		pressOffset: length("--cirth-control-press-offset"),
		spacing: length("--cirth-spacing"),
		componentSpacing: length("--cirth-component-spacing"),
		fontSize3xl: length("--cirth-font-size-3xl"),
		motion: ["--cirth-motion-state", "--cirth-motion-small-in", "--cirth-motion-small-out", "--cirth-motion-large-in", "--cirth-motion-large-out", "--cirth-motion-travel", "--cirth-motion-glide"].map(duration),
		easeState: easing("--cirth-ease-state"),
		easeEnter: easing("--cirth-ease-enter"),
		easeExit: easing("--cirth-ease-exit"),
		easeSpring: easing("--cirth-ease-spring"),
		hoverShadow: raw("--cirth-button-hover-box-shadow"),
		dangerLabel: style("danger").color,
		dangerFill: style("danger").backgroundColor,
	};
	el("popover").hidePopover();
	probe.remove();
	return out;
});

/** @param {import("@playwright/test").Page} page @param {string} fill @param {string} label */
const contrast = (page, fill, label) => page.evaluate(([fill, label]) => {
	const context = /** @type {CanvasRenderingContext2D} */ (document.createElement("canvas").getContext("2d", { willReadFrequently: true }));
	/** @param {string} value */
	const rgb = (value) => {
		context.clearRect(0, 0, 1, 1);
		context.fillStyle = value;
		context.fillRect(0, 0, 1, 1);
		return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
	};
	/** @param {number[]} channels */
	const luminance = (channels) => channels.map((x) => { const c = x / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
	const [high, low] = [luminance(rgb(fill)), luminance(rgb(label))].sort((a, b) => b - a);
	return (high + 0.05) / (low + 0.05);
}, [fill, label]);

/**
 * @param {import("@playwright/test").Browser} browser
 * @param {import("@playwright/test").BrowserContextOptions} options
 * @param {(page: import("@playwright/test").Page) => Promise<void>} run
 */
const inContext = async (browser, options, run) => {
	const context = await browser.newContext(options);
	try {
		await run(await context.newPage());
	} finally {
		await context.close();
	}
};

test("Plain is removed: src/presets, dist/presets and the package exports list Material and Metro only", () => {
	expect(listPresetNames()).toEqual(["material", "metro"]);
	const shipped = fs.readdirSync(path.join(root, "dist/presets")).filter((file) => file.endsWith(".css")).sort();
	expect(shipped).toEqual(["material.css", "material.min.css", "metro.css", "metro.min.css"]);
	const exports = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).exports;
	expect(Object.keys(exports).filter((key) => key.startsWith("./presets/"))).toEqual(["./presets/material", "./presets/metro", "./presets/*"]);
});

for (const scheme of ["light", "dark"]) {
	test(`Material, ${scheme}: 40px controls and rows, M3 container surfaces, pill buttons/segmented, 4px fields/menus, 8px badges, 2px choice/switch strokes and zero focus halo`, async ({ page }) => {
		await setContent(page, doc({ preset: "material", scheme }));
		const m = await measure(page);
		for (const id of /** @type {const} */ (["field", "select", "button", "secondary", "segment"])) expect(m[id], `#${id}`).toBeCloseTo(40, 0);
		expect(m.cellHeight, "table rows follow 40px density").toBeGreaterThanOrEqual(39.5);
		expect(m.headings).toEqual([28, 22, 16, 14, 14, 14]);
		expect(m.text).toBe(14);
		expect(m.fieldRadius).toBe(4);
		expect(m.popoverRadius).toBe(4);
		expect(m.badgeRadius).toBe(8);
		expect(m.cardRadius).toBe(12);
		expect(m.buttonRadius).toBeGreaterThanOrEqual(100);
		expect(m.buttonPadInline, "pill buttons add optical side clearance").toBeGreaterThan(m.fieldPadInline);
		expect(m.groupButtonRadius, "joined group buttons share field radius").toBe(4);
		expect(m.dialogRadius).toBe(28);
		expect(m.dialogPadding).toBe(24);
		expect(m.checkRadius).toBe(2);
		expect(m.checkBoxRadius).toBe(4);
		expect(m.choiceBorderWidth).toBe(2);
		expect(m.focusHaloWidth).toBe(0);
		expect(m.ghostBg, "ghost button stays transparent at rest").toBe("transparent");
		expect(m.cardBorder, "the card's edge is the separator edge").toBe(m.separator);
		// M3 container tone hierarchy with seamless opaque header/footer bands.
		expect(m.cardBackground).toBe(scheme === "light" ? "rgb(247, 242, 250)" : "rgb(29, 27, 32)");
		expect(m.bandBackground, "card bands are seamless opaque").toBe(m.cardBackground);
		expect(m.popoverBackground).toBe(scheme === "light" ? "rgb(243, 237, 247)" : "rgb(33, 31, 38)");
		expect(m.dialogBackground).toBe(scheme === "light" ? "rgb(236, 230, 240)" : "rgb(43, 41, 48)");
		expect(m.dialogBandBackground, "dialog bands are seamless opaque").toBe(m.dialogBackground);
		// Hollow M3 switch with 2px outline and >= 3:1 unchecked thumb/border.
		expect(m.switchOffBorderWidth).toBe(2);
		expect(m.switchOffBorder).toBe(m.controlBorderColor);
		expect(m.switchOffThumbBg).toBe(m.controlBorderColor);
		expect(await contrast(page, m.switchOffBg, m.switchOffThumbBg)).toBeGreaterThanOrEqual(3);
		// Divided pill segmented buttons with >= 3:1 selected state border.
		expect(m.segmentRadius).toBeGreaterThanOrEqual(100);
		expect(m.segmentMidBorderLeft).toBe(m.controlBorderColor);
		expect(m.segmentedSelectedBorder).toBe(m.primaryColor);
		expect(await contrast(page, m.cardBackground, m.segmentedSelectedBorder)).toBeGreaterThanOrEqual(3);
		// Outlined field inside a card is transparent (not IACVT initial) so the host card surface shows through.
		expect(m.cardFieldBackground, "outlined field lets host card surface show through").toBe("transparent");
		// Progress and range tracks keep >= 3:1 boundaries.
		expect(m.progressBorder).toBe(m.controlBorderColor);
		expect(m.rangeActiveBorder).toBe(m.controlBorderColor);
		expect(await contrast(page, m.cardBackground, m.progressBorder)).toBeGreaterThanOrEqual(3);
		// No edge in light, where the shadow carries a popover; the cards' edge
		// in dark, where a popover in a dialog shares the panel's level.
		if (scheme === "light") expect(m.popoverBorder).toBe("transparent");
		else expect(m.popoverBorder).toBe(m.cardBorderPainted);
		// Tonal neutral button keeps M3 fill with M3 outline border (>= 3:1 against light and dark dialogs).
		expect(m.secondaryBackground).toBe(scheme === "light" ? "rgb(232, 222, 248)" : "rgb(74, 68, 88)");
		expect(m.secondaryBorder, "Material .secondary keeps M3 outline border for >= 3:1 dialog separation").toBe(m.controlBorderColor);
		expect(await contrast(page, m.dialogBackground, m.secondaryBorder), `Material ${scheme} .secondary border vs dialog >= 3:1`).toBeGreaterThanOrEqual(3);
		expect(m.secondaryRing).toMatch(/^(rgba\(0, 0, 0, 0\)|transparent) 0px 0px 0px 0px$|0px 0px 0px 0px (rgba\(0, 0, 0, 0\)|transparent)/);
		// Active stacked-nav pill without the 3px side bar or nested guide rail on screen.
		expect(m.navCurrentBg).toBe(scheme === "light" ? "rgb(232, 222, 248)" : "rgb(74, 68, 88)");
		expect(m.navCurrentRadius).toBeGreaterThanOrEqual(100);
		expect(m.navOtherRadius, "non-current stacked nav items share pill hover radius").toBeGreaterThanOrEqual(100);
		expect(m.navCurrentBarWidth).toBe(0);
		expect(m.navNestedRailWidth, "nested stacked nav drops guide rail in material").toBe(0);
		expect(await contrast(page, m.navCurrentBg, m.navCurrentColor)).toBeGreaterThanOrEqual(4.5);
		expect(m.spacing).toBe(16);
		expect(m.componentSpacing).toBe(16);
		expect(m.paragraphGap).toBeCloseTo(16, 0);
	});
}

for (const scheme of ["light", "dark"]) {
	test(`Material, ${scheme}: range thumb border tracks host card and dialog surface without IACVT initial`, async ({
		page,
	}) => {
		await page.emulateMedia({ colorScheme: /** @type {"light" | "dark"} */ (scheme) });
		// Extract the exact compiled border declaration on the range thumb pseudo-element
		// (getComputedStyle ignores ::-webkit-slider-thumb / ::-moz-range-thumb in Chromium/WebKit).
		const thumbBorderMatch = core.match(
			/::-webkit-slider-thumb\s*\{[^}]*?\bborder:\s*([^;]+);/,
		);
		expect(thumbBorderMatch, "compiled ::-webkit-slider-thumb border rule exists").not.toBeNull();
		const thumbBorderValue = /** @type {RegExpMatchArray} */ (thumbBorderMatch)[1];
		await setContent(
			page,
			`<html lang="en" data-theme="${scheme}"><head><style>${core}</style><style>${presets.material}</style></head><body>
				<article id="card"><input id="r-card" type="range" value="50"></article>
				<dialog id="dlg" open><section class="card" id="dlg-card"><input id="r-dlg" type="range" value="50"></section></dialog>
			</body></html>`,
		);
		const m = await page.evaluate((borderDecl) => {
			const rgb = (/** @type {string} */ color) => {
				const c = document.createElement("canvas");
				c.width = c.height = 1;
				const g = /** @type {CanvasRenderingContext2D} */ (c.getContext("2d"));
				g.fillStyle = color;
				g.fillRect(0, 0, 1, 1);
				return Array.from(g.getImageData(0, 0, 1, 1).data).join(",");
			};
			const evalBorderOn = (/** @type {Element} */ host) => {
				const probe = document.createElement("span");
				probe.style.border = borderDecl;
				host.appendChild(probe);
				const out = rgb(getComputedStyle(probe).borderTopColor);
				probe.remove();
				return out;
			};
			const card = /** @type {Element} */ (document.getElementById("card"));
			const dlgCard = /** @type {Element} */ (document.getElementById("dlg-card"));
			return {
				cardBg: rgb(getComputedStyle(card).backgroundColor),
				rCardThumbBorder: evalBorderOn(card),
				dlgBg: rgb(getComputedStyle(dlgCard).backgroundColor),
				rDlgThumbBorder: evalBorderOn(dlgCard),
				rootToken: getComputedStyle(document.documentElement).getPropertyValue("--cirth-range-thumb-border-color").trim(),
			};
		}, thumbBorderValue);
		expect(m.rootToken, "root token is valid color transparent, not IACVT initial").toBe("transparent");
		expect(m.rCardThumbBorder, "range thumb border inside card matches card surface").toBe(m.cardBg);
		expect(m.rDlgThumbBorder, "range thumb border inside dialog matches dialog surface").toBe(m.dlgBg);
	});
}

test("Material, forced-colors: active stacked-nav restores its 3px side bar", async ({ browser }) => {
	await inContext(browser, { forcedColors: "active" }, async (page) => {
		await setContent(page, doc({ preset: "material" }));
		test.skip(!(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)), "this engine does not emulate forced-colors");
		const m = await measure(page);
		expect(m.navCurrentBarWidth).toBe(3);
	});
});

for (const scheme of ["light", "dark"]) {
	test(`Material, ${scheme}, prefers-contrast: more: --cirth-muted-color clears 7:1 AAA on canvas, cards and dialogs`, async ({ browser }) => {
		await inContext(browser, { colorScheme: /** @type {"light" | "dark"} */ (scheme), contrast: "more" }, async (page) => {
			await setContent(page, doc({ preset: "material", scheme }));
			const supported = await page.evaluate(() => matchMedia("(prefers-contrast: more)").matches);
			test.skip(!supported, "this engine does not emulate prefers-contrast: more");
			const colors = await page.evaluate(() => {
				const probe = document.createElement("i");
				document.body.append(probe);
				const c = (/** @type {string} */ name) => {
					probe.style.color = `var(${name})`;
					return getComputedStyle(probe).color;
				};
				const out = {
					muted: c("--cirth-muted-color"),
					canvas: c("--cirth-canvas"),
					card: c("--cirth-card-background-color"),
					dialog: c("--cirth-modal-background-color"),
				};
				probe.remove();
				return out;
			});
			expect(await contrast(page, colors.canvas, colors.muted), `Material ${scheme} HC muted vs canvas >= 7:1`).toBeGreaterThanOrEqual(7);
			expect(await contrast(page, colors.card, colors.muted), `Material ${scheme} HC muted vs card >= 7:1`).toBeGreaterThanOrEqual(7);
			expect(await contrast(page, colors.dialog, colors.muted), `Material ${scheme} HC muted vs dialog >= 7:1`).toBeGreaterThanOrEqual(7);
		});
	});
}

test("Material: no press movement, a shadow under the pointer, emphasized motion", async ({ page }) => {
	await setContent(page, doc({ preset: "material" }));
	const m = await measure(page);
	expect(m.pressOffset).toBe(0);
	expect(m.hoverShadow).toMatch(/^0 1px 2px 0 \S+, 0 1px 3px 1px \S+$/);
	expect(m.motion).toEqual([200, 300, 150, 500, 200, 500, 300]);
	expect(m.easeState).toBe("cubic-bezier(0.2, 0, 0, 1)");
	expect(m.easeEnter).toBe("cubic-bezier(0.05, 0.7, 0.1, 1)");
	expect(m.easeExit).toBe("cubic-bezier(0.3, 0, 0.8, 0.15)");
	expect(m.easeSpring).toBe(m.easeEnter);
});

test("Material, dark: the danger button takes a red of Material's error palette, not the accent's label", async ({ page }) => {
	await setContent(page, doc({ preset: "material", scheme: "dark" }));
	const m = await measure(page);
	expect(m.dangerLabel).toBe("rgb(65, 14, 11)");
	expect(await contrast(page, m.dangerFill, m.dangerLabel)).toBeGreaterThanOrEqual(4.5);
});

// The fill as painted, under the press wash too: a pixel inside the
// button's padding, read from a screenshot.
for (const scheme of /** @type {const} */ (["light", "dark"])) {
	test(`Material, ${scheme}: the danger, primary and secondary labels hold 4.5:1 at rest, under the pointer and pressed`, async ({ page }) => {
		await setContent(page, doc({ preset: "material", scheme }));
		await page.locator("#dialog").evaluate((d) => /** @type {HTMLDialogElement} */ (d).close());
		for (const id of ["danger", "button", "secondary"]) {
			const button = page.locator(`#${id}`);
			await button.scrollIntoViewIfNeeded();
			const box = /** @type {{ x: number, y: number, width: number, height: number }} */ (await button.boundingBox());
			for (const state of ["rest", "hover", "pressed"]) {
				await page.mouse.move(0, 0);
				if (state !== "rest") await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
				if (state === "pressed") await page.mouse.down();
				await page.evaluate(() => { for (const a of document.getAnimations()) a.finish(); });
				const shot = await page.screenshot({ clip: { x: box.x + 12, y: box.y + box.height / 2, width: 1, height: 1 } });
				const fill = await page.evaluate(async (b64) => {
					const image = new Image();
					image.src = `data:image/png;base64,${b64}`;
					await image.decode();
					const canvas = /** @type {CanvasRenderingContext2D} */ (document.createElement("canvas").getContext("2d"));
					canvas.drawImage(image, 0, 0);
					const [r, g, b] = canvas.getImageData(0, 0, 1, 1).data;
					return `rgb(${r}, ${g}, ${b})`;
				}, shot.toString("base64"));
				const label = await button.evaluate((element) => getComputedStyle(element).color);
				expect(await contrast(page, fill, label), `#${id} ${state}`).toBeGreaterThanOrEqual(4.5);
				if (state === "pressed") await page.mouse.up();
			}
		}
	});
}

test("Material, light: the danger label stays white", async ({ page }) => {
	await setContent(page, doc({ preset: "material" }));
	const m = await measure(page);
	expect(m.dangerLabel).toBe("rgb(255, 255, 255)");
	expect(await contrast(page, m.dangerFill, m.dangerLabel)).toBeGreaterThanOrEqual(4.5);
});

for (const scheme of ["light", "dark"]) {
	test(`Material, ${scheme}, more contrast: the danger, secondary and active nav hold 7:1, popover and active nav bar return`, async ({ browser }) => {
		await inContext(browser, { colorScheme: /** @type {"light" | "dark"} */ (scheme), contrast: "more" }, async (page) => {
			await setContent(page, doc({ preset: "material", scheme }));
			test.skip(!(await page.evaluate(() => matchMedia("(prefers-contrast: more)").matches)), "this engine does not emulate prefers-contrast");
			const m = await measure(page);
			expect(await contrast(page, m.dangerFill, m.dangerLabel)).toBeGreaterThanOrEqual(7);
			expect(await contrast(page, m.secondaryBackground, m.secondaryLabel)).toBeGreaterThanOrEqual(7);
			expect(m.secondaryBorder).toBe(m.controlBorderColor);
			expect(await contrast(page, m.navCurrentBg, m.navCurrentColor)).toBeGreaterThanOrEqual(7);
			expect(m.navCurrentBarWidth, "high contrast restores 3px nav bar").toBe(3);
			expect(m.navCurrentRadius, "high contrast resets nav pill radius to 4px").toBe(4);
			expect(m.popoverBorder).not.toBe("transparent");
			expect(m.popoverBorder).toBe(m.cardBorderPainted);
			expect(await contrast(page, m.popoverBorder, m.canvasPainted), "the popover's edge on the page").toBeGreaterThanOrEqual(3);
		});
	});
}

test("Material, any coarse pointer: controls are 44px, and never shorter than with a mouse", async ({ browser }) => {
	await inContext(browser, { viewport: { width: 390, height: 900 }, hasTouch: true }, async (page) => {
		await setContent(page, doc({ preset: "material" }));
		test.skip(!(await page.evaluate(() => matchMedia("(any-pointer: coarse)").matches)), "this engine does not report a coarse pointer under touch emulation");
		const m = await measure(page);
		for (const id of /** @type {const} */ (["field", "select", "button", "secondary", "segment"])) expect(m[id], `#${id}`).toBeGreaterThanOrEqual(43.5);
		// Under the editorial layer the text is 16px: the mouse's 46.6px holds.
		await setContent(page, doc({ preset: "material", htmlClass: "editorial" }));
		const e = await measure(page);
		for (const id of /** @type {const} */ (["field", "select", "button"])) expect(e[id], `editorial #${id}`).toBeCloseTo(24 + 2 * 16 * (9 / 14) + 2, 0);
	});
});

test("Material: the heading ladder and the controls follow the base", async ({ page }) => {
	await setContent(page, doc({ preset: "material", head: "<style>:root { --cirth-base-size: 1rem; }</style>" }));
	const m = await measure(page);
	const ratio = 16 / 14;
	[28, 22, 16, 14, 14, 16 / ratio].forEach((px, i) => expect(m.headings[i]).toBeCloseTo(px * ratio, 1));
	// 16px text on its line (20/14 of it), the padding 9/14 of the text on each side, two 1px edges.
	expect(m.button).toBeCloseTo(16 * (20 / 14) + 2 * 16 * (9 / 14) + 2, 0);
});

test("Material with the editorial layer on html: the layer's sizes, Material's control padding", async ({ page }) => {
	await setContent(page, doc({ preset: "material", htmlClass: "editorial" }));
	const m = await measure(page);
	expect(m.text).toBe(16);
	expect(m.headings[0]).toBe(40);
	expect(m.headings[1]).toBe(34);
	expect(m.button).toBeCloseTo(24 + 2 * 16 * (9 / 14) + 2, 0);
});

for (const scheme of ["light", "dark"]) {
	test(`Metro, ${scheme}: stark canvas, light 40/28/20/16/14/14px ladder, square badges/switches/range/segmented, 2px controls on 1px cards, bordered neutral buttons and zero focus halo`, async ({ page }) => {
		await setContent(page, doc({ preset: "metro", scheme }));
		const m = await measure(page);
		expect(m.canvasPainted).toBe(scheme === "light" ? "rgb(255, 255, 255)" : "rgb(0, 0, 0)");
		expect(m.spacing).toBe(20);
		expect(m.componentSpacing).toBe(16);
		expect(m.paragraphGap).toBeCloseTo(20, 0);
		expect(m.fontSize3xl).toBe(28);
		expect(m.headings).toEqual([40, 28, 20, 16, 14, 14]);
		expect(m.h1Weight).toBe(300);
		for (const id of /** @type {const} */ (["field", "select", "button", "secondary"])) expect(m[id], `#${id}`).toBeCloseTo(36, 0);
		expect(m.fieldBorderWidth).toBe(2);
		expect(m.secondaryBorderWidth).toBe(2);
		expect(m.cardBorderWidth).toBe(1);
		expect(m.focusHaloWidth).toBe(0);
		expect(m.badgeRadius).toBe(0);
		expect(m.switchOffRadius).toBe(0);
		expect(m.switchOffThumbRadius).toBe(0);
		expect(m.switchOffBorderWidth).toBe(2);
		expect(await contrast(page, m.canvasPainted, m.switchOnBg)).toBeGreaterThanOrEqual(3);
		expect(await contrast(page, m.overlay, m.switchOnBg)).toBeGreaterThanOrEqual(3);
		expect(await contrast(page, m.switchOnBg, "rgb(255, 255, 255)")).toBeGreaterThanOrEqual(3);
		expect(await contrast(page, m.switchOffBg, m.switchOffBorder)).toBeGreaterThanOrEqual(3);
		expect(await contrast(page, m.switchOffBg, m.switchOffThumbBg)).toBeGreaterThanOrEqual(3);
		expect(m.rangeThumbRadius).toBe(0);
		expect(m.rangeThumbWidth).toBe(10);
		expect(await contrast(page, m.rangeTrack, m.rangeThumbActive), "active range thumb >= 3:1 on track").toBeGreaterThanOrEqual(3);
		expect(m.progressBorder).toBe(m.controlBorderColor);
		expect(m.segmentRadius).toBe(0);
		expect(m.segmentMidBorderLeft).toBe(m.controlBorderColor);
		expect(m.segmentChosenColor).toBe("rgb(255, 255, 255)");
		expect(await contrast(page, m.canvasPainted, m.segmentedSelectedBorder)).toBeGreaterThanOrEqual(3);
		expect(m.secondaryBackground).toBe("transparent");
		expect(m.secondaryBorder).toBe(m.controlBorderColor);
		expect(await contrast(page, m.canvasPainted, m.controlBorderColor)).toBeGreaterThanOrEqual(3);
		expect(m.popoverBorder).toBe(m.controlBorderColor);
		expect(m.fieldRadius).toBe(0);
		expect(m.buttonRadius).toBe(0);
		expect(m.buttonPadInline, "metro button keeps horizontal padding when radius is 0px").toBeGreaterThanOrEqual(10);
		expect(m.cardRadius).toBe(0);
		expect(m.dialogRadius).toBe(0);
		expect(m.pressOffset).toBe(0);
		expect(m.motion).toEqual([167, 167, 120, 167, 167, 167, 167]);
	});
}

test("Metro, any coarse pointer: 2px controls reach 44px", async ({ browser }) => {
	await inContext(browser, { viewport: { width: 390, height: 900 }, hasTouch: true }, async (page) => {
		await setContent(page, doc({ preset: "metro" }));
		test.skip(!(await page.evaluate(() => matchMedia("(any-pointer: coarse)").matches)), "this engine does not report a coarse pointer under touch emulation");
		const m = await measure(page);
		for (const id of /** @type {const} */ (["field", "select", "button", "secondary"])) expect(m[id], `#${id}`).toBeGreaterThanOrEqual(43.5);
	});
});

test("Core and presets: modal radius does not leak to nested cards/pre, headerless close stays unclipped, data-theme nav re-resolves and 0px form border stays valid", async ({ page }) => {
	const html = `<html lang="en" data-theme="light"><head><style>${core}</style><style>${presets.material}</style></head><body>
		<aside data-theme="dark" id="dark-aside" style="background: var(--cirth-canvas)">
			<nav aria-label="Dark sidebar"><ul><li><a id="dark-nav-current" href="#a" aria-current="page">Dark item</a></li></ul></nav>
		</aside>
		<dialog open id="nested-dialog"><section class="card" id="nested-panel">
			<button type="button" class="close" id="headerless-close" aria-label="Close"></button>
			<article id="inner-card"><p>Inner card</p></article>
			<pre id="inner-pre"><code>const x = 1;</code></pre>
		</section></dialog>
		<div id="zero-border" style="--cirth-form-element-border-width: 0px">
			<button type="button" id="zero-btn">Borderless</button>
		</div>
	</body></html>`;
	await setContent(page, html);
	const res = await page.evaluate(() => {
		const el = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));
		const panelBox = el("nested-panel").getBoundingClientRect();
		const closeBox = el("headerless-close").getBoundingClientRect();
		const closeStyle = getComputedStyle(el("headerless-close"));
		const zeroBtn = el("zero-btn");
		return {
			panelRadius: Number.parseFloat(getComputedStyle(el("nested-panel")).borderTopLeftRadius),
			innerCardRadius: Number.parseFloat(getComputedStyle(el("inner-card")).borderTopLeftRadius),
			innerPreRadius: Number.parseFloat(getComputedStyle(el("inner-pre")).borderTopLeftRadius),
			closePadLeft: Number.parseFloat(closeStyle.paddingLeft),
			closeTopInsidePanel: closeBox.top - panelBox.top,
			darkNavBg: getComputedStyle(el("dark-nav-current")).backgroundColor,
			darkNavColor: getComputedStyle(el("dark-nav-current")).color,
			zeroBtnHeight: zeroBtn.getBoundingClientRect().height,
			zeroBtnPadInline: Number.parseFloat(getComputedStyle(zeroBtn).paddingInlineStart),
		};
	});
	expect(res.panelRadius).toBe(28);
	expect(res.innerCardRadius, "nested card keeps 12px radius").toBe(12);
	expect(res.innerPreRadius, "nested pre keeps 12px radius").toBe(12);
	expect(res.closePadLeft, "headerless close button has 0 padding").toBe(0);
	expect(res.closeTopInsidePanel, "headerless close button is not clipped above panel").toBeGreaterThanOrEqual(0);
	expect(await contrast(page, res.darkNavBg, res.darkNavColor), "dark subtree nav current holds >= 4.5:1").toBeGreaterThanOrEqual(4.5);
	expect(res.zeroBtnHeight, "0px form border does not cause IACVT").toBeGreaterThanOrEqual(34);
	expect(res.zeroBtnPadInline).toBeGreaterThanOrEqual(10);
});

test("Default theme: forced-scheme dark subtree re-resolves --cirth-nav-current-color", async ({ page }) => {
	const html = `<html lang="en" data-theme="light"><head><style>${core}</style></head><body>
		<aside><nav aria-label="Light"><ul><li><a id="light-nav" href="#a" aria-current="page">Light</a></li></ul></nav></aside>
		<aside data-theme="dark" id="dark-aside" style="background: var(--cirth-canvas)"><nav aria-label="Dark"><ul><li><a id="dark-nav" href="#b" aria-current="page">Dark</a></li></ul></nav></aside>
	</body></html>`;
	await setContent(page, html);
	const colors = await page.evaluate(() => ({
		lightColor: getComputedStyle(/** @type {Element} */ (document.getElementById("light-nav"))).color,
		darkColor: getComputedStyle(/** @type {Element} */ (document.getElementById("dark-nav"))).color,
		darkBg: getComputedStyle(/** @type {Element} */ (document.getElementById("dark-aside"))).backgroundColor,
	}));
	expect(colors.darkColor).not.toBe(colors.lightColor);
	expect(await contrast(page, colors.darkBg, colors.darkColor)).toBeGreaterThanOrEqual(4.5);
});
