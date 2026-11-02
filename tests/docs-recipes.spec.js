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
