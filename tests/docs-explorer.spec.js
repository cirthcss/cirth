const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { assertDocsBuilt, createServer, docsDist, startServer } = require("../scripts/lib/docs-site");
const { listPresetNames, presetLabel } = require("../scripts/lib/presets");

// The demo explorer (docs/demo-explorer-design.md): tools on the page in
// two groups (the view and copy; the preview's own scheme and preset), then
// a thin frame around the preview or the code. The view switch is radios and :has(), so
// it works without script; the preset, the scheme and the copy need
// docs/public/explorer.js. That the preview in a preset and a scheme is that
// preset and scheme alone, whatever the site's, is tests/docs-boundary.spec.js.

assertDocsBuilt("docs-explorer.spec");

/** @type {import("node:http").Server} */
let server;
/** @type {string} */
let origin;

test.beforeAll(async () => {
	server = createServer();
	origin = await startServer(server);
});

test.afterAll(() => {
	server.close();
});

/** @param {import("@playwright/test").Locator} figure */
const shown = (figure) =>
	figure.evaluate((element) => {
		const visible = (/** @type {string} */ selector) => {
			const node = element.querySelector(`:scope > .docs-demo-frame > ${selector}`);
			return node ? getComputedStyle(node).display !== "none" : null;
		};
		return { preview: visible(".docs-demo-preview"), code: visible(".docs-demo-source") };
	});

/** @param {import("@playwright/test").Locator} figure */
const toolsOf = (figure) => ({
	preset: figure.getByRole("combobox", { name: "Preview preset" }),
	dark: figure.getByRole("switch", { name: "Dark preview" }),
	copy: figure.getByRole("button", { name: "Copy code" }),
	preview: figure.locator(":scope > .docs-demo-frame > .docs-demo-preview"),
});

/** @param {import("@playwright/test").Locator} figure */
const ready = (figure) => expect(figure).toHaveAttribute("data-explorer-ready", "");

test("without script the view switch still works, and the preview's own controls are not drawn", async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();
	await page.goto(`${origin}/components/notice/`);
	const figure = page.locator("figure.docs-demo").first();
	expect(await shown(figure)).toEqual({ preview: true, code: false });
	for (const selector of ["[data-explorer-preset]", "[data-explorer-scheme]", "[data-explorer-copy]"]) {
		expect(await figure.locator(selector).isVisible(), selector).toBe(false);
	}
	// The preview shows the default theme, in the reader's own scheme.
	const preview = figure.locator(":scope > .docs-demo-frame > .docs-demo-preview");
	await expect(preview).toHaveAttribute("data-preview-preset", "default");
	await expect(preview).not.toHaveAttribute("data-theme", /.*/);
	await figure.getByRole("radio", { name: "Code" }).check();
	expect(await shown(figure)).toEqual({ preview: false, code: true });
	await context.close();
});

