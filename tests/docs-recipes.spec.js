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

	// The catalog's previews are pictures taken by scripts/capture-recipes.js.
	// Each was taken from the snippet and the stylesheet as they are now: a
	// changed snippet or stylesheet without a new picture fails here, so a
	// stale preview is never published.
	test("every ready recipe has a current light and dark preview", () => {
		const crypto = require("node:crypto");
		const previews = path.join(__dirname, "../docs/public/images/recipes/previews");
		const manifest = JSON.parse(fs.readFileSync(path.join(previews, "previews.json"), "utf8"));
		const sha = (/** @type {string} */ file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
		const stylesheet = sha(path.join(__dirname, "../docs/dist/styles/generated/cirth-lab-default.css"));
		const stale = [];
		for (const recipe of recipes.ready) {
			expect(recipe.preview?.alt, recipe.slug).toBeTruthy();
			expect(recipe.preview?.width, recipe.slug).toBeLessThanOrEqual(640);
			for (const scheme of ["light", "dark"]) {
				const file = path.join(previews, `${recipe.slug}-${scheme}.webp`);
				expect(fs.existsSync(file), file).toBe(true);
				// WebP's VP8 header: 800 × 500.
				const head = fs.readFileSync(file).subarray(0, 30);
				expect(head.subarray(0, 4).toString("latin1") + head.subarray(8, 12).toString("latin1"), file).toBe("RIFFWEBP");
			}
			const entry = manifest[recipe.slug];
			if (!entry || entry.snippet !== sha(path.join(demosDir, `${recipe.demo}.html`)) || entry.stylesheet !== stylesheet || entry.width !== recipe.preview?.width || entry.viewport !== recipe.preview?.viewport) stale.push(recipe.slug);
		}
		expect(stale, "run `node scripts/capture-recipes.js` after `npm run docs:build`").toEqual([]);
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

	test("a preview is the card's media at its edges, one per scheme, named, with stable dimensions", async ({ page }) => {
		for (const scheme of /** @type {const} */ (["light", "dark"])) {
			await page.emulateMedia({ colorScheme: scheme });
			await page.goto(`${origin}/recipes/`);
			await expect(page.locator(".docs-recipe-card > header > figure > img")).toHaveCount(recipes.ready.length * 2);
			const cards = await page.locator(".docs-recipe-card:has(> header)").evaluateAll((elements, wanted) =>
				elements.map((card) => {
					const box = card.getBoundingClientRect();
					const header = /** @type {HTMLElement} */ (card.querySelector(":scope > header"));
					const shown = [...header.querySelectorAll("img")].filter((img) => img.getClientRects().length > 0);
					const img = /** @type {HTMLImageElement} */ (shown[0]);
					const rect = img.getBoundingClientRect();
					const border = Number.parseFloat(getComputedStyle(card).borderTopWidth);
					return {
						slug: /** @type {HTMLElement} */ (card).dataset.recipe,
						shown: shown.length,
						scheme: img.dataset.scheme,
						wanted,
						alt: img.alt,
						bleed: [rect.left - box.left - border, box.right - rect.right - border, rect.top - box.top - border].map(Math.round),
						headerPadding: getComputedStyle(header).padding,
						ratio: Math.round((rect.width / rect.height) * 100) / 100,
						dimensions: [img.getAttribute("width"), img.getAttribute("height")],
					};
				}),
				scheme,
			);
			for (const card of cards) {
				expect(card.shown, card.slug).toBe(1);
				expect(card.scheme, card.slug).toBe(card.wanted);
				expect(card.alt.length, card.slug).toBeGreaterThan(20);
				expect(card.bleed, `${card.slug}: no frame inside the card`).toEqual([0, 0, 0]);
				expect(card.headerPadding, card.slug).toBe("0px");
				expect(card.ratio, card.slug).toBe(1.6);
				expect(card.dimensions, card.slug).toEqual(["800", "500"]);
			}
		}
	});

	test("the site's own scheme toggle picks the matching preview", async ({ page }) => {
		await page.emulateMedia({ colorScheme: "light" });
		await page.goto(`${origin}/recipes/`);
		await page.locator(".docs-theme-toggle").first().click();
		const scheme = await page.locator(".docs-recipe-card > header img").evaluateAll((images) => images.filter((img) => img.getClientRects().length > 0).map((img) => /** @type {HTMLElement} */ (img).dataset.scheme));
		expect(new Set(scheme)).toEqual(new Set(["dark"]));
	});

	test("on a phone the first recipe's title is reached with less introduction", async ({ browser }) => {
		const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
		const page = await context.newPage();
		await page.goto(`${origin}/recipes/`);
		const top = await page.locator(".docs-recipe-card h3").first().evaluate((heading) => heading.getBoundingClientRect().top + scrollY);
		// The audit of 2026-11-12 measured the first card at 615.6px and its
		// title under a 224px header, below the first screen; the title is
		// now inside it, a whole line of it.
		expect(top + 40).toBeLessThan(844);
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		await context.close();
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
		await expect(main.getByText("Coming soon", { exact: true })).toBeVisible();
		await expect(main.locator('iframe, a[href^="/examples/crud/"]')).toHaveCount(0);
	});

	test("CRUD drafts are retained without publishing their routes", async ({ page }) => {
		const { screens, publishedScreens } = require("../docs/src/_data/crud.js");
		expect(publishedScreens).toHaveLength(0);
		expect(screens.length).toBeGreaterThan(0);
		for (const screen of screens) {
			expect(fs.existsSync(path.join(demosDir, `${screen.file}.html`)), `${screen.file}: retained draft`).toBe(true);
			expect(fs.existsSync(path.join(__dirname, `../docs/dist/examples/crud/${screen.path}index.html`)), `${screen.path}: unpublished`).toBe(false);
		}
		await page.goto(`${origin}/`);
		await expect(page.locator('a[href^="/examples/crud/"], iframe[src^="/examples/crud/"]')).toHaveCount(0);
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
