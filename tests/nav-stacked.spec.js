const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// A nav inside <aside> or <details> is a stacked list: its rows are blocks,
// the current entry is marked by a bar on the inline-start edge (its
// ::after, specs/navigation-and-links.md), and a focus ring is drawn inside
// the row so a scrolling rail cannot clip it. A nav anywhere else stays a
// bar. See specs/stacked-nav-disclosure.md.

const css = fs.readFileSync(
	path.join(__dirname, "..", "dist", "cirth.css"),
	"utf8",
);

// WebKit moves focus to links only with Option held, as Safari does.
/** @param {string} browserName */
const tab = (browserName) => (browserName === "webkit" ? "Alt+Tab" : "Tab");
/** @param {string} browserName */
const shiftTab = (browserName) => `Shift+${tab(browserName)}`;

const list = `<ul>
	<li><a href="#" aria-current="page">Overview</a></li>
	<li><a href="#">Get started</a></li>
</ul>`;

test.beforeEach(async ({ page }) => {
	await setContent(
		page,
		`<html><head><style>${css}</style></head><body>
		<main class="container">
			<nav id="bar" aria-label="Bar">${list}</nav>
			<aside><nav id="aside" aria-label="Rail">${list}</nav></aside>
			<details open>
				<summary>Documentation</summary>
				<nav id="details" aria-label="Disclosure">${list}</nav>
			</details>
			<div id="rail" style="overflow-y: auto; inline-size: 12rem; block-size: 8rem">
				<aside><nav aria-label="Scrolling rail">${list}</nav></aside>
			</div>
		</main></body></html>`,
	);
});

/** @param {import("@playwright/test").Page} page @param {string} id */
const layout = (page, id) =>
	page.locator(`#${id}`).evaluate((nav) => {
		const [first, second] = [...nav.querySelectorAll("li")].map((item) =>
			item.getBoundingClientRect(),
		);
		const link = nav.querySelector("[aria-current]");
		if (!link) throw new Error("no current entry");
		const current = getComputedStyle(link);
		const bar = getComputedStyle(link, "::after");
		return {
			stacked: second.top >= first.bottom - 0.5,
			markerStart: bar.content !== "none" &&
				bar.borderInlineStartWidth !== "0px" &&
				bar.borderInlineStartColor !== "rgba(0, 0, 0, 0)",
			markerEnd: current.borderBlockEndWidth !== "0px" &&
				current.borderBlockEndColor !== "rgba(0, 0, 0, 0)",
		};
	});

test("a nav inside <details> stacks like a nav inside <aside>", async ({ page }) => {
	for (const id of ["aside", "details"]) {
		expect(await layout(page, id), id).toEqual({
			stacked: true,
			markerStart: true,
			markerEnd: false,
		});
	}
});

test("a nav outside <aside> and <details> stays a bar", async ({ page }) => {
	expect(await layout(page, "bar")).toEqual({
		stacked: false,
		markerStart: false,
		markerEnd: true,
	});
});

test("a stacked nav draws its focus ring inside the row", async ({ page, browserName }) => {
	const rail = page.locator("#rail");
	/** @param {import("@playwright/test").Locator} link */
	const ringOf = (link) => link.evaluate((element) => {
		const style = getComputedStyle(element);
		return {
			focusVisible: element.matches(":focus-visible"),
			offset: Number.parseFloat(style.outlineOffset),
			width: Number.parseFloat(style.outlineWidth),
			bar: Number.parseFloat(getComputedStyle(element, "::after").borderInlineStartWidth) || 0,
		};
	});
	await rail.locator("a").first().focus();
	await page.keyboard.press(tab(browserName));
	const ring = await ringOf(rail.locator("a").nth(1));
	expect(ring.focusVisible).toBe(true);
	expect(ring.offset).toBe(-ring.width);

	// The current entry's ring lies inside its bar (R1).
	await page.keyboard.press(shiftTab(browserName));
	const current = await ringOf(rail.locator("a").first());
	expect(current.focusVisible).toBe(true);
	expect(-current.offset - current.width).toBeGreaterThanOrEqual(current.bar);

	// A bar keeps the outset ring every other control draws.
	await page.locator("#bar a").first().focus();
	await page.keyboard.press(tab(browserName));
	await page.keyboard.press(shiftTab(browserName));
	const barOffset = await page
		.locator("#bar a")
		.first()
		.evaluate((link) => Number.parseFloat(getComputedStyle(link).outlineOffset));
	expect(barOffset).toBeGreaterThan(0);
});

test("a summary inside a stacked nav draws its ring inside too", async ({ page, browserName }) => {
	await setContent(
		page,
		`<html><head><style>${css}</style></head><body>
		<main class="container"><aside><nav aria-label="Index">
			<details open><summary>Group</summary>${list}</details>
		</nav></aside></main></body></html>`,
	);
	const summary = page.locator("summary");
	await summary.focus();
	await page.keyboard.press(tab(browserName));
	await page.keyboard.press(shiftTab(browserName));
	const ring = await summary.evaluate((element) => {
		const style = getComputedStyle(element);
		return {
			focusVisible: element.matches(":focus-visible"),
			offset: Number.parseFloat(style.outlineOffset),
			width: Number.parseFloat(style.outlineWidth),
		};
	});
	expect(ring.focusVisible).toBe(true);
	expect(ring.offset).toBe(-ring.width);
});

// D3 (specs/application-first-direction.md): forced colours paint every
// transparent border in a system colour, so every row of a stacked nav drew
// the current entry's bar. The entries now have no edge of their own, and
// the current entry's bar is its ::after (specs/navigation-and-links.md).
test("under forced colours only the current entry of a stacked nav draws a bar", async ({ page, browserName }) => {
	test.skip(browserName !== "chromium", "forced-colors emulation is Chromium's");
	await page.emulateMedia({ forcedColors: "active" });
	const edges = await page.evaluate(() => {
		const reference = document.createElement("div");
		reference.style.backgroundColor = "Canvas";
		document.body.append(reference);
		const canvas = getComputedStyle(reference).backgroundColor;
		return ["#aside", "#details"].map((id) => {
			const [current, other] = /** @type {HTMLElement[]} */ ([...document.querySelectorAll(`${id} a`)]);
			/** @param {Element} link */
			const marks = (link) => {
				const style = getComputedStyle(link);
				const bar = getComputedStyle(link, "::after");
				const painted = (/** @type {string} */ width, /** @type {string} */ color) => width !== "0px" && color !== canvas;
				return {
					start: (bar.content !== "none" && painted(bar.borderInlineStartWidth, bar.borderInlineStartColor)) ||
						painted(style.borderInlineStartWidth, style.borderInlineStartColor),
					end: painted(style.borderBlockEndWidth, style.borderBlockEndColor),
				};
			};
			const c = marks(current);
			const o = marks(other);
			return { id, currentStart: c.start, currentEnd: c.end, otherStart: o.start, otherEnd: o.end };
		});
	});
	for (const edge of edges) {
		expect(edge, edge.id).toEqual({ id: edge.id, currentStart: true, currentEnd: false, otherStart: false, otherEnd: false });
	}
});
