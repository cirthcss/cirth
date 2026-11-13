const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { assertDocsBuilt, createServer, docsDist, startServer } = require("../scripts/lib/docs-site");

// The demo explorer (docs/demo-explorer-design.md): every demo is a frame
// with a toolbar (Preview or Code, the example's own colour scheme, copy),
// the preview on the page canvas of its scheme, and the code on the
// recessed level. The view switch is radios and :has(), so it works without
// script; the scheme and the copy need docs/public/explorer.js. Parity of
// the copied code with the preview is tests/docs-boundary.spec.js.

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
			const node = element.querySelector(`:scope > ${selector}`);
			return node ? getComputedStyle(node).display !== "none" : null;
		};
		return { preview: visible(".docs-demo-preview"), code: visible(".docs-demo-source") };
	});

test("without script the view switch still works, and the script-only controls are not drawn", async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();
	await page.goto(`${origin}/components/notice/`);
	const figure = page.locator("figure.docs-demo").first();
	expect(await shown(figure)).toEqual({ preview: true, code: false });
	expect(await figure.locator("[data-explorer-scheme]").isVisible()).toBe(false);
	expect(await figure.locator("[data-explorer-copy]").isVisible()).toBe(false);
	await figure.getByRole("radio", { name: "Code" }).check();
	expect(await shown(figure)).toEqual({ preview: false, code: true });
	await context.close();
});

test("the toolbar is two named radio groups and a named button, reached and used with the keyboard", async ({ page, browserName }) => {
	// WebKit on macOS moves Tab to form controls only with Option held.
	const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
	await page.goto(`${origin}/components/notice/`);
	const figure = page.locator("figure.docs-demo").first();
	await expect(figure.getByRole("group", { name: "View" })).toBeVisible();
	await expect(figure.getByRole("group", { name: "Example colour scheme" })).toBeVisible();
	await expect(figure.getByRole("button", { name: "Copy code" })).toBeVisible();
	const preview = figure.getByRole("radio", { name: "Preview" });
	await preview.focus();
	await page.keyboard.press("ArrowRight");
	await expect(figure.getByRole("radio", { name: "Code" })).toBeChecked();
	expect(await shown(figure)).toEqual({ preview: false, code: true });
	// The segment reached with the arrow keys shows the ring, in WebKit too.
	const ring = await figure.locator("[data-explorer-view] label:has(> input:focus)").evaluate((label) => getComputedStyle(label).outlineStyle);
	expect(ring).toBe("solid");
	await page.keyboard.press(tab);
	await expect(figure.getByRole("radio", { name: "Auto" })).toBeFocused();
	await page.keyboard.press("ArrowRight");
	await expect(figure.getByRole("radio", { name: "Light" })).toBeChecked();
	await page.keyboard.press(tab);
	await expect(figure.getByRole("button", { name: "Copy code" })).toBeFocused();
});

test("radio names are unique on a page with many demos", async ({ page }) => {
	await page.goto(`${origin}/components/card/`);
	const names = await page.evaluate(() => [...document.querySelectorAll("[data-explorer] input[type=radio]")].map((input) => /** @type {HTMLInputElement} */ (input).name));
	const groups = new Set(names);
	const figures = await page.locator("figure.docs-demo").count();
	expect(groups.size).toBe(figures * 2);
});

