const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const {
	assertDocsBuilt,
	createServer,
	startServer,
	themeVariants,
} = require("../scripts/lib/docs-site");

// The recipes are one list, docs/src/_data/recipes.js, and the index, every
// recipe page and every standalone render read it. A recipe is a piece of a
// page built from the shipped stylesheet alone: these tests hold the list
// and the pages to that.

const demosDir = path.join(__dirname, "../docs/src/content/demos");

test.describe("recipe data", () => {
	const recipes = require("../docs/src/_data/recipes.js");

	test("every context has at least one recipe", () => {
		for (const { id } of recipes.contexts) {
			expect(recipes.all.some((recipe) => recipe.contexts.includes(id)), id).toBe(true);
		}
	});

	test("every ready recipe has its snippet", () => {
		for (const recipe of recipes.ready) {
			expect(fs.existsSync(path.join(demosDir, `${recipe.demo}.html`)), recipe.demo).toBe(true);
		}
	});

	test("every coming-soon recipe names an issue", () => {
		for (const recipe of recipes.all.filter(({ status }) => status === "coming-soon")) {
			expect(Number.isInteger(recipe.issue), recipe.slug).toBe(true);
		}
	});

	test("snippets add no CSS or script", () => {
		for (const recipe of recipes.ready) {
			const html = fs.readFileSync(path.join(demosDir, `${recipe.demo}.html`), "utf8");
			expect(html, recipe.demo).not.toMatch(/style=|<style|<script/i);
		}
	});

	test("frames cover ready recipes × builds × themes", () => {
		expect(recipes.frames).toHaveLength(recipes.ready.length * 2 * themeVariants.length);
	});
});

test.describe("recipe frames", () => {
	const recipes = require("../docs/src/_data/recipes.js");
	const [first] = recipes.ready;
	const preset = themeVariants.find(({ name }) => name !== "default");

	/** @type {import("node:http").Server} */
	let server;
	/** @type {string} */
	let origin;

	test.beforeAll(async () => {
		assertDocsBuilt("docs-recipes.spec");
		server = createServer();
		origin = await startServer(server);
	});

	test.afterAll(() => {
		server.close();
	});

	/** @param {import("@playwright/test").Page} page */
	const stylesheets = (page) =>
		page.locator('link[rel="stylesheet"]').evaluateAll((links) => links.map((link) => link.getAttribute("href")));

	test("scoped frame loads the scoped build inside .cirth", async ({ page }) => {
		await page.goto(`${origin}/lab/recipes/${first.slug}/scoped/default/`);
		const hrefs = await stylesheets(page);
		expect(hrefs[0]).toMatch(/cirth-lab-scoped\.css$/);
		await expect(page.locator(".cirth > main")).toHaveCount(1);
	});

	test("preset frame loads the preset after the build", async ({ page }) => {
		if (!preset) throw new Error("no preset to test");
		await page.goto(`${origin}/lab/recipes/${first.slug}/default/${preset.name}/`);
		const hrefs = await stylesheets(page);
		expect(hrefs).toHaveLength(2);
		expect(hrefs[0]).toMatch(/cirth-lab-default\.css$/);
		expect(hrefs[1]).toMatch(new RegExp(`presets/${preset.name}\\.css$`));
	});

	for (const build of ["default", "scoped"]) {
		test(`${build} frame follows the colour scheme`, async ({ page }) => {
			// The default build paints the root; a scoped one paints its wrapper.
			const canvas = build === "scoped" ? ".cirth" : "html";
			/** @param {"light" | "dark"} colorScheme */
			const luminance = async (colorScheme) => {
				await page.emulateMedia({ colorScheme });
				await page.goto(`${origin}/lab/recipes/${first.slug}/${build}/default/`);
				return page.locator(canvas).evaluate((element) => {
					const probe = document.createElement("canvas").getContext("2d");
					if (!probe) throw new Error("no 2d context");
					probe.fillStyle = getComputedStyle(element).backgroundColor;
					probe.fillRect(0, 0, 1, 1);
					const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
					const channel = (/** @type {number} */ value) => {
						const c = value / 255;
						return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
					};
					return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
				});
			};
			expect(await luminance("dark")).toBeLessThan(0.2);
			expect(await luminance("light")).toBeGreaterThan(0.8);
		});
	}
});