test("the tools are named, read in order and used with the keyboard", async ({ page, browserName }) => {
	// WebKit on macOS moves Tab to form controls only with Option held.
	const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
	await page.goto(`${origin}/components/notice/`);
	const figure = page.locator("figure.docs-demo").first();
	await ready(figure);
	const { preset, dark, copy, preview } = toolsOf(figure);
	await expect(figure.getByRole("group", { name: "View" })).toBeVisible();
	await expect(preset).toBeVisible();
	await expect(dark).toBeVisible();
	await expect(copy).toBeVisible();
	// Default, then every preset the source registers, in its order.
	expect(await preset.locator("option").allTextContents()).toEqual(["Default", ...listPresetNames().map(presetLabel)]);
	// Two groups, in the order they are seen: the view and copy, then the
	// preview's scheme and preset.
	const toolbar = figure.locator(".docs-explorer-toolbar");
	expect(await toolbar.evaluate((element) => [...element.children].map((child) => child.className))).toEqual(["docs-explorer-tools", "docs-explorer-appearance"]);
	expect(
		await toolbar.evaluate((element) =>
			[...element.querySelectorAll("input, select, button")].map((control) => control.getAttribute("role") ?? control.getAttribute("type") ?? control.localName),
		),
	).toEqual(["radio", "radio", "button", "switch", "select"]);
	// A sun and a moon instead of the words: decorative, outside the switch's
	// label, so its name stays the one text it holds.
	const scheme = figure.locator(".docs-explorer-scheme");
	expect(await scheme.locator(":scope > svg").evaluateAll((icons) => icons.map((icon) => [icon.getAttribute("class"), icon.getAttribute("aria-hidden")]))).toEqual([
		["docs-explorer-light", "true"],
		["docs-explorer-dark", "true"],
	]);
	// The name is one text the switch points at, not a label: a click on it
	// operates nothing.
	const labelledBy = await toolsOf(figure).dark.getAttribute("aria-labelledby");
	await expect(figure.locator(`[id="${labelledBy}"]`)).toHaveText("Dark preview");
	await expect(scheme.locator("label")).toHaveCount(0);
	await expect(scheme).not.toContainText("Light");
	await expect(figure.getByRole("button", { name: "Copy code" }).locator("svg")).toHaveAttribute("aria-hidden", "true");

	const previewRadio = figure.getByRole("radio", { name: "Preview" });
	await previewRadio.focus();
	await page.keyboard.press("ArrowRight");
	await expect(figure.getByRole("radio", { name: "Code" })).toBeChecked();
	expect(await shown(figure)).toEqual({ preview: false, code: true });
	// The segment reached with the arrow keys shows the ring, in WebKit too.
	const ring = await figure.locator("[data-explorer-view] label:has(> input:focus)").evaluate((label) => getComputedStyle(label).outlineStyle);
	expect(ring).toBe("solid");
	// The appearance acts on the preview: disabled, in place, under Code, and
	// out of the Tab order while it is.
	await expect(preset).toBeDisabled();
	await expect(dark).toBeDisabled();
	await page.keyboard.press(tab);
	await expect(copy).toBeFocused();
	await page.keyboard.press(`Shift+${tab}`);
	await page.keyboard.press("ArrowLeft");
	await expect(previewRadio).toBeChecked();
	await expect(preset).toBeEnabled();

	await page.keyboard.press(tab);
	await expect(copy).toBeFocused();
	await page.keyboard.press(tab);
	await expect(dark).toBeFocused();
	expect(await dark.evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe("none");
	const before = await preview.getAttribute("data-theme");
	await page.keyboard.press("Space");
	await expect(preview).not.toHaveAttribute("data-theme", /** @type {string} */ (before));
	await page.keyboard.press(tab);
	await expect(preset).toBeFocused();
	expect(await preset.evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe("none");
});

test("the scheme switch keeps its name, shows it on hover and focus, and Escape hides it", async ({ page, browserName }) => {
	const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto(`${origin}/components/notice/`);
	const figure = page.locator("figure.docs-demo").first();
	await ready(figure);
	const { dark, copy } = toolsOf(figure);
	const scheme = figure.locator(".docs-explorer-scheme");
	const hint = figure.locator(".docs-explorer-hint");
	// Clipped at rest, never removed: the name holds in every state.
	const read = () =>
		hint.evaluate((element) => {
			const style = getComputedStyle(element);
			return { width: element.getBoundingClientRect().width, display: style.display, visibility: style.visibility };
		});
	const named = async () => {
		await expect(dark).toHaveAccessibleName("Dark preview");
		const state = await read();
		expect(state.display).not.toBe("none");
		expect(state.visibility).toBe("visible");
		return state.width > 2;
	};
	expect(await named(), "at rest").toBe(false);
	await scheme.hover();
	expect(await named(), "on hover").toBe(true);
	expect(await hintFits(page)).toEqual({ shown: true, inColumn: true, covers: [] });
	// A click where the name shows changes nothing.
	const state = await dark.isChecked();
	await hint.click();
	await expect(dark).toBeChecked({ checked: state });
	// Shown above the switch, on the page, inside the column.
	const [hintBox, switchBox, column] = await Promise.all([hint.boundingBox(), dark.boundingBox(), page.locator(".docs-content").boundingBox()]);
	expect(hintBox && switchBox && hintBox.y + hintBox.height <= switchBox.y + 1).toBe(true);
	expect(hintBox && column && hintBox.x >= column.x && hintBox.x + hintBox.width <= column.x + column.width).toBe(true);
	await page.keyboard.press("Escape");
	expect(await named(), "dismissed").toBe(false);
	await page.mouse.move(0, 0);
	await copy.focus();
	await page.keyboard.press(tab);
	await expect(dark).toBeFocused();
	expect(await named(), "on keyboard focus").toBe(true);
	expect(await hintFits(page), "on keyboard focus").toEqual({ shown: true, inColumn: true, covers: [] });
	await page.keyboard.press("Escape");
	expect(await named(), "dismissed while focused").toBe(false);
	await page.keyboard.press(tab);
	await page.keyboard.press(`Shift+${tab}`);
	expect(await named(), "back after the focus left").toBe(true);
	// The icon of the side shown is drawn filled: a cue of shape, not only
	// of tone, that forced colours keep. Both drawings stay in place and
	// the shown one is opaque, so the change can fade without moving.
	const filled = () =>
		scheme.evaluate((element) =>
			[...element.querySelectorAll(":scope > svg")].map((icon) => Number(getComputedStyle(/** @type {Element} */ (icon.querySelector(".docs-icon-filled"))).opacity) > 0.5),
		);
	const checked = await dark.isChecked();
	expect(await filled()).toEqual([!checked, checked]);
	await page.keyboard.press("Space");
	expect(await filled()).toEqual([checked, !checked]);
	// The icons mark the ends; a click on one is not a click on the switch,
	// so it never turns the scheme away from the one it shows.
	for (const icon of [".docs-explorer-light", ".docs-explorer-dark"]) {
		const state = await dark.isChecked();
		await scheme.locator(icon).click();
		await expect(dark).toBeChecked({ checked: state });
	}
});

test("names and ids stay unique on a page of many demos", async ({ page }) => {
	await page.goto(`${origin}/components/card/`);
	const { names, duplicates } = await page.evaluate(() => {
		const ids = [...document.querySelectorAll("[id]")].map((element) => element.id);
		return {
			names: [...document.querySelectorAll("[data-explorer] input[type=radio]")].map((input) => /** @type {HTMLInputElement} */ (input).name),
			duplicates: ids.filter((id, index) => ids.indexOf(id) !== index),
		};
	});
	expect(new Set(names).size).toBe(await page.locator("figure.docs-demo").count());
	expect(duplicates).toEqual([]);
});

for (const scheme of /** @type {const} */ (["light", "dark"])) {
	test(`a preview starts in the site's ${scheme} scheme and Default, then keeps its own`, async ({ browser }) => {
		const context = await browser.newContext({ colorScheme: scheme });
		const page = await context.newPage();
		await page.goto(`${origin}/components/notice/`);
		const figures = page.locator("figure.docs-demo");
		const figure = figures.first();
		await ready(figure);
		const { preset, dark, preview } = toolsOf(figure);
		const read = () =>
			page.evaluate(() => {
				const [first, second] = [...document.querySelectorAll("figure.docs-demo > .docs-demo-frame > .docs-demo-preview")];
				const notice = /** @type {HTMLElement} */ (first.querySelector(".notice.success"));
				return {
					root: document.documentElement.getAttribute("data-theme"),
					first: first.getAttribute("data-theme"),
					second: second.getAttribute("data-theme"),
					canvas: getComputedStyle(first).backgroundColor,
					ink: getComputedStyle(first).color,
					fill: getComputedStyle(notice).backgroundColor,
					tools: getComputedStyle(/** @type {HTMLElement} */ (document.querySelector(".docs-explorer-toolbar"))).color,
					pressed: document.querySelector(".docs-theme-toggle")?.getAttribute("aria-pressed"),
					stored: JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }),
				};
			});
		const before = await read();
		expect(before.root).toBe(scheme);
		expect([before.first, before.second]).toEqual([scheme, scheme]);
		await expect(dark).toBeChecked({ checked: scheme === "dark" });
		await expect(preset).toHaveValue("default");
		await expect(preview).toHaveAttribute("data-preview-preset", "default");

		const otherScheme = scheme === "light" ? "dark" : "light";
		if (otherScheme === "dark") await dark.check();
		else await dark.uncheck();
		const after = await read();
		expect(after.first).toBe(otherScheme);
		expect(after.second, "another example keeps its own").toBe(scheme);
		expect(after.root, "the site keeps its scheme").toBe(scheme);
		expect(after.pressed, "the site's toggle is untouched").toBe(before.pressed);
		expect(after.stored, "nothing stored").toBe(before.stored);
		expect(after.canvas).not.toBe(before.canvas);
		expect(after.ink).not.toBe(before.ink);
		expect(after.fill, "the components re-derive their roles").not.toBe(before.fill);
		expect(after.tools, "the tools are the site's").toBe(before.tools);
		// The preview paints what a page in that scheme paints.
		const reference = await context.newPage();
		await reference.goto(`${origin}/components/notice/`);
		await reference.evaluate((value) => document.documentElement.setAttribute("data-theme", value), otherScheme);
		expect(after.canvas).toBe(await reference.evaluate(() => getComputedStyle(document.documentElement).backgroundColor));

		// Changing the site afterwards reaches neither example.
		await page.locator(".docs-theme-toggle").first().click();
		const toggled = await read();
		expect(toggled.root).toBe(otherScheme);
		expect([toggled.first, toggled.second]).toEqual([otherScheme, scheme]);
		expect(toggled.canvas).toBe(after.canvas);
		await context.close();
	});
}

