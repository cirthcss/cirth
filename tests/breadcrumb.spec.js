const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// Breadcrumbs (specs/localizable-breadcrumbs.md): one treatment, reached by
// the legacy label in every build and by `.breadcrumb` in the class builds,
// whatever the accessible name says. Ancestors read as links, separators
// are quiet decoration, the current page is ink.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`breadcrumb.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const builds = {
	default: { css: read("cirth.css"), scoped: false, classes: true },
	scoped: { css: read("cirth.scoped.css"), scoped: true, classes: true },
	classless: { css: read("cirth.classless.css"), scoped: false, classes: false },
	"classless scoped": { css: read("cirth.classless.scoped.css"), scoped: true, classes: false },
};

/** @param {string} attributes @param {string} [current] */
const trail = (attributes, current = `<a href="#" aria-current="page">Release queue</a>`) =>
	`<nav ${attributes}><ol><li><a href="#">Workspace</a></li><li><a href="#" aria-current="false">Billing</a></li><li>${current}</li></ol></nav>`;

const markup = `
	${trail('aria-label="breadcrumb" id="legacy"')}
	${trail('class="breadcrumb" aria-label="Percorso di navigazione" id="italian"')}
	<span id="crumb-name" hidden>Sei qui</span>
	${trail('class="breadcrumb" aria-labelledby="crumb-name" id="labelledby"', '<span aria-current="page">Release queue</span>')}
	${trail('aria-label="Percorso di navigazione" id="untreated"')}`;

/**
 * @param {import("@playwright/test").Page} page
 * @param {{ css: string, scoped: boolean }} build
 * @param {string} [body]
 * @param {string} [dir]
 */
// In a container, as a page lays a breadcrumb out: a nav pulls its first
// and last links into the gutter (a page's own edge has none).
const render = (page, build, body = markup, dir = "ltr") =>
	setContent(
		page,
		`<html lang="en" dir="${dir}"><head><title>Breadcrumbs</title><style>${build.css}</style></head><body>${build.scoped ? '<div class="cirth">' : ""}<main class="container">${body}</main>${build.scoped ? "</div>" : ""}</body></html>`,
	);

// What each part of a trail looks like.
const look = (/** @type {string} */ id) => {
	const nav = /** @type {HTMLElement} */ (document.getElementById(id));
	const items = [...nav.querySelectorAll("li")];
	const probe = document.createElement("i");
	nav.append(probe);
	/** @param {string} name */
	const role = (name) => {
		probe.style.color = `var(${name})`;
		return getComputedStyle(probe).color;
	};
	const roles = { accent: role("--cirth-primary-text"), ink: role("--cirth-ink") };
	probe.remove();
	const current = /** @type {HTMLElement} */ (nav.querySelector('[aria-current="page"]'));
	const separator = getComputedStyle(items[0], "::after");
	return {
		roles,
		ancestor: getComputedStyle(items[0].querySelector("a") ?? items[0]).color,
		falseCurrent: getComputedStyle(/** @type {HTMLElement} */ (items[1].querySelector("a"))).color,
		current: { color: getComputedStyle(current).color, weight: getComputedStyle(current).fontWeight },
		currentPointer: getComputedStyle(current).pointerEvents,
		separator: { content: separator.content, color: separator.color },
		itemPadding: getComputedStyle(items[0]).paddingTop,
	};
};

for (const [name, build] of Object.entries(builds)) {
	test(`breadcrumb (${name}): one treatment whatever the accessible name`, async ({ page }) => {
		await render(page, build);
		const legacy = await page.evaluate(look, "legacy");
		expect(legacy.ancestor, "ancestors read as links").toBe(legacy.roles.accent);
		expect(legacy.falseCurrent, 'aria-current="false" is an ancestor').toBe(legacy.roles.accent);
		expect(legacy.current).toEqual({ color: legacy.roles.ink, weight: "500" });
		expect(legacy.currentPointer).toBe("none");
		expect(legacy.separator.content).toContain(">");
		// An item takes its link's padding, (32px - the 20px line) / 2, so a
		// wrapped trail's rows tile (specs/density-and-metrics.md).
		expect(legacy.itemPadding).toBe("6px");
		for (const id of ["italian", "labelledby"]) {
			const other = await page.evaluate(look, id);
			if (build.classes) {
				expect({ ...other, currentPointer: legacy.currentPointer }, `${id} matches the legacy entry point`).toEqual(legacy);
			} else {
				expect(other.separator.content, `${id}: no class in the classless build`).toBe("none");
			}
		}
		// A translated label without the class is a plain nav.
		expect((await page.evaluate(look, "untreated")).separator.content).toBe("none");
		// The names are the author's, untouched.
		await expect(page.getByRole("navigation", { name: "breadcrumb" })).toHaveCount(1);
		await expect(page.getByRole("navigation", { name: "Percorso di navigazione" })).toHaveCount(2);
		await expect(page.getByRole("navigation", { name: "Sei qui" })).toHaveCount(1);
	});
}

