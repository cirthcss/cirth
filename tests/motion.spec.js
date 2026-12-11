const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// The motion system of specs/motion-system.md, read from the animations
// the engine runs: each pattern's properties, durations and curves, the
// menu on every opening (D4), the dialog's own backdrop (D5), the glider,
// and what reduced motion stops and keeps.

const read = (/** @type {string} */ file) => fs.readFileSync(path.join(__dirname, "..", "dist", file), "utf8");
const css = read("cirth.css");

const enter = "cubic-bezier(0.16, 1, 0.3, 1)";
const exit = "cubic-bezier(0.5, 0, 0.75, 0)";

const markup = `<main class="container">
	<details class="dropdown" id="menu"><summary>Actions</summary><ul><li><a href="#">Retry</a></li><li><a href="#">Archive</a></li></ul></details>
	<p><button id="raised" type="button">Save</button></p>
	<dialog id="dialog"><article><header><h2>Roll back?</h2></header><p>Nothing is deleted.</p></article></dialog>
	<div popover id="pop">Concurrency is how many instances are replaced at once.</div>
	<fieldset class="segmented" id="one"><legend>View</legend><label><input type="radio" name="v" checked> List</label><label id="one-grid"><input type="radio" name="v"> Grid</label><label><input type="radio" name="v"> Map</label></fieldset>
	<progress id="loop" aria-label="Loading"></progress>
	<fieldset class="segmented" id="two"><legend>Period</legend><label><input type="radio" name="p"> Month</label><label><input type="radio" name="p" checked> Year</label></fieldset>
</main>`;

/**
 * The running transitions of the elements a selector matches and of their
 * descendants, pseudo-elements included: the element (id or tag), the
 * property, the duration and the curve, a spring by name. With a trigger,
 * which runs in the page and may use nothing from the test, they are read
 * in the same task: reading the animations updates the style, which starts
 * them, before any frame of a loaded machine can end them.
 *
 * @param {import("@playwright/test").Page} page
 * @param {string} selector
 * @param {() => void} [trigger]
 */
const running = (page, selector, trigger) =>
	page.evaluate(([sel, source]) => {
		if (source) (0, eval)(`(${source})`)();
		return [...document.querySelectorAll(sel)].flatMap((element) => element.getAnimations({ subtree: true })).map((animation) => {
			const timing = animation.effect?.getTiming();
			const target = /** @type {KeyframeEffect | null} */ (animation.effect)?.target;
			return {
				target: target ? target.id || target.tagName.toLowerCase() : "",
				property: /** @type {CSSTransition} */ (animation).transitionProperty,
				duration: Number(timing?.duration),
				easing: String(timing?.easing).startsWith("linear(") ? "spring" : String(timing?.easing),
			};
		});
	}, [selector, trigger ? String(trigger) : ""]);

/** @param {import("@playwright/test").Page} page */
const twoFrames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

/**
 * The first transition of a property, on one element if named, without
 * the element.
 *
 * @param {{ target: string, property: string, duration: number, easing: string }[]} list
 * @param {string} property
 * @param {string} [target]
 */
const find = (list, property, target) => {
	const entry = list.find((item) => item.property === property && (!target || item.target === target));
	return entry && { property: entry.property, duration: entry.duration, easing: entry.easing };
};

