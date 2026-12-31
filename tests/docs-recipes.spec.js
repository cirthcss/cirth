const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { assertDocsBuilt, createServer, docsDist, startServer } = require("../scripts/lib/docs-site");

// Recipes and Examples are being rebuilt for application interfaces. Both
// pages keep their place in the header and footer and say so with Cirth's
// notice; nothing of the old catalog is published: no recipe page, no
// standalone frame, no preview picture, no link to a recipe.

const demosDir = path.join(__dirname, "../docs/src/content/demos");

/** @param {string} dir @returns {string[]} */
const htmlFiles = (dir) =>
	fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) return htmlFiles(full);
		return entry.name.endsWith(".html") ? [full] : [];
	});

test.describe("recipes, examples and builds", () => {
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

	test("the recipes page publishes the application recipe catalog", async ({ page }) => {
		await page.goto(`${origin}/recipes/`);
		const main = page.locator("main");
		await expect(main.getByRole("heading", { level: 1 })).toHaveText("Recipes");
		await expect(main.locator('a[href="/patterns/"]').first()).toBeVisible();
		await expect(main.locator('a[href="/reference/"]').first()).toBeVisible();
		const demos = main.locator(".docs-demo");
		await expect(demos).toHaveCount(17);
		await expect(main.locator("#page-header")).toBeVisible();
		await expect(main.locator("#popover-command-menu")).toBeVisible();
		await expect(main.locator("#mobile-drawer")).toBeVisible();
		await expect(main.locator("#collapsible-app-shell")).toBeVisible();
		await expect(main.locator("#copy-to-clipboard")).toBeVisible();
		await expect(main.locator("#split-button")).toBeVisible();
		await expect(main.locator("#popover-multi-filter")).toBeVisible();
		await expect(main.locator("#tabular-description-list")).toBeVisible();
		await expect(main.locator("#busy-refresh-region")).toBeVisible();
		await expect(main.locator("#expandable-table-rows")).toBeVisible();
		await expect(main.locator("#inspector-drawer")).toBeVisible();
		await expect(main.locator("#multi-step-stepper")).toBeVisible();
		await expect(main.locator('#more-recipes a[href="/forms/#labels-beside-their-fields"]')).toBeVisible();
		await expect(main.locator('#more-recipes a[href="/patterns/data-table#sticky-column-headings"]')).toBeVisible();
		await expect(main.locator('#more-recipes a[href="/components/popover#toast-like-placement-application-recipe"]')).toBeVisible();
		await expect(main.locator('#more-recipes a[href="/patterns/empty-states"]')).toBeVisible();
	});

	test("the examples page announces the internal tool and where to follow it", async ({ page }) => {
		await page.goto(`${origin}/examples/`);
		const main = page.locator("main");
		await expect(main.getByRole("heading", { level: 1 })).toHaveText("Examples");
		const notice = main.locator(".notice");
		await expect(notice).toHaveCount(1);
		await expect(notice).toContainText("Coming soon.");
		await expect(notice.locator('a[href$="/issues/153"]')).toHaveCount(1);
		await expect(notice.locator('a[href="/patterns/"]')).toHaveCount(1);
		await expect(main.locator('a[href^="/recipes"], .docs-demo, iframe, a[href^="/examples/crud/"]')).toHaveCount(0);
	});

	test("nothing of the old catalog is published or linked", () => {
		expect(fs.readdirSync(path.join(docsDist, "recipes"))).toEqual(["index.html"]);
		expect(fs.existsSync(path.join(docsDist, "lab/recipes"))).toBe(false);
		expect(fs.existsSync(path.join(docsDist, "images/recipes/previews"))).toBe(false);
		const linked = htmlFiles(docsDist).filter((file) => /href="\/recipes\/[\w-]+\/?"/.test(fs.readFileSync(file, "utf8")));
		expect(linked.map((file) => path.relative(docsDist, file))).toEqual([]);
	});

	test("CRUD drafts are retained without publishing their routes", async ({ page }) => {
		const { screens, publishedScreens } = require("../docs/src/_data/crud.js");
		expect(publishedScreens).toHaveLength(0);
		expect(screens.length).toBeGreaterThan(0);
		for (const screen of screens) {
			expect(fs.existsSync(path.join(demosDir, `${screen.file}.html`)), `${screen.file}: retained draft`).toBe(true);
			expect(fs.existsSync(path.join(docsDist, `examples/crud/${screen.path}index.html`)), `${screen.path}: unpublished`).toBe(false);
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
