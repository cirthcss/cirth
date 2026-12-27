const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// The switch's thumb (specs/choice-presentation-and-motion.md): its place is
// the state, so it is there at once under reduced motion, pseudo-element
// included; it moves by a translation, never a margin, with the theme's
// transition only when motion is allowed; and forced colours keep the
// thumb, the track and the disabled states apart in system colours.

const css = fs.readFileSync(path.join(__dirname, "..", "dist", "cirth.css"), "utf8");

const markup = `
	<p><label><input type="checkbox" role="switch" id="off"> Off</label></p>
	<p><label><input type="checkbox" role="switch" id="on" checked> On</label></p>
	<p><label><input type="checkbox" role="switch" id="disabled-off" disabled> Disabled off</label></p>
	<p><label><input type="checkbox" role="switch" id="disabled-on" checked disabled> Disabled on</label></p>
	<p><label><input type="checkbox" role="switch" id="invalid-on" checked aria-invalid="true"> Invalid on</label></p>`;

/** @param {import("@playwright/test").Page} page @param {string} [dir] @param {string} [body] */
const render = (page, dir = "ltr", body = markup) =>
	setContent(page, `<html lang="en" dir="${dir}"><head><title>Switch</title><style>${css}</style></head><body><main class="container">${body}</main></body></html>`);

/** @param {string} id */
const thumb = (id) => {
	const input = /** @type {HTMLInputElement} */ (document.getElementById(id));
	const before = getComputedStyle(input, "::before");
	const box = input.getBoundingClientRect();
	return {
		translate: before.translate,
		margin: before.marginInlineStart,
		thumb: before.backgroundColor,
		track: getComputedStyle(input).backgroundColor,
		edge: getComputedStyle(input).borderTopColor,
		width: box.width,
		animations: input.getAnimations({ subtree: true }).map((animation) => /** @type {CSSTransition} */ (animation).transitionProperty),
	};
};

test("reduced motion: the thumb is at its end at once, with no animation on it or its track", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await render(page);
	await page.locator("#off").check();
	const state = await page.evaluate(thumb, "off");
	expect(state.animations).toEqual([]);
	expect(state.translate).not.toBe("none");
	expect(state.margin).toBe("0px");
});

test("with motion allowed the thumb translates, never a margin, and a reversal ends where it started", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await render(page);
	await page.locator("#off").check();
	const moving = await page.evaluate(thumb, "off");
	expect(moving.animations).toContain("translate");
	expect(moving.animations).not.toContain("margin-left");
	expect(moving.animations).not.toContain("margin-inline-start");
	await page.locator("#off").uncheck();
	await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
	const back = await page.evaluate(thumb, "off");
	expect(["none", "0px"]).toContain(back.translate);
});

test("the thumb ends at the inline end in both directions; dir sets the side", async ({ page }) => {
	for (const dir of ["ltr", "rtl"]) {
		await render(page, dir);
		const sides = await page.evaluate(() => {
			const input = /** @type {HTMLElement} */ (document.getElementById("on"));
			const box = input.getBoundingClientRect();
			// The thumb is the ::before: measure where its translation puts it.
			const shift = new DOMMatrix(`translate(${getComputedStyle(input, "::before").translate.split(" ")[0]})`).m41;
			return { shift, width: box.width };
		});
		if (dir === "ltr") expect(sides.shift, dir).toBeGreaterThan(0);
		else expect(sides.shift, dir).toBeLessThan(0);
	}
});

// Painted, not computed: Chromium applied the mark's place-items to the
// thumb and centred it at rest, a fault no computed translate shows.
test("the thumb is painted inside the track: at the start when off, at the end when on, in both directions", async ({ page }) => {
	for (const dir of ["ltr", "rtl"]) {
		await render(
			page,
			dir,
			'<style>input { --cirth-switch-color: rgb(255 0 0); --cirth-switch-unchecked-color: rgb(255 0 0); }</style><p><input type="checkbox" role="switch" id="a" aria-label="Off"> <input type="checkbox" role="switch" id="b" aria-label="On" checked></p>',
		);
		for (const [id, on] of [["a", false], ["b", true]]) {
			const box = /** @type {{ x: number, y: number, width: number, height: number }} */ (await page.locator(`#${id}`).boundingBox());
			const png = await page.screenshot({ clip: box });
			const [start, end] = await page.evaluate(async (data) => {
				const image = new Image();
				image.src = `data:image/png;base64,${data}`;
				await image.decode();
				const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
				const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));
				context.drawImage(image, 0, 0);
				const row = context.getImageData(0, Math.floor(image.height / 2), image.width, 1).data;
				const red = [];
				for (let x = 0; x < image.width; x++) if (row[x * 4] > 200 && row[x * 4 + 1] < 90 && row[x * 4 + 2] < 90) red.push(x);
				return [red[0] / image.width, (red.at(-1) ?? 0) / image.width];
			}, png.toString("base64"));
			const atStart = dir === "ltr" ? !on : on;
			if (atStart) expect(start, `${dir} ${id}`).toBeLessThan(0.15);
			else expect(end, `${dir} ${id}`).toBeGreaterThan(0.85);
			expect(start, `${dir} ${id}`).toBeGreaterThan(0);
			expect(end, `${dir} ${id}`).toBeLessThan(1);
		}
	}
});

test("a direction set by CSS alone, with no dir attribute, is not followed (recorded limit)", async ({ page }) => {
	await render(page, "ltr", '<p style="direction: rtl"><label><input type="checkbox" role="switch" id="css-rtl" checked> CSS only</label></p>');
	const shift = await page.locator("#css-rtl").evaluate((input) => new DOMMatrix(`translate(${getComputedStyle(input, "::before").translate.split(" ")[0]})`).m41);
	// :dir() reads the dir attribute, not the direction property: the thumb
	// goes to the physical right. specs/choice-presentation-and-motion.md.
	expect(shift).toBeGreaterThan(0);
});

test.describe("forced colours", () => {
	test.use({ contextOptions: { forcedColors: "active" } });

	test("thumb, track and disabled states stay apart in system colours", async ({ page, browserName }) => {
		test.skip(browserName === "webkit", "WebKit's emulation keeps author colours (audit evidence: Invalid as proof of system repaint)");
		await render(page);
		const states = Object.fromEntries(
			await Promise.all(["off", "on", "disabled-off", "disabled-on", "invalid-on"].map(async (id) => [id, await page.evaluate(thumb, id)])),
		);
		for (const [id, state] of Object.entries(states)) {
			expect(state.thumb, `${id}: thumb against track`).not.toBe(state.track);
		}
		expect(states.on.track).not.toBe(states.off.track);
		expect(states["disabled-on"].track).not.toBe(states["disabled-off"].track);
		expect(states["disabled-off"].edge).not.toBe(states.off.edge);
		expect(states["invalid-on"].track).toBe(states.on.track);
	});

	test("keyboard focus keeps a ring", async ({ page, browserName }) => {
		test.skip(browserName === "webkit", "WebKit's emulation keeps author colours");
		await render(page);
		await page.keyboard.press("Tab");
		const ring = await page.locator("#off").evaluate((input) => ({ style: getComputedStyle(input).outlineStyle, width: Number.parseFloat(getComputedStyle(input).outlineWidth) }));
		expect(ring.style).toBe("solid");
		expect(ring.width).toBeGreaterThan(0);
	});
});