test.describe("motion allowed", () => {
	test.use({ contextOptions: { reducedMotion: "no-preference" } });

	test("a menu enters on every opening: opacity on the entrance curve, travel on the spring (D4)", async ({ page }) => {
		await setContent(page, `<style>${css}</style>${markup}`);
		for (let opening = 1; opening <= 3; opening++) {
			const list = await running(page, "#menu > ul", () => { /** @type {HTMLDetailsElement} */ (document.getElementById("menu")).open = true; });
			expect(find(list, "opacity"), `opening ${opening}`).toEqual({ property: "opacity", duration: 220, easing: enter });
			for (const property of ["translate", "scale"]) expect(find(list, property), `opening ${opening}`).toEqual({ property, duration: 420, easing: "spring" });
			await page.waitForTimeout(450);
			await page.evaluate(() => { /** @type {HTMLDetailsElement} */ (document.getElementById("menu")).open = false; });
			await twoFrames(page);
		}
	});

	test("a dialog dims in, its panel rises on the spring, and its own backdrop is transparent (D5)", async ({ page }) => {
		await setContent(page, `<style>${css}</style>${markup}`);
		expect(await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.getElementById("dialog")), "::backdrop").backgroundColor)).toBe("rgba(0, 0, 0, 0)");
		const opened = await running(page, "#dialog", () => { /** @type {HTMLDialogElement} */ (document.getElementById("dialog")).showModal(); });
		expect(find(opened, "opacity", "dialog")).toEqual({ property: "opacity", duration: 320, easing: enter });
		expect(find(opened, "opacity", "article")).toEqual({ property: "opacity", duration: 220, easing: enter });
		for (const property of ["translate", "scale"]) expect(find(opened, property, "article")).toEqual({ property, duration: 420, easing: "spring" });
	});

	test("a dialog and a popover leave on the exit curve where the engine keeps them in the top layer", async ({ page, browserName }) => {
		test.skip(browserName !== "chromium", "only Chromium transitions overlay, which keeps a closing element in the top layer");
		await setContent(page, `<style>${css}</style>${markup}`);
		await page.evaluate(() => { /** @type {HTMLDialogElement} */ (document.getElementById("dialog")).showModal(); });
		await page.waitForTimeout(500);
		expect(find(await running(page, "#dialog", () => { /** @type {HTMLDialogElement} */ (document.getElementById("dialog")).close(); }), "opacity", "dialog")).toEqual({ property: "opacity", duration: 200, easing: exit });
		// While it leaves, the page beneath takes the click.
		const target = /** @type {{ x: number, y: number, width: number, height: number }} */ (await page.locator("#raised").boundingBox());
		expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.id, [target.x + target.width / 2, target.y + target.height / 2]), "a click during the exit reaches the page").toBe("raised");
		await page.evaluate(() => { /** @type {HTMLElement} */ (document.getElementById("pop")).showPopover(); });
		await page.waitForTimeout(500);
		const pop = await running(page, "#pop", () => { /** @type {HTMLElement} */ (document.getElementById("pop")).hidePopover(); });
		expect(find(pop, "opacity")).toEqual({ property: "opacity", duration: 140, easing: exit });
		for (const property of ["translate", "scale"]) expect(find(pop, property)).toEqual({ property, duration: 140, easing: exit });
	});

	test("a raised button stays still under the pointer and lands below its rest when pressed", async ({ page }) => {
		await setContent(page, `<style>${css}</style>${markup}`);
		const button = page.locator("#raised");
		// Read once each movement has settled: the state duration, then the
		// press duration.
		await button.hover();
		await page.waitForTimeout(250);
		// No lift (maintainer, 2026-12-10): the target never moves under a
		// resting pointer.
		expect(await button.evaluate((element) => getComputedStyle(element).translate)).toBe("none");
		await page.mouse.down();
		// The shadow settles with the press, not after it.
		expect(await button.evaluate((element) => {
			const style = getComputedStyle(element);
			const durations = style.transitionDuration.split(", ");
			return Object.fromEntries(style.transitionProperty.split(", ").map((property, i) => [property, durations[i]]).filter(([property]) => property === "box-shadow" || property === "translate"));
		})).toEqual({ "box-shadow": "0.09s", translate: "0.09s" });
		await page.waitForTimeout(200);
		expect(await button.evaluate((element) => getComputedStyle(element).translate)).toBe("0px 0.5px");
		await page.mouse.up();
	});

	test("a menu grows from the corner at its trigger's start edge, in either direction", async ({ page }) => {
		await setContent(page, `<style>${css}</style>${markup}<div dir="rtl"><details class="dropdown" id="rtl-menu" open><summary>إجراءات</summary><ul><li><a href="#">أرشفة</a></li></ul></details></div>`);
		const origins = await page.evaluate(() => {
			/** @type {HTMLDetailsElement} */ (document.getElementById("menu")).open = true;
			return ["#menu > ul", "#rtl-menu > ul"];
		}).then((selectors) => page.evaluate((list) => list.map((selector) => {
			const list = /** @type {Element} */ (document.querySelector(selector));
			return [getComputedStyle(list).transformOrigin, `${getComputedStyle(list).width} 0px`];
		}), selectors));
		expect(origins[0][0], "left to right: the top left corner").toBe("0px 0px");
		expect(origins[1][0], "right to left: the top right corner").toBe(origins[1][1]);
	});

	test("an author's transform on an open menu, popover or dialog panel holds: the travel is on translate and scale", async ({ page }) => {
		await setContent(page, `<style>@layer before { #menu > ul, #pop, #dialog > article { transform: translateX(10px); } } ${css}</style>${markup}`);
		const transform = (/** @type {string} */ selector) => page.evaluate((target) => getComputedStyle(/** @type {Element} */ (document.querySelector(target))).transform, selector);
		// One at a time: a modal dialog dismisses an open popover.
		await page.evaluate(() => {
			/** @type {HTMLDetailsElement} */ (document.getElementById("menu")).open = true;
			/** @type {HTMLElement} */ (document.getElementById("pop")).showPopover();
		});
		await page.waitForTimeout(600);
		expect(await transform("#menu > ul"), "the menu").toBe("matrix(1, 0, 0, 1, 10, 0)");
		expect(await transform("#pop"), "the popover").toBe("matrix(1, 0, 0, 1, 10, 0)");
		await page.evaluate(() => {
			/** @type {HTMLElement} */ (document.getElementById("pop")).hidePopover();
			/** @type {HTMLDialogElement} */ (document.getElementById("dialog")).showModal();
		});
		await page.waitForTimeout(600);
		expect(await transform("#dialog > article"), "the dialog panel").toBe("matrix(1, 0, 0, 1, 10, 0)");
	});

	test("an indeterminate progress bar loops", async ({ page }) => {
		await setContent(page, `<style>${css}</style>${markup}`);
		expect(await page.locator("#loop").evaluate((element) => element.getAnimations().map((animation) => /** @type {CSSAnimation} */ (animation).animationName))).toEqual(["progress-indeterminate"]);
	});

	test("the focus ring is there at once: no transition names the outline", async ({ page, browserName }) => {
		await setContent(page, `<style>${css}</style>${markup}`);
		// WebKit reaches a button with Option-Tab, as Safari does by default.
		const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
		await page.keyboard.press(tab);
		await page.keyboard.press(tab);
		expect(await page.evaluate(() => document.activeElement?.id)).toBe("raised");
		const ring = await page.locator("#raised").evaluate((element) => {
			const style = getComputedStyle(element);
			return { style: style.outlineStyle, property: style.transitionProperty, animations: element.getAnimations().map((animation) => /** @type {CSSTransition} */ (animation).transitionProperty) };
		});
		expect(ring.style).not.toBe("none");
		expect(ring.property).not.toMatch(/\b(all|outline)/);
		expect(ring.animations.filter((property) => property.startsWith("outline"))).toEqual([]);
	});

	test("the segmented glider: one surface per group, on the checked option, gliding where the engine animates anchors", async ({ page, browserName }) => {
		await setContent(page, `<style>${css}</style>${markup}`);
		const supported = await page.evaluate(() => CSS.supports("anchor-scope", "all"));
		test.skip(!supported, "this engine has no anchor-scope; each option keeps its own surface");
		/** @param {string} id */
		const glider = (id) => page.evaluate((group) => {
			const fieldset = /** @type {Element} */ (document.getElementById(group));
			const style = getComputedStyle(fieldset, "::before");
			const box = fieldset.getBoundingClientRect();
			const checked = /** @type {Element} */ (fieldset.querySelector(":checked")?.closest("label")).getBoundingClientRect();
			return { display: style.display, left: box.left + Number.parseFloat(style.left), width: Number.parseFloat(style.width), checkedLeft: checked.left, checkedWidth: checked.width };
		}, id);
		for (const id of ["one", "two"]) {
			const g = await glider(id);
			expect(g.display, `#${id} draws its glider`).not.toBe("none");
			expect(g.left, `#${id}'s glider sits on its own checked option`).toBeGreaterThanOrEqual(g.checkedLeft);
			expect(g.left + g.width, `#${id}'s glider ends inside its checked option`).toBeLessThanOrEqual(g.checkedLeft + g.checkedWidth + 0.5);
		}
		// Painted, not only placed: a pixel of the glider, beside an option's
		// text, against the same pixel of an unchosen option on the track.
		const shot = await page.locator("#one").screenshot();
		const painted = await page.evaluate(async ({ png }) => {
			const image = new Image();
			image.src = `data:image/png;base64,${png}`;
			await image.decode();
			const canvas = document.createElement("canvas");
			canvas.width = image.width;
			canvas.height = image.height;
			const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
			g.drawImage(image, 0, 0);
			const fieldset = /** @type {Element} */ (document.getElementById("one")).getBoundingClientRect();
			const scale = image.width / fieldset.width;
			const at = (/** @type {Element} */ label) => {
				const box = label.getBoundingClientRect();
				return [...g.getImageData(Math.round((box.left - fieldset.left + 6) * scale), Math.round((box.top - fieldset.top + box.height / 2) * scale), 1, 1).data].slice(0, 3);
			};
			const labels = [.../** @type {Element} */ (document.getElementById("one")).querySelectorAll("label")];
			const chosen = /** @type {Element} */ (labels.find((label) => label.querySelector(":checked")));
			const other = /** @type {Element} */ (labels.find((label) => !label.querySelector(":checked")));
			const a = at(chosen), b = at(other);
			return Math.max(...a.map((channel, i) => Math.abs(channel - b[i])));
		}, { png: shot.toString("base64") });
		expect(painted, "the glider is painted over the track").toBeGreaterThan(8);
		const list = await running(page, "#one", () => { /** @type {HTMLElement} */ (document.getElementById("one-grid")).click(); });
		if (browserName !== "firefox") {
			expect(list.some((entry) => /^(left|right|top|bottom)$/.test(entry.property) && entry.duration === 280 && entry.easing === enter), "the glider glides").toBe(true);
		}
		await page.waitForTimeout(350);
		const after = await glider("one");
		expect(after.left).toBeGreaterThanOrEqual(after.checkedLeft);
		expect(after.left + after.width).toBeLessThanOrEqual(after.checkedLeft + after.checkedWidth + 0.5);
	});

	// Metro: every entrance in its 167ms on its one curve, no spring.
	test("metro enters a menu and a dialog in its state length, on its curve", async ({ page }) => {
		await setContent(page, `<style>${css}${read("presets/metro.css")}</style>${markup}`);
		const metro = "cubic-bezier(0.1, 0.9, 0.2, 1)";
		const menu = await running(page, "#menu > ul", () => { /** @type {HTMLDetailsElement} */ (document.getElementById("menu")).open = true; });
		expect(find(menu, "opacity")).toEqual({ property: "opacity", duration: 167, easing: metro });
		expect(find(menu, "translate")).toEqual({ property: "translate", duration: 167, easing: metro });
		const opened = await running(page, "#dialog", () => { /** @type {HTMLDialogElement} */ (document.getElementById("dialog")).showModal(); });
		expect(find(opened, "opacity", "dialog")?.duration, "the dim").toBe(167);
		expect(find(opened, "translate", "article"), "the panel").toEqual({ property: "translate", duration: 167, easing: metro });
	});
});

