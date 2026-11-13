const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// Code in a scrolling table (specs/table-code-cells.md): inside
// .overflow-auto a cell holding code keeps about twelve characters per
// line, and the table scrolls; outside a wrapper nothing changes.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`table-code.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const identifier = "checkout-api-eu-west-1-canary";
const url = "https://registry.example.com/v2/northwind/checkout-api/manifests/latest";
/** @param {string} id */
const table = (id) => `<table id="${id}"><caption>Images</caption><thead><tr><th scope="col">Service</th><th scope="col">Image</th><th scope="col">Replicas</th><th scope="col">Notes</th></tr></thead>
	<tbody><tr><th scope="row"><code>${identifier}</code></th><td><code>${url}</code></td><td>12</td><td>Rolled out in two waves after the morning freeze.</td></tr></tbody></table>`;

/** @param {import("@playwright/test").Page} page @param {string} body @param {string} [file] */
const render = (page, body, file = "cirth.css") => setContent(page, `<style>${read(file)}</style><main class="container">${body}</main>`);

/** @param {import("@playwright/test").Page} page @param {string} id */
const cells = (page, id) => page.locator(`#${id} tbody tr > *`).evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().width));

test("at 320px a code cell in a scroll wrapper keeps 8.5rem and the wrapper scrolls", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 900 });
	await render(page, `<div class="overflow-auto" tabindex="0" role="region" aria-label="Images">${table("wrapped")}</div>${table("bare")}`);
	const [service, image] = await cells(page, "wrapped");
	expect(service).toBeGreaterThanOrEqual(136);
	expect(image).toBeGreaterThanOrEqual(136);
	expect(await page.locator(".overflow-auto").evaluate((region) => region.scrollWidth > region.clientWidth)).toBe(true);
	// The same table without a wrapper is untouched: its code still shrinks.
	const [bareService] = await cells(page, "bare");
	expect(bareService).toBeLessThan(136);
});

test("at 1280px the wrapped table still fits and does not scroll", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await render(page, `<div class="overflow-auto" tabindex="0" role="region" aria-label="Images">${table("wrapped")}</div>`);
	expect(await page.locator(".overflow-auto").evaluate((region) => region.scrollWidth <= region.clientWidth)).toBe(true);
});

test("the floor applies to a scroll wrapper's own table only, and the region stays reachable", async ({ page, browserName }) => {
	await page.setViewportSize({ width: 320, height: 900 });
	await render(page, `<div class="overflow-auto" tabindex="0" role="region" aria-label="Images">${table("wrapped")}</div>`);
	await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
	await expect(page.locator(".overflow-auto")).toBeFocused();
	const before = await page.locator(".overflow-auto").evaluate((region) => region.scrollLeft);
	await page.keyboard.press("ArrowRight");
	await expect.poll(() => page.locator(".overflow-auto").evaluate((region) => region.scrollLeft)).toBeGreaterThan(before);
});

test("the classless builds are unchanged", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 900 });
	await render(page, `<div class="overflow-auto">${table("wrapped")}</div>`, "cirth.classless.css");
	const [service] = await cells(page, "wrapped");
	expect(service).toBeLessThan(136);
});