test("a preset chosen for one example changes that example only, and adds nothing beside it", async ({ page }) => {
	await page.goto(`${origin}/components/card/`);
	const figure = page.locator("figure.docs-demo").first();
	await ready(figure);
	const { preset, dark, preview } = toolsOf(figure);
	/** The figure's own children, read before and after a choice. */
	const parts = () => figure.evaluate((element) => [...element.children].map((child) => child.className));
	const before = await parts();
	const siteBefore = await page.evaluate(() => ({
		select: /** @type {HTMLSelectElement} */ (document.querySelector("[data-cirth-preset-select]")).value,
		link: document.getElementById("cirth-preset-stylesheet") !== null,
		stored: JSON.stringify({ ...sessionStorage }),
	}));
	await preset.selectOption("material");
	await expect(preview).toHaveAttribute("data-preview-preset", "material");
	await expect(page.locator("figure.docs-demo").nth(1).locator(":scope > .docs-demo-frame > .docs-demo-preview")).toHaveAttribute("data-preview-preset", "default");
	expect(
		await page.evaluate(() => ({
			select: /** @type {HTMLSelectElement} */ (document.querySelector("[data-cirth-preset-select]")).value,
			link: document.getElementById("cirth-preset-stylesheet") !== null,
			stored: JSON.stringify({ ...sessionStorage }),
		})),
		"the site's preset is untouched",
	).toEqual(siteBefore);
	// What a page needs to look like the preview is said once, on the
	// Overview page, not beside every example.
	await (await dark.isChecked() ? dark.uncheck() : dark.check());
	expect(await parts()).toEqual(before);
	await (await dark.isChecked() ? dark.uncheck() : dark.check());
	await preset.selectOption("default");
	await expect(preview).toHaveAttribute("data-preview-preset", "default");
});