test.describe("motion reduced", () => {
	test.use({ contextOptions: { reducedMotion: "reduce" } });

	// Chromium alone keeps a closing dialog in the top layer for its exit.
	test("a closing dialog's panel stays while its dim fades", async ({ page, browserName }) => {
		test.skip(browserName !== "chromium", "the exit is seen in Chromium only");
		await setContent(page, `<style>${css}</style>${markup}`);
		await page.evaluate(() => { /** @type {HTMLDialogElement} */ (document.getElementById("dialog")).showModal(); });
		await page.waitForTimeout(250);
		const leaving = await page.evaluate(async () => {
			const dialog = /** @type {HTMLDialogElement} */ (document.getElementById("dialog"));
			dialog.close();
			// The first frame where the dim has started to fade.
			for (let frame = 0; frame < 30; frame++) {
				await new Promise((resolve) => requestAnimationFrame(resolve));
				if (Number(getComputedStyle(dialog).opacity) < 1) break;
			}
			return { dim: Number(getComputedStyle(dialog).opacity), panel: getComputedStyle(/** @type {Element} */ (dialog.querySelector("article"))).opacity, shown: getComputedStyle(dialog).display };
		});
		expect(leaving.shown, "still leaving").not.toBe("none");
		expect(leaving.dim, "the dim is fading").toBeLessThan(1);
		expect(leaving.panel, "the panel leaves with it, not before").toBe("1");
	});

	test("overlays fade in a state length without moving; buttons do not move; a consumer's layered or token transition stops and an unlayered one runs", async ({ page }) => {
		await setContent(page, `<style>@layer before { #early { transition: opacity 400ms; } } ${css} #late { transition: opacity 400ms; } #token { transition: opacity var(--cirth-transition); }</style>${markup}
			<p id="early">Early</p><p id="late">Late</p><p id="token">Token</p>`);
		const opened = await running(page, "#dialog", () => { /** @type {HTMLDialogElement} */ (document.getElementById("dialog")).showModal(); });
		expect(find(opened, "opacity", "dialog")?.duration, "the dialog fades").toBe(150);
		expect(opened.filter((entry) => /^(transform|translate|scale)$/.test(entry.property)), "the panel does not move").toEqual([]);
		await page.evaluate(() => { /** @type {HTMLDialogElement} */ (document.getElementById("dialog")).close(); });

		const menu = await running(page, "#menu > ul", () => { /** @type {HTMLDetailsElement} */ (document.getElementById("menu")).open = true; });
		expect(find(menu, "opacity")?.duration, "the menu fades").toBe(150);
		for (const property of ["transform", "translate", "scale"]) expect(find(menu, property), "the menu does not move").toBeUndefined();
		await page.evaluate(() => { /** @type {HTMLDetailsElement} */ (document.getElementById("menu")).open = false; });

		const pop = await running(page, "#pop", () => { /** @type {HTMLElement} */ (document.getElementById("pop")).showPopover(); });
		expect(find(pop, "opacity")?.duration, "the popover fades").toBe(150);
		for (const property of ["transform", "translate", "scale"]) expect(find(pop, property), "the popover does not move").toBeUndefined();
		await page.evaluate(() => { /** @type {HTMLElement} */ (document.getElementById("pop")).hidePopover(); });

		await page.locator("#raised").hover();
		expect(await page.locator("#raised").evaluate((element) => getComputedStyle(element).translate)).toBe("none");
		expect(await page.locator("#loop").evaluate((element) => element.getAnimations().length), "the progress loop is static").toBe(0);

		const durations = await page.evaluate(() => Object.fromEntries(["early", "late", "token"].map((id) => [id, getComputedStyle(/** @type {Element} */ (document.getElementById(id))).transitionDuration])));
		expect(durations.early, "a layer before Cirth's stops").toBe("0s");
		expect(durations.token, "a transition on --cirth-transition stops").toBe("0s");
		expect(durations.late, "an unlayered consumer rule keeps running").toBe("0.4s");
	});
});
