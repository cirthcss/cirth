const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { themeVariants } = require("../scripts/lib/docs-site");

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
