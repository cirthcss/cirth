const { expect, test } = require("@playwright/test");
const {
	assertDocsBuilt,
	createServer,
	startServer,
} = require("../scripts/lib/docs-site");
const {
	layoutViewport,
	withAndWithoutScrollbar,
} = require("./helpers/viewport");

assertDocsBuilt("shell-overlays.spec");

// Keyboard behaviour that a screenshot cannot see: what Tab actually
// reaches on the home page, and what the two modal surfaces in this shell
// (search and the navigation drawer) do to the document behind them.
//
// These press keys rather than asserting attributes. An element can carry
// a correct href, a correct aria-expanded and a correct role and still be
// unreachable, or reachable and invisible; the only way to tell is to
// walk the focus and look at where it landed.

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

/**
 * Press the search shortcut the trigger declares for this platform:
 * Command+K on Apple platforms, Ctrl+K elsewhere. Read from the page rather than
 * written here, so the suite runs the same on macOS and on Linux.
 *
 * search.js sets the attribute when it runs, so it is waited for, not read
 * once: a one-off read on a page whose script had not run yet returned
 * null, and pressed "null", in WebKit on Linux. A script that never runs
 * now fails here, by name.
 * @param {import("@playwright/test").Page} page
 */
const pressSearchShortcut = async (page) => {
	const trigger = page.locator("[data-docs-search-trigger]");
	await expect(trigger, "search.js declared no shortcut").toHaveAttribute("aria-keyshortcuts", /\S/);
	const declared = await trigger.getAttribute("aria-keyshortcuts");
	const [shortcut] = String(declared).split(" ");
	await page.keyboard.press(shortcut.replace(/K$/, "k"));
};

/**
 * Tab `steps` times, returning a description of the active element after
 * each press.
 * @param {import("@playwright/test").Page} page
 * @param {number} steps
 * @param {"Tab" | "Shift+Tab"} key
 */
const walk = async (page, steps, key = "Tab") => {
	/** @type {{ tag: string, text: string, href: string | null }[]} */
	const seen = [];
	for (let index = 0; index < steps; index += 1) {
		await page.keyboard.press(key);
		seen.push(
			await page.evaluate(() => {
				const element = document.activeElement;
				if (!element || element === document.body) {
					return { tag: "body", text: "", href: null };
				}
				return {
					tag: element.tagName.toLowerCase(),
					text: (element.textContent || "").trim().replace(/\s+/g, " "),
					href: element.getAttribute("href"),
				};
			}),
		);
	}
	return seen;
};

test("Tab reaches every landmark control on the home page", async ({
	page,
	browserName,
}) => {
	// WebKit's sequential focus navigation visits form controls only:
	// links and buttons are skipped until the reader turns on macOS Full
	// Keyboard Access (Safari's "Press Tab to highlight each item on a
	// webpage"). A page containing nothing but a link, a button and a
	// summary behaves identically, so running this here would assert that
	// preference rather than anything about this shell.
	test.skip(
		browserName === "webkit",
		"WebKit excludes links and buttons from Tab by default",
	);
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${origin}/`, { waitUntil: "networkidle" });

	// Landmarks and the controls a reader has to be able to get to, not a
	// transcript of the page: pinning the full sequence would fail on any
	// edit to the home page rather than on a keyboard regression.
	const reached = await walk(page, 120);
	/** @param {RegExp} pattern */
	const found = (pattern) =>
		reached.some((entry) => pattern.test(entry.text) || pattern.test(entry.href || ""));

	expect(found(/^Skip to main content$/), "skip link").toBe(true);
	expect(found(/^Docs$/), "navbar: Docs").toBe(true);
	expect(found(/^Search documentation/), "navbar: search trigger").toBe(true);
	expect(found(/^Get started$/), "hero: Get started").toBe(true);
	expect(found(/^Examples$/), "hero: Examples").toBe(true);
	expect(found(/discussions$/), "footer: Discussions").toBe(true);
	expect(found(/^\/customization$/), "footer: Customization").toBe(true);
	expect(found(/^\/about$/), "footer: About").toBe(true);
});

test("the hero preview is a picture, not four tab stops", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${origin}/`, { waitUntil: "networkidle" });

	// The result renders a real sign-in form with the page's own Cirth. It
	// is a demonstration of what the library paints, so nothing in it is
	// operable: without `inert`, Tab would walk the reader through an email
	// field, a password field, a checkbox and a Sign in button that belong
	// to a picture, and a screen reader would announce a working sign-in
	// form on the Cirth home page. The same holds for the browser's own
	// rendering in the story and both copies in the presets comparator:
	// interfaces shown, not offered. The theme's card is the one exception,
	// and on purpose: its controls are there to be used, so the states they
	// draw can be seen to follow the theme.
	for (const selector of [
		".docs-hero-render",
		".docs-story-ua",
		".docs-compare-light",
		".docs-compare-dark",
	]) {
		await expect(page.locator(selector)).toHaveAttribute("inert", "");
	}
	await expect(page.locator(".docs-theme-copy")).not.toHaveAttribute("inert", /.*/);
	const fields = await page.locator(".docs-hero-render").evaluate(
		(element) => element.querySelectorAll("input, button").length,
	);
	expect(fields, "the preview renders a real form").toBeGreaterThan(0);

	/** @type {boolean[]} */
	const insidePictures = [];
	for (let index = 0; index < 40; index += 1) {
		await page.keyboard.press("Tab");
		insidePictures.push(
			await page.evaluate(() =>
				Boolean(document.activeElement?.closest("[inert]")),
			),
		);
	}
	expect(insidePictures.filter(Boolean).length, "focus entered a picture").toBe(0);
});