test("the code view keeps the appearance in place, and the preview as it was", async ({ page }) => {
	await page.goto(`${origin}/forms/text-inputs/`);
	const figure = page.locator("figure.docs-demo:has(.docs-demo-preview input:not([type=radio]):not([type=checkbox]):not([disabled]):not([readonly]))").first();
	await ready(figure);
	const { preset, dark, preview } = toolsOf(figure);
	const field = figure.locator(".docs-demo-preview input:not([type=radio]):not([type=checkbox]):not([disabled]):not([readonly])").first();
	await field.fill("Kept");
	// The same nodes before and after: nothing is rebuilt or re-run.
	await field.evaluate((element) => {
		/** @type {any} */ (element).kept = true;
	});
	await preset.selectOption("metro");
	await expect(preview).toHaveAttribute("data-preview-preset", "metro");
	await dark.check();
	const places = () => Promise.all([preset, dark].map((control) => control.boundingBox()));
	const before = await places();
	await figure.getByRole("radio", { name: "Code" }).check();
	await expect(preset).toBeDisabled();
	await expect(dark).toBeDisabled();
	expect(await places(), "the controls stay where they were").toEqual(before);
	await figure.getByRole("radio", { name: "Preview" }).check();
	await expect(preset).toHaveValue("metro");
	await expect(dark).toBeChecked();
	await expect(preview).toHaveAttribute("data-preview-preset", "metro");
	await expect(preview).toHaveAttribute("data-theme", "dark");
	await expect(field).toHaveValue("Kept");
	expect(await field.evaluate((element) => /** @type {any} */ (element).kept)).toBe(true);
});

test("an example's own script runs once, whatever its preset and scheme", async ({ page }) => {
	await page.goto(`${origin}/patterns/data-table/`);
	const figure = page.locator("figure.docs-demo:has(.docs-demo-preview script)").first();
	await ready(figure);
	const { preset, dark, preview } = toolsOf(figure);
	await preview.locator("script").first().evaluate((element) => {
		/** @type {any} */ (element).marked = true;
	});
	await preset.selectOption("metro");
	await expect(preview).toHaveAttribute("data-preview-preset", "metro");
	await dark.click();
	expect(await preview.locator("script").first().evaluate((element) => /** @type {any} */ (element).marked)).toBe(true);
});

test("copy hands over the snippet alone in any preset and scheme; a refused copy says so", async ({ browser }) => {
	const context = await browser.newContext();
	await context.addInitScript(() => {
		/** @type {string[]} */
		const copied = [];
		Object.defineProperty(window, "copied", { value: copied });
		Object.defineProperty(navigator, "clipboard", {
			value: {
				writeText: async (/** @type {string} */ text) => {
					if (/** @type {any} */ (window).refuse) throw new Error("denied");
					copied.push(text);
				},
			},
		});
	});
	const page = await context.newPage();
	await page.goto(`${origin}/components/notice/`);
	const figure = page.locator("figure.docs-demo").first();
	await ready(figure);
	const { preset, dark, copy, preview } = toolsOf(figure);
	await preset.selectOption("material");
	await expect(preview).toHaveAttribute("data-preview-preset", "material");
	await dark.click();
	const snippet = fs.readFileSync(path.join(__dirname, "../docs/src/content/demos/notice.html"), "utf8").trim();
	await copy.click();
	const copied = await page.evaluate(() => /** @type {any} */ (window).copied.at(-1));
	expect(copied).toBe(snippet);
	expect(copied).not.toMatch(/docs-explorer|data-preview-preset|data-theme|presets\/|Preview|Copy/);
	await expect(page.locator("[data-copy-status]")).toHaveText("Code copied to clipboard.");
	// The word says it; the name stays, and the status region announces it.
	await expect(figure.locator("[data-explorer-copy-label]")).toHaveText("Copied");
	await expect(copy).toHaveAccessibleName("Copy code");
	await page.evaluate(() => {
		/** @type {any} */ (window).refuse = true;
	});
	// A second click within the two seconds keeps its own word for two
	// seconds of its own.
	await page.waitForTimeout(1500);
	await copy.click();
	await expect(page.locator("[data-copy-status]")).toHaveText("Code could not be copied.");
	await expect(figure.locator("[data-explorer-copy-label]")).toHaveText("Not copied");
	await expect(copy).toHaveAccessibleName("Copy code");
	await page.waitForTimeout(1000);
	await expect(figure.locator("[data-explorer-copy-label]")).toHaveText("Not copied");
	await expect(figure.locator("[data-explorer-copy-label]")).toHaveText("Copy", { timeout: 3000 });
	await context.close();
});