for (const scheme of /** @type {const} */ (["light", "dark"])) {
	test(`the example's own scheme repaints only the preview, from the site's ${scheme} scheme, and stores nothing`, async ({ browser }) => {
		const context = await browser.newContext({ colorScheme: scheme });
		const page = await context.newPage();
		await page.goto(`${origin}/components/notice/`);
		const figure = page.locator("figure.docs-demo").first();
		const preview = figure.locator(":scope > .docs-demo-preview");
		const other = scheme === "light" ? "dark" : "light";
		const read = () =>
			page.evaluate(() => {
				const preview = /** @type {HTMLElement} */ (document.querySelector("figure.docs-demo > .docs-demo-preview"));
				const notice = /** @type {HTMLElement} */ (preview.querySelector(".notice.success"));
				return {
					root: document.documentElement.getAttribute("data-theme"),
					attribute: preview.getAttribute("data-theme"),
					canvas: getComputedStyle(preview).backgroundColor,
					ink: getComputedStyle(preview).color,
					fill: getComputedStyle(notice).backgroundColor,
					toolbar: getComputedStyle(/** @type {HTMLElement} */ (document.querySelector(".docs-explorer-toolbar"))).color,
					stored: JSON.stringify({ ...localStorage }),
				};
			});
		const before = await read();
		expect(before.root).toBe(scheme);
		expect(before.attribute).toBeNull();
		await figure.getByRole("radio", { name: other === "dark" ? "Dark" : "Light" }).check();
		const after = await read();
		expect(after.attribute).toBe(other);
		expect(after.root, "the site keeps its scheme").toBe(scheme);
		expect(after.stored, "nothing stored").toBe(before.stored);
		expect(after.canvas).not.toBe(before.canvas);
		expect(after.ink).not.toBe(before.ink);
		expect(after.fill, "the components re-derive their roles").not.toBe(before.fill);
		expect(after.toolbar, "the toolbar is the site's").toBe(before.toolbar);
		// The preview paints what a page in that scheme paints.
		const reference = await context.newPage();
		await reference.emulateMedia({ colorScheme: other });
		await reference.goto(`${origin}/components/notice/`);
		await reference.evaluate((value) => {
			localStorage.removeItem("cirth-theme");
			document.documentElement.setAttribute("data-theme", value);
		}, other);
		const expected = await reference.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
		expect(after.canvas).toBe(expected);
		// Auto follows the site again, also when the site's own toggle moves.
		await figure.getByRole("radio", { name: "Auto" }).check();
		expect((await read()).attribute).toBeNull();
		await page.locator(".docs-theme-toggle").first().click();
		const toggled = await read();
		expect(toggled.root).toBe(other);
		expect(toggled.canvas).toBe(after.canvas);
		await context.close();
	});
}

test("a field keeps what was typed when the view and the scheme change", async ({ page }) => {
	await page.goto(`${origin}/forms/text-inputs/`);
	const figure = page.locator("figure.docs-demo:has(.docs-demo-preview input:not([type=radio]):not([type=checkbox]):not([disabled]):not([readonly]))").first();
	const field = figure.locator(".docs-demo-preview input:not([type=radio]):not([type=checkbox]):not([disabled]):not([readonly])").first();
	await field.fill("Kept");
	await figure.getByRole("radio", { name: "Code" }).check();
	await figure.getByRole("radio", { name: "Dark" }).check();
	await figure.getByRole("radio", { name: "Preview" }).check();
	await expect(field).toHaveValue("Kept");
	await expect(field).toBeVisible();
});

test("a dialog in a demo opens in the top layer, in the example's scheme", async ({ page }) => {
	await page.goto(`${origin}/components/modal/`);
	const figure = page.locator("figure.docs-demo:has(.docs-demo-preview dialog)").first();
	await figure.getByRole("radio", { name: "Dark" }).check();
	await figure.locator(".docs-demo-preview button[commandfor]").first().click();
	const dialog = figure.locator(".docs-demo-preview dialog").first();
	await expect(dialog).toBeVisible();
	const state = await dialog.evaluate((element) => ({ modal: element.matches(":modal"), scheme: getComputedStyle(element).colorScheme }));
	expect(state).toEqual({ modal: true, scheme: "dark" });
	await page.keyboard.press("Escape");
	await expect(dialog).toBeHidden();
});

test("copy hands over the snippet alone and says so; a refused copy says that too", async ({ browser }) => {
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
	const snippet = fs.readFileSync(path.join(__dirname, "../docs/src/content/demos/notice.html"), "utf8").trim();
	await figure.getByRole("button", { name: "Copy code" }).click();
	const copied = await page.evaluate(() => /** @type {any} */ (window).copied.at(-1));
	expect(copied).toBe(snippet);
	expect(copied).not.toMatch(/docs-explorer|Preview|Copy/);
	await expect(page.locator("[data-copy-status]")).toHaveText("Code copied to clipboard.");
	await expect(figure.locator("[data-explorer-copy-label]")).toHaveText("Copied");
	await page.evaluate(() => {
		/** @type {any} */ (window).refuse = true;
	});
	await page.waitForTimeout(2100);
	await figure.getByRole("button", { name: "Copy code" }).click();
	await expect(page.locator("[data-copy-status]")).toHaveText("Code could not be copied.");
	await expect(figure.locator("[data-explorer-copy-label]")).toHaveText("Not copied");
	await context.close();
});

test("on paper both the preview and the code print, and the toolbar does not", async ({ page }) => {
	await page.goto(`${origin}/components/notice/`);
	await page.emulateMedia({ media: "print" });
	const figure = page.locator("figure.docs-demo").first();
	expect(await shown(figure)).toEqual({ preview: true, code: true });
	expect(await figure.locator(".docs-explorer-toolbar").evaluate((element) => getComputedStyle(element).display)).toBe("none");
});

