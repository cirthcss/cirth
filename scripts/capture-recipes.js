// The Recipes catalog's previews: a picture of each ready recipe, taken
// from its standalone render (/lab/recipes/<slug>/default/default/) in the
// default theme, light and dark, and cropped from its starting corner.
//
//   npm run docs:build
//   node scripts/capture-recipes.js            (every ready recipe)
//   node scripts/capture-recipes.js pricing    (one)
//
// Each recipe's `preview` in docs/src/_data/recipes.js sets the window it is
// laid out in and how much of it, from the start, the picture holds, and
// optionally how far down the crop starts (`offset`); the
// picture is always 800 × 500 (16:10), encoded as WebP by Chromium itself,
// so nothing beyond Playwright is needed. previews.json records, per recipe,
// the SHA-256 of the snippet and of the stylesheet the render loaded:
// tests/docs-recipes.spec.js fails when either has changed since the
// picture was taken, so a stale preview cannot be published. Presets are
// not captured: the catalog says the previews show the default theme, and
// each recipe page lets the reader try every preset live.
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const recipes = require("../docs/src/_data/recipes.js");
const { assertDocsBuilt, createServer, docsDist, startServer } = require("./lib/docs-site");

const projectRoot = path.join(__dirname, "..");
const outDir = path.join(projectRoot, "docs/public/images/recipes/previews");
const manifestFile = path.join(outDir, "previews.json");
const stylesheet = path.join(docsDist, "styles/generated/cirth-lab-default.css");
const size = { width: 800, height: 500 };
// The canvas left around the recipe in the crop, in CSS pixels.
const margin = 24;

/** @param {string | Buffer} content */
const sha = (content) => crypto.createHash("sha256").update(content).digest("hex");

const main = async () => {
	assertDocsBuilt("capture-recipes");
	const only = new Set(process.argv.slice(2));
	const selected = recipes.ready.filter((recipe) => only.size === 0 || only.has(recipe.slug));
	if (selected.length === 0) throw new Error(`capture-recipes: no ready recipe named ${[...only].join(", ")}`);
	fs.mkdirSync(outDir, { recursive: true });
	/** @type {Record<string, unknown>} */
	const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, "utf8")) : {};
	const css = sha(fs.readFileSync(stylesheet));
	const server = createServer();
	const origin = await startServer(server);
	const browser = await chromium.launch();
	try {
		for (const recipe of selected) {
			const { viewport, width, offset = 0 } = /** @type {{ viewport: number, width: number, offset?: number }} */ (recipe.preview);
			const height = Math.round((width * size.height) / size.width);
			for (const scheme of /** @type {const} */ (["light", "dark"])) {
				const page = await browser.newPage({
					viewport: { width: viewport, height: Math.max(900, height + 2 * margin) },
					deviceScaleFactor: size.width / width,
					colorScheme: scheme,
					reducedMotion: "reduce",
				});
				await page.goto(`${origin}/lab/recipes/${recipe.slug}/default/default/`, { waitUntil: "networkidle" });
				await page.evaluate(() => document.fonts.ready);
				// The content box of the page's container: the recipe starts at
				// its top-left corner, in either direction of writing.
				const start = await page.evaluate(() => {
					const container = /** @type {HTMLElement} */ (document.querySelector("main"));
					const box = container.getBoundingClientRect();
					const style = getComputedStyle(container);
					return { x: box.left + Number.parseFloat(style.paddingLeft), y: box.top + Number.parseFloat(style.paddingTop) };
				});
				const clip = { x: Math.max(0, start.x - margin), y: Math.max(0, start.y - margin + offset), width, height };
				const png = await page.screenshot({ clip, animations: "disabled" });
				// Chromium encodes the WebP: the screenshot is drawn on a canvas of
				// the final size and read back.
				const webp = await page.evaluate(
					async ({ data, target }) => {
						const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
						const canvas = document.createElement("canvas");
						canvas.width = target.width;
						canvas.height = target.height;
						/** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d")).drawImage(bitmap, 0, 0, target.width, target.height);
						return canvas.toDataURL("image/webp", 0.86).split(",")[1];
					},
					{ data: png.toString("base64"), target: size },
				);
				fs.writeFileSync(path.join(outDir, `${recipe.slug}-${scheme}.webp`), Buffer.from(webp, "base64"));
				await page.close();
			}
			manifest[recipe.slug] = {
				snippet: sha(fs.readFileSync(path.join(projectRoot, `docs/src/content/demos/${recipe.demo}.html`))),
				stylesheet: css,
				viewport,
				width,
				...(offset ? { offset } : {}),
			};
			console.log(`capture-recipes: ${recipe.slug} (${viewport}px window, ${width}px from the start)`);
		}
	} finally {
		await browser.close();
		server.close();
	}
	const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
	fs.writeFileSync(manifestFile, `${JSON.stringify(sorted, null, "\t")}\n`);
};

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