test("a preset that cannot be loaded leaves the example as it was, says so, and can be tried again", async ({ page }) => {
	await page.route("**/styles/generated/preview/metro.css", (route) => route.abort());
	await page.goto(`${origin}/components/card/`);
	const figure = page.locator("figure.docs-demo").first();
	await ready(figure);
	const { preset, preview } = toolsOf(figure);
	await preset.selectOption("material");
	await expect(preview).toHaveAttribute("data-preview-preset", "material");
	await preset.selectOption("metro");
	await expect(page.locator("[data-copy-status]")).toHaveText("The Metro preset could not be loaded. The example still shows Material.");
	await expect(preset).toHaveValue("material");
	await expect(preview).toHaveAttribute("data-preview-preset", "material");
	await page.unroute("**/styles/generated/preview/metro.css");
	await preset.selectOption("metro");
	await expect(preview).toHaveAttribute("data-preview-preset", "metro");
});

test("the last choice wins when the answers arrive out of order", async ({ page }) => {
	// Material answers late; Metro, chosen after it, answers at once.
	await page.route("**/styles/generated/preview/material.css", async (route) => {
		const response = await route.fetch();
		await new Promise((resolve) => setTimeout(resolve, 1500));
		await route.fulfill({ response });
	});
	await page.goto(`${origin}/components/card/`);
	const figure = page.locator("figure.docs-demo").first();
	await ready(figure);
	const { preset, preview } = toolsOf(figure);
	await preset.selectOption("material");
	await preset.selectOption("metro");
	await expect(preview).toHaveAttribute("data-preview-preset", "metro");
	await page.waitForTimeout(2000);
	await expect(preview).toHaveAttribute("data-preview-preset", "metro");
	await expect(preset).toHaveValue("metro");
});

test("a page taken back from the history shows its controls and its previews in agreement", async ({ page }) => {
	await page.goto(`${origin}/components/card/`);
	const figure = page.locator("figure.docs-demo").first();
	await ready(figure);
	const { preset, dark, preview } = toolsOf(figure);
	await preset.selectOption("metro");
	await expect(preview).toHaveAttribute("data-preview-preset", "metro");
	await dark.click();
	await page.goto(`${origin}/components/badge/`);
	await page.goBack();
	await ready(page.locator("figure.docs-demo").first());
	const states = await page.evaluate(() =>
		[...document.querySelectorAll("figure.docs-demo")].map((element) => {
			const select = /** @type {HTMLSelectElement} */ (element.querySelector("[data-explorer-preset]"));
			const scheme = /** @type {HTMLInputElement} */ (element.querySelector("[data-explorer-scheme]"));
			const box = /** @type {HTMLElement} */ (element.querySelector(":scope > .docs-demo-frame > .docs-demo-preview"));
			return [select.value === box.getAttribute("data-preview-preset"), scheme.checked === (box.getAttribute("data-theme") === "dark")];
		}),
	);
	expect(states.flat().every(Boolean), JSON.stringify(states)).toBe(true);
});

test("on paper both the preview and the code print, and the tools do not", async ({ page }) => {
	await page.goto(`${origin}/components/notice/`);
	const figure = page.locator("figure.docs-demo").first();
	await ready(figure);
	await toolsOf(figure).preset.selectOption("metro");
	await page.emulateMedia({ media: "print" });
	expect(await shown(figure)).toEqual({ preview: true, code: true });
	for (const selector of [".docs-explorer-toolbar"]) {
		expect(await figure.locator(selector).evaluate((element) => getComputedStyle(element).display), selector).toBe("none");
	}
});