for (const [width, spacing] of /** @type {const} */ ([[320, false], [390, false], [320, true]])) {
	test(`at ${width}px${spacing ? " with WCAG text spacing" : ""} the toolbar wraps inside its frame, with targets of 24px or more`, async ({ browser }) => {
		const context = await browser.newContext({ viewport: { width, height: 800 } });
		const page = await context.newPage();
		await page.goto(`${origin}/components/notice/`);
		// WCAG 1.4.12: line height 1.5, paragraphs 2, letters 0.12em, words 0.16em.
		if (spacing) await page.addStyleTag({ content: "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }" });
		const metrics = await page.evaluate(() => {
			const toolbar = /** @type {HTMLElement} */ (document.querySelector(".docs-explorer-toolbar"));
			const frame = toolbar.getBoundingClientRect();
			const controls = [...toolbar.querySelectorAll("label, button")].map((element) => element.getBoundingClientRect());
			return {
				inside: controls.every((box) => box.left >= frame.left - 0.5 && box.right <= frame.right + 0.5),
				smallest: Math.min(...controls.map((box) => Math.min(box.width, box.height))),
				// Controls on one line share a vertical centre within a few pixels.
				lines: new Set(controls.map((box) => Math.round((box.top + box.height / 2) / 12))).size,
				page: document.documentElement.scrollWidth,
			};
		});
		expect(metrics.inside).toBe(true);
		expect(metrics.smallest).toBeGreaterThanOrEqual(24);
		if (!spacing) expect(metrics.lines).toBeLessThanOrEqual(2);
		expect(metrics.page).toBeLessThanOrEqual(width);
		await context.close();
	});
}

test("the toolbar does not move the page when the script runs", async ({ page }) => {
	await page.goto(`${origin}/components/notice/`, { waitUntil: "commit" });
	await page.waitForSelector("figure.docs-demo .docs-explorer-toolbar");
	const early = await page.evaluate(() => {
		const toolbar = /** @type {HTMLElement} */ (document.querySelector(".docs-explorer-toolbar"));
		return [toolbar.getBoundingClientRect().height, getComputedStyle(/** @type {HTMLElement} */ (toolbar.querySelector("[data-explorer-copy]"))).display];
	});
	await page.waitForLoadState("networkidle");
	const late = await page.evaluate(() => {
		const toolbar = /** @type {HTMLElement} */ (document.querySelector(".docs-explorer-toolbar"));
		return [toolbar.getBoundingClientRect().height, getComputedStyle(/** @type {HTMLElement} */ (toolbar.querySelector("[data-explorer-copy]"))).display];
	});
	expect(early[1]).not.toBe("none");
	expect(late).toEqual(early);
});

test("a still keeps its request line and an inert preview, with the same toolbar", async ({ page }) => {
	await page.goto(`${origin}/patterns/data-table/`);
	const figure = page.locator("figure.docs-demo-still").first();
	await expect(figure.locator(":scope > figcaption")).toContainText("GET /deployments");
	expect(await figure.locator(":scope > .docs-demo-preview").getAttribute("inert")).toBe("");
	await expect(figure.getByRole("group", { name: "View" })).toBeVisible();
});

test("search indexes both the preview and the code of a demo", () => {
	const html = fs.readFileSync(path.join(docsDist, "components/notice/index.html"), "utf8");
	const body = html.slice(html.indexOf("data-pagefind-body"));
	const figure = body.slice(body.indexOf('<figure class="docs-demo'), body.indexOf("</figure>"));
	expect(figure).toContain("Scheduled maintenance.");
	expect(figure).toContain("docs-demo-source");
	expect(figure).not.toContain("data-pagefind-ignore");
});

test("in forced colours the chosen segment is the system's selection", async ({ browser }) => {
	const context = await browser.newContext({ forcedColors: "active" });
	const page = await context.newPage();
	await page.goto(`${origin}/components/notice/`);
	const chosen = await page
		.locator("figure.docs-demo [data-explorer-view] label:has(> input:checked)")
		.first()
		.evaluate((label) => {
			const probe = document.createElement("i");
			probe.style.backgroundColor = "Highlight";
			document.body.append(probe);
			return [getComputedStyle(label).backgroundColor, getComputedStyle(probe).backgroundColor];
		});
	expect(chosen[0]).toBe(chosen[1]);
	await context.close();
});