test("breadcrumb: a long trail wraps in rows about 40px apart, inside the page, in both directions", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 320, height: 700 } });
	const page = await context.newPage();
	const long = `<nav class="breadcrumb" aria-label="Breadcrumb" id="long"><ol>${["Workspace", "Infrastructure and shared services", "Billing reconciliation", "Deployments"].map((item) => `<li><a href="#">${item}</a></li>`).join("")}<li><span aria-current="page">Request RQ-184: update the billing worker</span></li></ol></nav>`;
	for (const dir of ["ltr", "rtl"]) {
		await render(page, builds.default, long, dir);
		const result = await page.evaluate(() => {
			const nav = /** @type {HTMLElement} */ (document.getElementById("long"));
			const tops = [...new Set([...nav.querySelectorAll("li")].map((item) => Math.round(item.getBoundingClientRect().top)))].sort((a, b) => a - b);
			// A divider is drawn inside its item's padding: an item inside the
			// viewport keeps its divider on screen.
			const width = document.documentElement.clientWidth;
			const outside = [...nav.querySelectorAll("li")].some((item) => {
				const rect = item.getBoundingClientRect();
				return rect.right > width + 0.5 || rect.left < -0.5;
			});
			return { gaps: tops.slice(1).map((top, index) => top - tops[index]), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, outside };
		});
		expect(result.gaps.length, dir).toBeGreaterThan(0);
		for (const gap of result.gaps) expect(gap, dir).toBeLessThanOrEqual(44);
		expect(result.overflow, dir).toBe(0);
		expect(result.outside, dir).toBe(false);
	}
	await context.close();
});

test("breadcrumb: keyboard reaches each link and no separator", async ({ page, browserName }) => {
	await render(page, builds.default, trail('class="breadcrumb" aria-label="Breadcrumb"'));
	const stops = [];
	for (let index = 0; index < 4; index += 1) {
		// WebKit tabs to links only with Option, as Safari does by default.
		await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
		stops.push(await page.evaluate(() => document.activeElement?.textContent ?? ""));
	}
	expect(stops.slice(0, 3)).toEqual(["Workspace", "Billing", "Release queue"]);
});

test("breadcrumb: the divider override still works", async ({ page }) => {
	await render(page, builds.default, `<style>.breadcrumb { --cirth-nav-breadcrumb-divider: "/"; }</style>${trail('class="breadcrumb" aria-label="Breadcrumb" id="slash"')}`);
	expect(await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.querySelector("#slash li")), "::after").content)).toContain("/");
});

test("breadcrumb: inside a page header it keeps its own treatment, not the navbar's", async ({ page }) => {
	await setContent(page, `<html lang="en"><head><title>Header</title><style>${builds.default.css}</style></head><body><header>${trail('class="breadcrumb" aria-label="Breadcrumb" id="in-header"')}</header><main><p>Page</p></main></body></html>`);
	const result = await page.evaluate(look, "in-header");
	expect(result.ancestor).toBe(result.roles.accent);
	expect(result.current.color).toBe(result.roles.ink);
});

test("breadcrumb: the divider is decoration, out of the accessibility tree", async ({ page, browserName }) => {
	test.skip(browserName !== "chromium", "the engine's tree is read through the Chrome DevTools Protocol");
	// The legacy entry point, which drew a divider before this change too.
	await render(page, builds.default, trail('aria-label="breadcrumb"'));
	const session = await page.context().newCDPSession(page);
	const { nodes } = await session.send("Accessibility.getFullAXTree");
	const texts = nodes.filter((node) => !node.ignored && node.role?.value === "StaticText").map((node) => node.name?.value);
	expect(texts).toEqual(expect.arrayContaining(["Workspace", "Billing", "Release queue"]));
	expect(texts.filter((text) => text?.includes(">"))).toEqual([]);
});

// Real forced colours: Firefox with the page's colours overridden paints
// author borders in a system colour, including a transparent one. Only the
// current entry may carry a line under it, in a breadcrumb or a pager.
test("nav: in forced colours only the current entry is underlined", async ({ browserName }) => {
	test.skip(browserName !== "firefox", "Firefox paints forced colours from a preference; the others only emulate the media query");
	const { firefox } = require("playwright");
	const forced = await firefox.launch({ firefoxUserPrefs: { "browser.display.document_color_use": 2 } });
	const page = await forced.newPage({ viewport: { width: 800, height: 400 } });
	await setContent(page, `<html lang="en"><head><title>Forced</title><style>${builds.default.css}</style></head><body><main class="container">
		${trail('class="breadcrumb" aria-label="Breadcrumb" id="crumbs"')}
		<nav aria-label="Pages" id="pager"><ul><li><a href="#" id="page-1" aria-current="page">1</a></li><li><a href="#" id="page-2">2</a></li><li><a href="#" id="page-next">Next</a></li></ul></nav></main></body></html>`);
	expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);
	// The 2px band at a link's bottom edge and the canvas just below it, at
	// the middle of the link, decoded from a screenshot through a canvas.
	/** @param {string} selector */
	const band = async (selector) => {
		const box = /** @type {{ x: number, y: number, width: number, height: number }} */ (await page.locator(selector).boundingBox());
		const shot = await page.screenshot({ clip: { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height) - 2, width: 1, height: 5 } });
		return page.evaluate(async (data) => {
			const image = new Image();
			image.src = `data:image/png;base64,${data}`;
			await image.decode();
			const canvas = document.createElement("canvas");
			canvas.width = image.width;
			canvas.height = image.height;
			const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
			context.drawImage(image, 0, 0);
			const pixel = (/** @type {number} */ y) => [...context.getImageData(0, y, 1, 1).data].join(",");
			return { edge: pixel(Math.floor(image.height * 0.2)), below: pixel(image.height - 1) };
		}, shot.toString("base64"));
	};
	for (const selector of ["#page-2", "#page-next", "#crumbs li:first-child a", '#crumbs a[aria-current="page"]']) {
		const { edge, below } = await band(selector);
		expect(edge, `${selector}: no line under a link that is not the current page`).toBe(below);
	}
	const current = await band("#page-1");
	expect(current.edge, "the current page keeps its line").not.toBe(current.below);
	await forced.close();
});