test("Shift+Tab walks the home page back out the way it came", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${origin}/`, { waitUntil: "networkidle" });

	const forward = await walk(page, 8);
	const backward = await walk(page, 7, "Shift+Tab");

	// Reversing from the eighth stop should retrace stops seven to one.
	expect(backward.map((entry) => entry.text)).toEqual(
		forward.slice(0, 7).map((entry) => entry.text).reverse(),
	);
});

test("search opens to the field, returns results, and gives focus back", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${origin}/`, { waitUntil: "networkidle" });

	const trigger = page.locator("[data-docs-search-trigger]");
	const dialog = page.locator("[data-docs-search-dialog]");
	const input = page.locator("[data-docs-search-input]");

	await trigger.click();
	await expect(dialog).toHaveAttribute("open", "");
	expect(await dialog.evaluate((element) => element.matches(":modal"))).toBe(
		true,
	);
	await expect(input).toBeFocused();
	await expect(trigger).toHaveAttribute("aria-expanded", "true");

	await input.fill("button");
	await expect(
		page.locator(".docs-search-results [data-docs-search-result]").first(),
	).toBeVisible();

	await page.keyboard.press("Escape");
	await expect(dialog).not.toHaveAttribute("open", "");
	await expect(trigger).toHaveAttribute("aria-expanded", "false");
	await expect(trigger).toBeFocused();
});

test("search accepts HTML tags with their angle brackets", async ({ page }) => {
	await page.goto(`${origin}/`, { waitUntil: "networkidle" });

	const dialog = page.locator("[data-docs-search-dialog]");
	const input = dialog.locator("[data-docs-search-input]");
	const status = dialog.locator("[data-docs-search-status]");
	/** @param {string} path */
	const result = (path) =>
		dialog.locator(`[data-docs-search-result][href$="${path}"]`);
	const expectSearchComplete = () =>
		expect(status).toHaveText(/^\d+ results?\./);

	await page.locator("[data-docs-search-trigger]").click();
	await input.fill("<dialog>");
	await expectSearchComplete();
	await expect(result("/components/modal/")).toBeVisible();
	await expect(input).toHaveValue("<dialog>");

	await input.fill("</dialog>");
	await expectSearchComplete();
	await expect(result("/components/modal/")).toBeVisible();

	await input.fill("<dialog></dialog>");
	await expectSearchComplete();
	await expect(result("/components/modal/")).toBeVisible();

	await input.fill("</i");
	await expect(dialog.locator("[data-docs-search-result]")).toHaveCount(0);
	await expect(status).toHaveText(
		"Type at least two characters to search.",
	);

	// Quoting a complete tag keeps one-letter element names exact instead of
	// treating the letter as a match on almost every page.
	await input.fill("<i>");
	await expectSearchComplete();
	await expect(result("/content/typography/")).toBeVisible();
});