for (const [width, spacing] of /** @type {const} */ ([[320, false], [390, false], [320, true]])) {
	test(`at ${width}px${spacing ? " with WCAG text spacing" : ""} the tools wrap in their own order, with targets of 24px or more`, async ({ browser }) => {
		const context = await browser.newContext({ viewport: { width, height: 800 } });
		const page = await context.newPage();
		await page.goto(`${origin}/components/notice/`);
		await ready(page.locator("figure.docs-demo").first());
		// WCAG 1.4.12: line height 1.5, paragraphs 2, letters 0.12em, words 0.16em.
		if (spacing) await page.addStyleTag({ content: "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }" });
		const metrics = await page.evaluate(() => {
			const toolbar = /** @type {HTMLElement} */ (document.querySelector(".docs-explorer-toolbar"));
			const column = /** @type {HTMLElement} */ (document.querySelector(".docs-content")).getBoundingClientRect();
			/** @param {Element[]} elements */
			const boxes = (elements) => elements.map((element) => element.getBoundingClientRect());
			/** @param {DOMRect[]} list */
			const ordered = (list) => list.every((box, index) => index === 0 || box.top >= list[index - 1].bottom - 1 || box.left >= list[index - 1].right - 1);
			const groups = boxes([...toolbar.children]);
			// Each control within its group, in the order the DOM reads.
			const parts = [...toolbar.children].map((group) => boxes([...group.children]));
			const all = parts.flat();
			const targets = boxes([...toolbar.querySelectorAll("label, select, input[role=switch], button")]);
			return {
				inside: all.every((box) => box.left >= column.left - 0.5 && box.right <= column.right + 0.5),
				smallest: Math.min(...targets.map((box) => Math.min(box.width, box.height))),
				// Each group starts below the previous one or after it on its line,
				// and so does each control within a group.
				ordered: ordered(groups) && parts.every(ordered),
				page: document.documentElement.scrollWidth,
			};
		});
		expect(metrics.inside).toBe(true);
		expect(metrics.smallest).toBeGreaterThanOrEqual(16);
		expect(metrics.ordered).toBe(true);
		expect(metrics.page).toBeLessThanOrEqual(width);
		// The controls a reader operates meet WCAG 2.5.8: 24px or more, or,
		// for a smaller one (the 18px switch at application density), a
		// 24px circle on its centre that meets no other control and no
		// other such circle.
		const undersized = await page.evaluate(() => {
			const boxes = [...document.querySelectorAll(".docs-explorer-toolbar :is(.docs-explorer-view > label, select, input[role=switch], button)")].map((element) => element.getBoundingClientRect());
			const small = boxes.filter((box) => Math.min(box.width, box.height) < 24);
			return small.filter((box) => {
				const cx = box.left + box.width / 2, cy = box.top + box.height / 2;
				return boxes.some((other) => {
					if (other === box) return false;
					const dx = Math.max(other.left - cx, 0, cx - other.right);
					const dy = Math.max(other.top - cy, 0, cy - other.bottom);
					const touchesBox = Math.hypot(dx, dy) < 12;
					const otherSmall = small.includes(other);
					const touchesCircle = otherSmall && Math.hypot(cx - (other.left + other.width / 2), cy - (other.top + other.height / 2)) < 24;
					return touchesBox || touchesCircle;
				});
			}).length;
		});
		expect(undersized, "undersized controls without their 24px spacing").toBe(0);
		// The scheme's name, shown on hover, stays in the column.
		await page.locator("figure.docs-demo").first().locator(".docs-explorer-scheme").hover();
		expect(await hintFits(page)).toEqual({ shown: true, inColumn: true, covers: [] });
		await context.close();
	});
}

// The scheme's name, shown, stays in the column and covers no control of
// the tools, no part of the preview and nothing interactive above them.
test("a tool brought into view by the keyboard leaves room for the switch's name under the header", async ({ page, browserName }) => {
	const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
	await page.setViewportSize({ width: 1280, height: 720 });
	await page.goto(`${origin}/components/notice/`);
	const figure = page.locator("figure.docs-demo").first();
	await ready(figure);
	const { copy, dark } = toolsOf(figure);
	// From the end of the page, the tools are above the view: focus brings
	// them back to its top edge.
	await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
	await copy.focus();
	await page.keyboard.press(tab);
	await expect(dark).toBeFocused();
	const [hint, header] = await Promise.all([
		figure.locator(".docs-explorer-hint").boundingBox(),
		page.locator(".docs-header").boundingBox(),
	]);
	expect(hint && hint.height > 2).toBe(true);
	expect(hint && header && hint.y >= header.y + header.height - 0.5).toBe(true);
});