test.describe("recipe page", () => {
	const recipes = require("../docs/src/_data/recipes.js");
	const widths = /** @type {const} */ (["narrow", "medium", "wide"]);

	/** @type {import("node:http").Server} */
	let server;
	/** @type {string} */
	let origin;

	test.beforeAll(async () => {
		assertDocsBuilt("docs-recipes.spec");
		server = createServer();
		origin = await startServer(server);
	});

	test.afterAll(() => {
		server.close();
	});

	/**
	 * The stage's width, and the width it would have at Wide.
	 * @param {import("@playwright/test").Page} page
	 */
	const stageWidths = (page) =>
		page.locator(".docs-recipe-stage").evaluate((stage) => ({
			stage: stage.getBoundingClientRect().width,
			// The container lays its children on a content column (it is a
			// grid, for breakouts): a full-width sibling measures that column.
			available: /** @type {HTMLElement} */ (document.querySelector(".docs-recipe-meta")).getBoundingClientRect().width,
			overflow: stage.scrollWidth - stage.clientWidth,
		}));

	/** @param {import("@playwright/test").Page} page @param {string} width */
	const chooseWidth = (page, width) => page.locator(`input[name="recipe-width"][value="${width}"]`).check();

	test("preview and source are the same markup", async ({ page }) => {
		for (const recipe of recipes.ready) {
			await page.goto(`${origin}/recipes/${recipe.slug}/`);
			const snippet = fs.readFileSync(path.join(demosDir, `${recipe.demo}.html`), "utf8").trim();
			await expect(page.locator(".docs-recipe-stage .docs-demo-source code"), recipe.slug).toHaveText(snippet);
			await expect(page.locator(".docs-recipe-stage .docs-demo-preview > *").first(), recipe.slug).toBeAttached();
		}
	});

	test("width control resizes the stage", async ({ page }) => {
		await page.goto(`${origin}/recipes/${recipes.ready[0].slug}/`);
		await chooseWidth(page, "narrow");
		expect((await stageWidths(page)).stage).toBe(360);
		await chooseWidth(page, "medium");
		expect((await stageWidths(page)).stage).toBe(768);
		await chooseWidth(page, "wide");
		const wide = await stageWidths(page);
		expect(wide.stage).toBe(wide.available);
	});

	test("no recipe overflows its stage", async ({ page }) => {
		for (const recipe of recipes.ready) {
			await page.goto(`${origin}/recipes/${recipe.slug}/`);
			for (const width of widths) {
				await chooseWidth(page, width);
				expect((await stageWidths(page)).overflow, `${recipe.slug} at ${width}`).toBeLessThanOrEqual(0);
			}
		}
	});

	test("width control works without scripting", async ({ browser }) => {
		const context = await browser.newContext({ javaScriptEnabled: false });
		const page = await context.newPage();
		await page.goto(`${origin}/recipes/${recipes.ready[0].slug}/`);
		await chooseWidth(page, "narrow");
		expect((await stageWidths(page)).stage).toBe(360);
		await context.close();
	});

	test("standalone links resolve", async ({ page, request }) => {
		const [recipe] = recipes.ready;
		await page.goto(`${origin}/recipes/${recipe.slug}/`);
		const hrefs = await page.locator(".docs-recipe-standalone a").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
		expect(hrefs).toEqual([
			`/lab/recipes/${recipe.slug}/default/default/`,
			`/lab/recipes/${recipe.slug}/scoped/default/`,
		]);
		for (const href of hrefs) {
			expect((await request.get(`${origin}${href}`)).status(), String(href)).toBe(200);
		}
	});
});