// The shortcut is the one the trigger shows and announces, and only that
// one: each platform's other modifier keeps its own meaning (Ctrl+K in a
// Mac text field deletes to the end of the line).
test("search opens on the shortcut its trigger declares, and on no other", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${origin}/installation/`, { waitUntil: "networkidle" });

	const trigger = page.locator("[data-docs-search-trigger]");
	const dialog = page.locator("[data-docs-search-dialog]");
	const input = page.locator("[data-docs-search-input]");
	const apple = await page.evaluate(() =>
		/mac|iphone|ipad/i.test(navigator.platform),
	);

	await expect(trigger).toHaveAttribute(
		"aria-keyshortcuts",
		apple ? "Meta+K /" : "Control+K /",
	);
	await expect(trigger.locator("[data-docs-search-modifier]")).toHaveText(
		apple ? "⌘" : "Ctrl",
	);

	await page.keyboard.press(apple ? "Control+k" : "Meta+k");
	await page.keyboard.press("Alt+k");
	await expect(dialog).not.toHaveAttribute("open", "");

	await pressSearchShortcut(page);
	await expect(dialog).toHaveAttribute("open", "");
	await expect(input).toBeFocused();

	// Focus goes back to the trigger in the dialog's close event, a moment
	// after it closes; "/" typed while the field still has focus is text.
	await page.keyboard.press("Escape");
	await expect(dialog).not.toHaveAttribute("open", "");
	await expect(trigger).toBeFocused();
	await page.keyboard.press("/");
	await expect(dialog).toHaveAttribute("open", "");
	await expect(input).toBeFocused();
});

test("search is a full surface on a phone, not a shrunken panel", async ({
	page,
}) => {
	// Both widths are the same phone. The second is what the first *is* on a
	// platform that draws a classic scrollbar: the window keeps its 390, the
	// layout viewport loses 15 to the scrollbar, and everything below
	// (layout and media queries alike) sees only the layout viewport. See
	// helpers/viewport.js.
	/** @param {number} width */
	const openSearchAt = async (width) => {
		await page.setViewportSize({ width, height: 844 });
		await page.goto(`${origin}/`, { waitUntil: "networkidle" });
		await page.locator("[data-docs-search-trigger]").click();
		await page.locator("[data-docs-search-input]").fill("button");
		await expect(
			page.locator(".docs-search-results [data-docs-search-result]").first(),
		).toBeVisible();
	};

	for (const width of withAndWithoutScrollbar(390)) {
		await openSearchAt(width);

		const viewport = await layoutViewport(page);
		const panel = page.locator(".docs-search-dialog > section");
		const geometry = await panel.evaluate((element) => {
			const box = element.getBoundingClientRect();
			const style = getComputedStyle(element);
			return {
				width: box.width,
				height: box.height,
				left: box.left,
				top: box.top,
				radius: Number.parseFloat(style.borderTopLeftRadius),
				margin: Number.parseFloat(style.marginTop),
			};
		});

		// The whole screen, with nothing of the page showing around it: the
		// difference between a search mode and a dialog that happens to be
		// narrow.
		expect(geometry.width, `panel width at ${width}px`).toBeCloseTo(
			viewport.width,
			0,
		);
		expect(geometry.height, `panel height at ${width}px`).toBeCloseTo(
			viewport.height,
			0,
		);
		expect(geometry.left).toBe(0);
		expect(geometry.top).toBe(0);
		expect(geometry.radius).toBe(0);
		expect(geometry.margin).toBe(0);
		await page.keyboard.press("Escape");
	}

	// The rest of this test is about what the surface holds, not how big it
	// is, so it runs once at the nominal phone width.
	await openSearchAt(390);

	// The keyboard-shortcut hints are advice about hardware this reader
	// does not have, and they were sitting where results go. Gone, not
	// shrunk. The attribution beside them is still true on a phone, so it
	// stays: the band is not removed wholesale.
	const help = page.locator(".docs-search-help");
	await expect(help.locator("span").first()).toBeHidden();
	await expect(help.locator("small")).toBeVisible();
	expect(
		await help.evaluate(
			(element) =>
				element.querySelectorAll(
					'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
				).length,
		),
		"the band must not hold anything focusable",
	).toBe(0);

	// The field survives scrolling the results: it is a grid row, so there
	// is no scroll position at which the reader cannot retype or leave.
	const fieldTop = () =>
		page
			.locator(".docs-search-dialog > section > header")
			.evaluate((element) => element.getBoundingClientRect().top);
	const before = await fieldTop();
	await page
		.locator(".docs-search-results")
		.evaluate((element) => {
			element.scrollTop = element.scrollHeight;
		});
	expect(await fieldTop()).toBe(before);
	expect(
		await page
			.locator(".docs-search-results")
			.evaluate((element) => element.scrollTop),
		"the results scrolled inside their own box",
	).toBeGreaterThan(0);

	expect(
		await page.evaluate(
			() =>
				document.documentElement.scrollWidth -
				document.documentElement.clientWidth,
		),
	).toBeLessThanOrEqual(0);
});

test("an open overlay takes the page behind it out of the tab order", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${origin}/`, { waitUntil: "networkidle" });

	/**
	 * @param {string} triggerSelector
	 * @param {string} dialogSelector
	 */
	const assertContained = async (triggerSelector, dialogSelector) => {
		await page.locator(triggerSelector).click();
		await expect(page.locator(dialogSelector)).toHaveAttribute("open", "");

		const outside = [];
		for (let index = 0; index < 14; index += 1) {
			await page.keyboard.press("Tab");
			const escaped = await page.evaluate((selector) => {
				const element = document.activeElement;
				const dialog = document.querySelector(selector);
				if (!element || element === document.body) return null;
				return dialog && dialog.contains(element)
					? null
					: element.tagName.toLowerCase();
			}, dialogSelector);
			if (escaped) outside.push(escaped);
		}
		expect(outside, `${dialogSelector} leaked focus to the page`).toEqual([]);

		// Locking the document is what stops the article behind the drawer
		// sliding around under it on a phone.
		expect(
			await page.evaluate(
				() => getComputedStyle(document.documentElement).overflow,
			),
		).toBe("hidden");

		await page.keyboard.press("Escape");
		await expect(page.locator(dialogSelector)).not.toHaveAttribute("open", "");
	};

	await assertContained(
		"[data-docs-menu-trigger]",
		"[data-docs-menu-drawer]",
	);
	await assertContained(
		"[data-docs-search-trigger]",
		"[data-docs-search-dialog]",
	);
});