test("without a hovering pointer the lines of tools keep their ordinary gap, and the name shows on keyboard focus only", async ({ browser, browserName }) => {
	test.skip(browserName === "firefox", "Firefox has no touch emulation in Playwright");
	const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
	const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
	const page = await context.newPage();
	await page.goto(`${origin}/components/notice/`);
	const figure = page.locator("figure.docs-demo").first();
	await ready(figure);
	test.skip(!(await page.evaluate(() => matchMedia("(hover: none)").matches)), "this engine does not report hover: none for touch");
	const gap = await figure.locator(".docs-explorer-toolbar").evaluate((toolbar) => {
		const [first, second] = [...toolbar.children].map((group) => group.getBoundingClientRect());
		return Math.round(second.top - first.bottom);
	});
	expect(gap).toBe(8);
	const hint = figure.locator(".docs-explorer-hint");
	expect((await hint.boundingBox())?.width).toBeLessThanOrEqual(2);
	await toolsOf(figure).copy.focus();
	await page.keyboard.press(tab);
	await expect(toolsOf(figure).dark).toBeFocused();
	expect((await hint.boundingBox())?.width).toBeGreaterThan(2);
	// It may cover the line of tools above, never the preview.
	const covers = await figure.evaluate((element) => {
		const box = /** @type {HTMLElement} */ (element.querySelector(".docs-explorer-hint")).getBoundingClientRect();
		const preview = /** @type {HTMLElement} */ (element.querySelector(":scope > .docs-demo-frame > .docs-demo-preview")).getBoundingClientRect();
		return box.bottom > preview.top + 0.5;
	});
	expect(covers).toBe(false);
	await page.keyboard.press("Escape");
	expect((await hint.boundingBox())?.width).toBeLessThanOrEqual(2);
	await context.close();
});

/** @param {import("@playwright/test").Page} page */
const hintFits = (page) =>
	page.evaluate(() => {
		const figure = /** @type {HTMLElement} */ (document.querySelector("figure.docs-demo"));
		const hint = /** @type {HTMLElement} */ (figure.querySelector(".docs-explorer-hint")).getBoundingClientRect();
		const column = /** @type {HTMLElement} */ (document.querySelector(".docs-content")).getBoundingClientRect();
		const meets = (/** @type {DOMRect} */ box) => hint.left < box.right - 0.5 && box.left < hint.right - 0.5 && hint.top < box.bottom - 0.5 && box.top < hint.bottom - 0.5;
		const controls = [...figure.querySelectorAll(".docs-explorer-toolbar :is(label, select, input, button), :scope > .docs-demo-frame > .docs-demo-preview")].filter(
			(element) => !element.closest(".docs-explorer-scheme"),
		);
		const above = [...document.querySelectorAll(".docs-content :is(a, button, input, select, textarea, summary)")].filter((element) => !figure.contains(element));
		return {
			shown: hint.width > 2,
			inColumn: hint.left >= column.left - 0.5 && hint.right <= column.right + 0.5,
			covers: [...controls, ...above].filter((element) => meets(element.getBoundingClientRect())).map((element) => element.outerHTML.slice(0, 60)),
		};
	});

