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
	<form><label>Name <input type="text" id="field"></label><label>Region <select id="select"><option>eu-central</option></select></label>
		<label><input type="checkbox" id="check"> Notify</label>
		<p><button type="submit" id="button">Save</button> <button type="button" class="secondary" id="secondary">Discard</button> <button type="button" class="danger" id="danger">Delete</button></p>
		<fieldset class="segmented"><legend>View</legend><label id="segment"><input type="radio" name="v" checked> List</label><label><input type="radio" name="v"> Grid</label></fieldset></form>
	<section class="card" id="card"><header id="band"><h2>Card</h2></header><p>Body.</p></section>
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
		raised: painted(color("--cirth-surface-raised")),
		overlay: painted(color("--cirth-surface-overlay")),
		canvasPainted: painted(color("--cirth-canvas")),
		bandBackground: painted(style("band").backgroundColor),
		popoverBackground: painted(style("popover").backgroundColor),
		popoverBorder: painted(style("popover").borderTopColor),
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
	test(`Material, ${scheme}: 40px controls, its heading ladder, a 2px checkbox corner, outlined cards on Cirth's levels, popovers without an edge, the core's spacing`, async ({ page }) => {
		await setContent(page, doc({ preset: "material", scheme }));
		const m = await measure(page);
		for (const id of /** @type {const} */ (["field", "select", "button", "secondary", "segment"])) expect(m[id], `#${id}`).toBeCloseTo(40, 0);
		expect(m.headings).toEqual([28, 22, 16, 14, 14, 14]);
		expect(m.text).toBe(14);
		expect(m.checkRadius).toBe(2);
		expect(m.checkBoxRadius).toBe(4);
		expect(m.cardBorder, "the card's edge is the separator edge").toBe(m.separator);
		// The surfaces stay Cirth's levels, which the picker's hover (the band)
		// and the notice (the card's level) read.
		expect(m.cardBackground, "a card is the raised level").toBe(m.raised);
		expect(m.bandBackground, "a card's band keeps its own tone").not.toBe(m.cardBackground);
		expect(m.popoverBackground, "a popover is the overlay level").toBe(m.overlay);
		// No edge in light, where the shadow carries a popover; the cards' edge
		// in dark, where a popover in a dialog shares the panel's level.
		if (scheme === "light") expect(m.popoverBorder).toBe("transparent");
		else expect(m.popoverBorder).toBe(m.cardBorderPainted);
		// A neutral button keeps a faint ring at rest in light, none in dark.
		if (scheme === "light") expect(m.secondaryRing).toMatch(/1px/);
		else expect(m.secondaryRing).toMatch(/^(rgba\(0, 0, 0, 0\)|transparent) 0px 0px 0px 1px$|0px 0px 0px 1px (rgba\(0, 0, 0, 0\)|transparent)/);
		expect(m.spacing).toBe(16);
		expect(m.componentSpacing).toBe(16);
		expect(m.paragraphGap).toBeCloseTo(16, 0);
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
	test(`Material, ${scheme}: the danger and primary labels hold 4.5:1 at rest, under the pointer and pressed`, async ({ page }) => {
		await setContent(page, doc({ preset: "material", scheme }));
		for (const id of ["danger", "button"]) {
			const button = page.locator(`#${id}`);
			const box = /** @type {{ x: number, y: number, width: number, height: number }} */ (await button.boundingBox());
			for (const state of ["rest", "hover", "pressed"]) {
				await page.mouse.move(0, 0);
				if (state !== "rest") await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
				if (state === "pressed") await page.mouse.down();
				await page.evaluate(() => { for (const a of document.getAnimations()) a.finish(); });
				const shot = await page.screenshot({ clip: { x: box.x + 3, y: box.y + box.height / 2, width: 1, height: 1 } });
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
	test(`Material, ${scheme}, more contrast: the danger label holds 7:1 and a popover has its edge back`, async ({ browser }) => {
		await inContext(browser, { colorScheme: /** @type {"light" | "dark"} */ (scheme), contrast: "more" }, async (page) => {
			await setContent(page, doc({ preset: "material", scheme }));
			test.skip(!(await page.evaluate(() => matchMedia("(prefers-contrast: more)").matches)), "this engine does not emulate prefers-contrast");
			const m = await measure(page);
			expect(await contrast(page, m.dangerFill, m.dangerLabel)).toBeGreaterThanOrEqual(7);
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

test("Metro: a 20px rhythm, the core's space inside components, no 3xl step of its own, no press shadow, square corners", async ({ page }) => {
	await setContent(page, doc({ preset: "metro" }));
	const m = await measure(page);
	expect(m.spacing).toBe(20);
	expect(m.componentSpacing).toBe(16);
	expect(m.paragraphGap).toBeCloseTo(20, 0);
	expect(m.fontSize3xl).toBe(28);
	expect(m.headings).toEqual([26, 22, 20, 18, 16, 14]);
	for (const id of /** @type {const} */ (["field", "select", "button"])) expect(m[id], `#${id}`).toBeCloseTo(36, 0);
	expect(m.motion[0]).toBe(167);
});