test("the drawer is a modal surface with a way out of it", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${origin}/`, { waitUntil: "networkidle" });

	const trigger = page.locator("[data-docs-menu-trigger]");
	const drawer = page.locator("[data-docs-menu-drawer]");

	// Closing by the close button, and closing by the backdrop, both land
	// the reader back on the control they opened it with.
	await trigger.click();
	await expect(drawer).toHaveAttribute("open", "");
	await drawer.locator("[data-docs-menu-close]").click();
	await expect(drawer).not.toHaveAttribute("open", "");
	await expect(trigger).toBeFocused();

	await trigger.click();
	await expect(drawer).toHaveAttribute("open", "");
	// The backdrop is the dialog's own box outside the panel: the panel is
	// pinned to the inline end, so the inline start of the viewport is it.
	await page.mouse.click(8, 400);
	await expect(drawer).not.toHaveAttribute("open", "");
	await expect(trigger).toBeFocused();

	// A drawer with room in it: the full height of the screen, and wide
	// enough to label its controls rather than squeeze them. Measured
	// against the layout viewport, which is the box the panel is pinned to
	//, and checked again 15px narrower, which is that same phone on a
	// platform with classic scrollbars (helpers/viewport.js).
	for (const width of withAndWithoutScrollbar(390)) {
		await page.setViewportSize({ width, height: 844 });
		await page.goto(`${origin}/`, { waitUntil: "networkidle" });
		await trigger.click();
		await expect(drawer).toHaveAttribute("open", "");

		const viewport = await layoutViewport(page);
		const panel = await drawer.locator(":scope > section").evaluate((element) => {
			const box = element.getBoundingClientRect();
			return { height: box.height, right: box.right, width: box.width };
		});
		expect(panel.height, `drawer height at ${width}px`).toBeCloseTo(
			viewport.height,
			0,
		);
		expect(panel.right, `drawer inline end at ${width}px`).toBeCloseTo(
			viewport.width,
			0,
		);
		expect(panel.width, `drawer width at ${width}px`).toBeGreaterThan(240);
		await page.keyboard.press("Escape");
	}
});

test("the home page never scrolls sideways", async ({ page }) => {
	// Each nominal width and the same width with a classic scrollbar taken
	// out of it. The second is not padding: comparing scrollWidth against
	// window.innerWidth used to *hide* up to 15px of real overflow on a
	// platform with classic scrollbars, because innerWidth is the wider of
	// the two numbers. Against the layout viewport there is nowhere to hide.
	const widths = [1440, 1280, 1024, 900, 768, 390, 320].flatMap(
		withAndWithoutScrollbar,
	);
	for (const width of widths) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(`${origin}/`, { waitUntil: "networkidle" });
		const overflow = await page.evaluate(
			() =>
				document.documentElement.scrollWidth -
				document.documentElement.clientWidth,
		);
		expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(
			0,
		);

		// What can still scroll on this page is the code panes, and the
		// contract is that anything that scrolls can be reached to scroll
		// it.
		const panes = page.locator(".docs-home pre");
		const count = await panes.count();
		expect(count, "the home page still shows source").toBeGreaterThan(0);
		for (let index = 0; index < count; index++) {
			await expect(
				panes.nth(index),
				`code pane ${index} at ${width}px is keyboard reachable`,
			).toHaveAttribute("tabindex", "0");
		}
	}
});

// --- The search field's focus --------------------------------------------

// The field in the search dialog is a bare row: no border, no box. The
// library's focus ring on it drew a second rectangle inside a panel that
// already has an edge, round nothing. The row carries the focus instead,
// as an inset accent line along its bottom edge, and the field's own
// outline is transparent, which forced colors repaints: the ring comes
// back exactly where the line cannot follow.
test("the search field takes focus on its row, not as a second rectangle", async ({
	page,
}) => {
	const { contrastRatio } = require("../scripts/lib/color");
	for (const scheme of /** @type {const} */ (["light", "dark"])) {
		await page.emulateMedia({ colorScheme: scheme, forcedColors: "none" });
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(`${origin}/installation/`, { waitUntil: "networkidle" });

		const input = page.locator("[data-docs-search-input]");
		const row = page.locator(".docs-search-dialog > section > header");
		await pressSearchShortcut(page);
		await expect(input).toBeFocused();
		expect(await input.evaluate((element) => element.matches(":focus-visible"))).toBe(true);

		const focused = await page.evaluate(() => {
			const field = /** @type {HTMLElement} */ (document.querySelector("[data-docs-search-input]"));
			const header = /** @type {HTMLElement} */ (field.closest("header"));
			const panel = /** @type {HTMLElement} */ (header.closest("section"));
			const probe = document.createElement("span");
			probe.style.color = "var(--cirth-primary-focus)";
			panel.append(probe);
			const focusColor = getComputedStyle(probe).color;
			probe.remove();
			return {
				outlineColor: getComputedStyle(field).outlineColor,
				outlineStyle: getComputedStyle(field).outlineStyle,
				rowShadow: getComputedStyle(header).boxShadow,
				panel: getComputedStyle(panel).backgroundColor,
				focusColor,
				rowBox: header.getBoundingClientRect().toJSON(),
			};
		});
		// No visible rectangle round the field.
		expect(
			focused.outlineStyle === "none" || focused.outlineColor === "rgba(0, 0, 0, 0)",
			`${scheme}: the field draws no ring of its own`,
		).toBe(true);
		// The row says it instead, in the colour every ring on the site takes,
		// at the contrast a focus indicator needs against the panel.
		expect(focused.rowShadow, `${scheme}: the row carries the focus`).toMatch(/inset/);
		expect(focused.rowShadow).toContain("-2px");
		expect(contrastRatio(focused.focusColor, focused.panel)).toBeGreaterThanOrEqual(3);

		// Moving focus off the field takes the line away and moves nothing.
		await page.keyboard.press("Tab");
		const after = await row.evaluate((element) => ({
			shadow: getComputedStyle(element).boxShadow,
			box: element.getBoundingClientRect().toJSON(),
		}));
		expect(after.shadow).not.toContain("-2px");
		expect(after.box).toEqual(focused.rowBox);
	}

	// Forced colors drops the line, and the ring comes back. An engine that
	// matches the query without forcing colours (WebKit's emulation) keeps
	// the line instead; either way the focus stays visible.
	await page.emulateMedia({ forcedColors: "active" });
	await page.goto(`${origin}/installation/`, { waitUntil: "networkidle" });
	await pressSearchShortcut(page);
	const forced = await page.locator("[data-docs-search-input]").evaluate((element) => ({
		outline: getComputedStyle(element).outlineColor,
		width: Number.parseFloat(getComputedStyle(element).outlineWidth),
		row: getComputedStyle(/** @type {HTMLElement} */ (element.closest("header"))).boxShadow,
	}));
	expect(
		(forced.outline !== "rgba(0, 0, 0, 0)" && forced.width > 0) || forced.row.includes("-2px"),
		`forced colors keeps a visible focus: ${JSON.stringify(forced)}`,
	).toBe(true);
});