// The root's font size doubled by CSS: a stress test, not the browser's zoom
// or its text-size setting, which also move the rem breakpoints.
for (const width of [1280, 320]) test(`at ${width}px with the root text at 200% the tools wrap and do not overlap`, async ({ page }) => {
	await page.setViewportSize({ width, height: 900 });
	await page.goto(`${origin}/components/notice/`);
	await ready(page.locator("figure.docs-demo").first());
	await page.addStyleTag({ content: ":root { font-size: 200% !important; }" });
	const result = await page.evaluate(() => {
		const toolbar = /** @type {HTMLElement} */ (document.querySelector(".docs-explorer-toolbar"));
		// Every control of both groups, not only the groups.
		const boxes = [...toolbar.querySelectorAll(":scope > * > *")].map((element) => element.getBoundingClientRect());
		const overlap = boxes.some((a, i) => boxes.some((b, j) => i < j && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
		return { overlap, page: document.documentElement.scrollWidth - document.documentElement.clientWidth };
	});
	expect(result.overlap).toBe(false);
	expect(result.page).toBeLessThanOrEqual(0);
	// At 1280px the rails, sized in rem, leave the column under 200px with
	// text at 200%; the name is measured where the column is a phone's.
	if (width > 320) return;
	await page.locator("figure.docs-demo").first().locator(".docs-explorer-scheme").hover();
	expect(await hintFits(page)).toEqual({ shown: true, inColumn: true, covers: [] });
});

test("the tools do not move the page when the script runs, and show no state they do not hold", async ({ page }) => {
	await page.goto(`${origin}/components/notice/`, { waitUntil: "commit" });
	await page.waitForSelector("figure.docs-demo .docs-explorer-toolbar");
	const read = () =>
		page.evaluate(() => {
			const figure = /** @type {HTMLElement} */ (document.querySelector("figure.docs-demo"));
			const toolbar = /** @type {HTMLElement} */ (figure.querySelector(".docs-explorer-toolbar"));
			const local = /** @type {HTMLElement} */ (figure.querySelector("[data-explorer-local]"));
			return {
				height: toolbar.getBoundingClientRect().height,
				copy: getComputedStyle(/** @type {HTMLElement} */ (toolbar.querySelector("[data-explorer-copy]"))).display,
				ready: figure.hasAttribute("data-explorer-ready"),
				visibility: getComputedStyle(local).visibility,
			};
		});
	const early = await read();
	expect(early.copy).not.toBe("none");
	// Before the script has set them, the preview's controls are unseen.
	if (!early.ready) expect(early.visibility).toBe("hidden");
	await page.waitForLoadState("networkidle");
	const late = await read();
	expect(late.ready).toBe(true);
	expect(late.visibility).toBe("visible");
	expect(late.height).toBe(early.height);
});

test("a still keeps its request line and an inert preview, with the same tools", async ({ page }) => {
	await page.goto(`${origin}/patterns/data-table/`);
	const figure = page.locator("figure.docs-demo-still").first();
	await expect(figure.locator(":scope > figcaption")).toContainText("GET /deployments");
	expect(await figure.locator(":scope > .docs-demo-frame > .docs-demo-preview").getAttribute("inert")).toBe("");
	await expect(figure.getByRole("group", { name: "View" })).toBeVisible();
	await expect(toolsOf(figure).preset).toBeVisible();
});

test("the site's appearance and a preview's are named apart", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${origin}/components/card/`);
	const site = page.getByRole("list", { name: "Site appearance" });
	await expect(site.getByRole("combobox", { name: "Site preset" })).toBeVisible();
	await expect(site.getByRole("button", { name: "Dark site" })).toHaveAttribute("aria-pressed", /true|false/);
	await expect(page.getByRole("combobox", { name: "Color preset" })).toHaveCount(0);
	await expect(page.locator("figure.docs-demo").first().getByRole("combobox", { name: "Preview preset" })).toBeVisible();
});

test("search indexes both the preview and the code of a demo, not its tools", () => {
	const html = fs.readFileSync(path.join(docsDist, "components/notice/index.html"), "utf8");
	const body = html.slice(html.indexOf("data-pagefind-body"));
	const figure = body.slice(body.indexOf('<figure class="docs-demo'), body.indexOf("</figure>"));
	expect(figure).toContain("Scheduled maintenance.");
	expect(figure).toContain("docs-demo-source");
	// The one part left out is the tools, the same words on every example.
	expect(figure.match(/<[^>]*data-pagefind-ignore[^>]*>/g)).toEqual(['<div class="docs-explorer-toolbar" data-pagefind-ignore>']);
});

test("in forced colours the scheme shown keeps its filled icon", async ({ browser }) => {
	const context = await browser.newContext({ forcedColors: "active" });
	const page = await context.newPage();
	await page.goto(`${origin}/components/notice/`);
	const figure = page.locator("figure.docs-demo").first();
	await ready(figure);
	const filled = () =>
		figure.locator(".docs-explorer-scheme").evaluate((element) =>
			[...element.querySelectorAll(":scope > svg")].map((icon) => Number(getComputedStyle(/** @type {Element} */ (icon.querySelector(".docs-icon-filled"))).opacity) > 0.5),
		);
	const { dark } = toolsOf(figure);
	await dark.uncheck();
	expect(await filled()).toEqual([true, false]);
	await dark.check();
	expect(await filled()).toEqual([false, true]);
	await context.close();
});

// The view switch is Cirth's segmented choice (fieldset.segmented): in
// forced colours its chosen surface keeps an edge in the system's
// selection colour, and no other option has one.
test("in forced colours the chosen segment keeps the system's selection edge", async ({ browser, browserName }) => {
	test.skip(browserName === "webkit", "WebKit's emulation keeps author colours");
	const context = await browser.newContext({ forcedColors: "active" });
	const page = await context.newPage();
	await page.goto(`${origin}/components/notice/`);
	const view = page.locator("figure.docs-demo [data-explorer-view]").first();
	await expect(view).toHaveClass(/\bsegmented\b/);
	const [chosen, other, highlight] = await view.evaluate((fieldset) => {
		const probe = document.createElement("i");
		probe.style.color = "Highlight";
		document.body.append(probe);
		const edge = (/** @type {Element} */ label) => {
			const before = getComputedStyle(label, "::before");
			return { color: before.borderTopColor, opacity: before.opacity };
		};
		return [edge(/** @type {Element} */ (fieldset.querySelector("label:has(> input:checked)"))), edge(/** @type {Element} */ (fieldset.querySelector("label:has(> input:not(:checked))"))), getComputedStyle(probe).color];
	});
	expect(chosen.color).toBe(highlight);
	expect(chosen.opacity).toBe("1");
	expect(other.opacity).toBe("0");
	await context.close();
});