test.describe("recipes index", () => {
	const recipes = require("../docs/src/_data/recipes.js");

	/** @type {import("node:http").Server} */
	let server;
	/** @type {string} */
	let origin;

	test.beforeAll(async () => {
		assertDocsBuilt("docs-recipes.spec");
		server = createServer();
		origin = await startServer(server);
	});

	test.afterAll(() => {
		server.close();
	});

	/** @param {import("@playwright/test").Page} page @param {string} context */
	const expectFiltered = async (page, context) => {
		await page.locator(`input[name="recipe-context"][value="${context}"]`).check();
		const cards = await page.locator(".docs-recipe-card").evaluateAll((elements) =>
			elements.map((card) => ({
				contexts: (card.getAttribute("data-contexts") ?? "").split(" "),
				visible: card.checkVisibility(),
			})),
		);
		for (const card of cards) {
			expect(card.visible, card.contexts.join(" ")).toBe(context === "all" || card.contexts.includes(context));
		}
		const sections = await page.locator(".docs-recipe-section").evaluateAll((elements) =>
			elements.map((section) => ({
				id: section.id,
				visible: section.checkVisibility(),
				cards: [...section.querySelectorAll(".docs-recipe-card")].filter((card) => card.checkVisibility()).length,
			})),
		);
		for (const section of sections) {
			expect(section.visible, section.id).toBe(section.cards > 0);
		}
	};

	test("every ready recipe is linked", async ({ page }) => {
		await page.goto(`${origin}/recipes/`);
		for (const recipe of recipes.ready) {
			await expect(page.locator(`.docs-recipe-card a[href="/recipes/${recipe.slug}/"]`), recipe.slug).toHaveCount(1);
		}
	});

	test("every context filter hides other contexts and empty sections", async ({ page }) => {
		await page.goto(`${origin}/recipes/`);
		for (const { id } of recipes.contexts) await expectFiltered(page, id);
		await expectFiltered(page, "all");
	});

	test("filter works without scripting", async ({ browser }) => {
		const context = await browser.newContext({ javaScriptEnabled: false });
		const page = await context.newPage();
		await page.goto(`${origin}/recipes/`);
		await expectFiltered(page, "blog");
		await context.close();
	});

	test("index has unique ids", async ({ page }) => {
		await page.goto(`${origin}/recipes/`);
		const ids = await page.locator("[id]").evaluateAll((elements) => elements.map((element) => element.id));
		expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
	});

	test("thumbnails are pictures", async ({ page }) => {
		await page.goto(`${origin}/recipes/`);
		const thumbs = page.locator(".docs-recipe-thumb");
		await expect(thumbs).toHaveCount(recipes.ready.length);
		for (const thumb of await thumbs.all()) {
			await expect(thumb).toHaveAttribute("inert", "");
			await expect(thumb).toHaveAttribute("aria-hidden", "true");
		}
	});

	test("short thumbnails centre while tall recipes keep their leading edge", async ({ page }) => {
		for (const width of [1440, 390, 320]) {
			await page.setViewportSize({ width, height: 900 });
			await page.goto(`${origin}/recipes/`);
			for (const slug of ["navbar", "card-vertical", "sign-in"]) {
				const geometry = await page.locator(`[data-recipe="${slug}"] .docs-recipe-thumb`).evaluate(stage => {
					const frame = stage.getBoundingClientRect();
					if (!stage.firstElementChild) throw new Error("thumbnail source is missing");
					const preview = stage.firstElementChild.getBoundingClientRect();
					return { height: preview.height, available: frame.height,
						width: preview.width, availableWidth: frame.width,
						inlineCentre: (preview.left + preview.right - frame.left - frame.right) / 2,
						top: preview.top - frame.top,
						centre: (preview.top + preview.bottom - frame.top - frame.bottom) / 2 };
				});
				if (geometry.height > geometry.available) expect(Math.abs(geometry.top)).toBeLessThanOrEqual(1);
				else expect(Math.abs(geometry.centre)).toBeLessThanOrEqual(1);
				expect(geometry.width).toBeLessThanOrEqual(geometry.availableWidth + 1);
				expect(Math.abs(geometry.inlineCentre)).toBeLessThanOrEqual(1);
			}
		}
	});
});

test.describe("examples and builds", () => {
	/** @type {import("node:http").Server} */
	let server;
	/** @type {string} */
	let origin;

	test.beforeAll(async () => {
		assertDocsBuilt("docs-recipes.spec");
		server = createServer();
		origin = await startServer(server);
	});

	test.afterAll(() => {
		server.close();
	});

	test("examples page announces the CRUD example and links to recipes", async ({ page }) => {
		await page.goto(`${origin}/examples/`);
		const main = page.locator("main");
		await expect(main.locator('a[href="/recipes/"]')).not.toHaveCount(0);
		await expect(main.locator('a[href$="/issues/153"]')).toHaveCount(1);
		await expect(main.locator(".docs-demo")).toHaveCount(0);
	});

	test("the Atlas example: every screen is Cirth alone, linked and shown as its source", async ({ page }) => {
		const { screens } = require("../docs/src/_data/crud.js");
		await page.goto(`${origin}/examples/`);
		const main = page.locator("main");
		for (const screen of screens) {
			await expect(main.locator(`a[href="/examples/crud/${screen.path}"]`).first()).toBeVisible();
		}
		const sources = await main.locator("details > pre > code").allTextContents();
		expect(sources).toHaveLength(screens.length);
		for (const [index, screen] of screens.entries()) {
			const snippet = fs.readFileSync(path.join(__dirname, `../docs/src/content/demos/${screen.file}.html`), "utf8").trim();
			expect(sources[index].trim(), `${screen.file}: source shown`).toBe(snippet);
			await page.goto(`${origin}/examples/crud/${screen.path}`);
			// One stylesheet, Cirth's default build; nothing of the docs.
			const sheets = await page.locator('link[rel="stylesheet"]').evaluateAll((links) => links.map((link) => link.getAttribute("href")));
			expect(sheets, screen.path).toEqual(["/styles/generated/cirth-lab-default.css"]);
			await expect(page.locator("style, [style], script")).toHaveCount(0);
			await expect(page.locator("main h1")).toHaveCount(1);
			// Reflow at 320 CSS pixels: the page never scrolls sideways.
			await page.setViewportSize({ width: 320, height: 800 });
			expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${screen.path} at 320px`).toBe(true);
			await page.setViewportSize({ width: 1280, height: 800 });
		}
	});

	test("package page shows the four builds", async ({ page }) => {
		await page.goto(`${origin}/package/`);
		await expect(page.locator('.docs-build-comparison iframe[src^="/lab/"]')).toHaveCount(4);
	});

	test("the header and footer lead to recipes", async ({ page }) => {
		await page.goto(`${origin}/`);
		await expect(page.locator('header a[href="/recipes"]').first()).toBeVisible();
		await expect(page.locator('footer a[href="/recipes"]')).toHaveCount(1);
	});
});
