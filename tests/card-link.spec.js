const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// .card on a native link (specs/interactive-card-links.md): one link whose
// whole card is the target. It is a block card wherever it stands, takes
// the card's surface and ink, never the paragraph link's underline or
// accent, and answers hover and press on its edge and surface; focus is an
// immediate outline. A passive card gets none of that. Classless builds
// have no .card.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`card-link.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const builds = [
	{ file: "cirth.css", scoped: false },
	{ file: "cirth.scoped.css", scoped: true },
].map((build) => ({ ...build, css: read(build.file) }));

/**
 * @param {import("@playwright/test").Page} page
 * @param {{ css: string, scoped: boolean }} build
 * @param {string} body
 * @param {string} [dir]
 */
const render = (page, build, body, dir = "ltr") =>
	setContent(
		page,
		`<html lang="en" dir="${dir}"><head><title>Card links</title><style>${build.css}</style></head><body>${build.scoped ? '<div class="cirth">' : ""}<main class="container">${body}</main>${build.scoped ? "</div>" : ""}<p id="dest">Destination</p></body></html>`,
	);

const markup = `
	<div><a class="card" href="#dest" id="standalone"><h3 id="title">Get started</h3><p id="text">Load Cirth and check your first page. <del id="deleted">Old step</del></p><span id="cta">Learn more <span aria-hidden="true">→</span></span></a></div>
	<div class="grid"><a class="card" href="#dest" id="in-grid"><h3>In a grid</h3><p>Grid item.</p></a><article id="passive"><h3>Passive</h3><p>Text with an <a href="#dest" id="inline">inline link</a>.</p></article></div>
	<a class="card" id="no-href"><h3>No destination</h3></a>
	<article id="reference"><h3>Reference</h3><p>Body text.</p></article>`;

/** @param {string} id */
const look = (id) => {
	const node = /** @type {HTMLElement} */ (document.getElementById(id));
	const style = getComputedStyle(node);
	return {
		display: style.display,
		decoration: style.textDecorationLine,
		color: style.color,
		background: style.backgroundColor,
		border: style.borderTopColor,
		padding: style.paddingTop,
		radius: style.borderTopLeftRadius,
		outline: style.outlineStyle,
		outlineWidth: Number.parseFloat(style.outlineWidth),
		transform: style.transform,
		translate: style.translate,
	};
};

for (const build of builds) {
	test.describe(build.file, () => {
		test("a card link is a block card with the card's surface and ink, standalone or in a grid", async ({ page }) => {
			await render(page, build, markup);
			const [card, grid, reference] = await Promise.all(["standalone", "in-grid", "reference"].map((id) => page.evaluate(look, id)));
			expect(card.display).toBe("block");
			expect(grid.display).toBe("block");
			for (const key of /** @type {const} */ (["background", "border", "padding", "radius", "color"])) {
				expect(card[key], key).toBe(reference[key]);
			}
			expect(card.decoration).toBe("none");
			const ink = await page.evaluate(() => ["title", "text", "cta"].map((id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id))).color));
			const referenceInk = await page.evaluate(() => [getComputedStyle(/** @type {Element} */ (document.querySelector("#reference h3"))).color, getComputedStyle(/** @type {Element} */ (document.querySelector("#reference p"))).color]);
			expect(ink[0]).toBe(referenceInk[0]);
			expect(ink[1]).toBe(referenceInk[1]);
			expect(ink[2]).toBe(referenceInk[1]);
		});

		test("hover and press answer on the edge and surface, never with an underline or the accent", async ({ page }) => {
			await page.emulateMedia({ reducedMotion: "no-preference" });
			await render(page, build, markup);
			const rest = await page.evaluate(look, "standalone");
			await page.locator("#standalone").hover();
			await page.waitForTimeout(400);
			const hover = await page.evaluate(look, "standalone");
			expect(hover.decoration).toBe("none");
			expect(hover.color).toBe(rest.color);
			expect(hover.border).not.toBe(rest.border);
			expect(await page.locator("#title").evaluate((node) => getComputedStyle(node).color)).toBe(
				await page.locator("#reference h3").evaluate((node) => getComputedStyle(node).color),
			);
			await page.mouse.down();
			// It lands in the press duration, as a button does.
			expect(await page.locator("#standalone").evaluate((node) => {
				const style = getComputedStyle(node);
				const properties = style.transitionProperty.split(", ");
				return style.transitionDuration.split(", ")[properties.indexOf("translate")];
			})).toBe("0.09s");
			await page.waitForTimeout(400);
			const pressed = await page.evaluate(look, "standalone");
			await page.mouse.up();
			expect(pressed.decoration).toBe("none");
			// The press offset, on translate (specs/motion-system.md).
			expect(pressed.translate).toBe("0px 0.5px");
			expect(await page.locator("#deleted").evaluate((node) => getComputedStyle(node).textDecorationLine)).toBe("line-through");
		});

		test("focus is an outline at once; a passive card and a card without href stay passive", async ({ page, browserName }) => {
			await render(page, build, markup);
			await page.locator("#dest").evaluate((node) => node.setAttribute("tabindex", "-1"));
			// Default Safari leaves links out of Tab; Option+Tab reaches them.
			await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
			await expect(page.locator("#standalone")).toBeFocused();
			const focused = await page.evaluate(look, "standalone");
			expect(focused.outline).toBe("solid");
			expect(focused.outlineWidth).toBeGreaterThan(0);
			expect(await page.locator("#standalone").evaluate((node) => getComputedStyle(node).transitionProperty)).not.toMatch(/outline|all/);

			const passive = await page.evaluate(look, "passive");
			await page.locator("#passive").hover();
			expect(await page.evaluate(look, "passive")).toEqual(passive);
			const empty = await page.evaluate(look, "no-href");
			await page.locator("#no-href").hover();
			expect((await page.evaluate(look, "no-href")).border).toBe(empty.border);
		});

		test("it stays one link: role, name from its content, Enter navigates", async ({ page }) => {
			await render(page, build, markup);
			const link = page.getByRole("link", { name: /Get started/ });
			await expect(link).toHaveCount(1);
			await expect(link).toHaveAttribute("href", "#dest");
			await link.focus();
			await page.keyboard.press("Enter");
			await expect.poll(() => page.evaluate(() => location.hash)).toBe("#dest");
		});
	});
}

// Every rule that styles a link in a context leaves a card link alone
// (src/_config.scss, $link-exclusions): it keeps the card's box, edge and
// ink, never a nav entry's margins, edge or padding, a notice's link
// colour, or a line of actions' link height.
test("in a nav, a navbar, a stacked nav, a line of actions, a notice and a card footer it keeps the card's box", async ({ page }) => {
	const card = (/** @type {string} */ id) => `<a class="card" href="#dest" data-context="${id}"><h3>${id}</h3><p>Text.</p></a>`;
	await render(
		page,
		builds[0],
		`<div>${card("plain")}</div>
		<nav><ul><li>${card("nav")}</li></ul></nav>
		<header><nav><ul><li>${card("navbar")}</li></ul></nav></header>
		<aside><nav><ul><li>${card("stacked")}</li></ul></nav></aside>
		<div class="actions">${card("actions")}<button>Beside</button></div>
		<div class="notice error"><p>Notice.</p>${card("notice")}</div>
		<article><p>Body</p><footer>${card("footer")}</footer></article>`,
	);
	const rows = await page.locator("[data-context]").evaluateAll((links) =>
		links.map((link) => {
			const style = getComputedStyle(link);
			return {
				context: link.getAttribute("data-context"),
				box: [style.paddingTop, style.paddingInlineStart, style.borderTopWidth, style.borderBottomWidth, style.borderInlineStartWidth, style.borderTopLeftRadius, style.marginInlineStart, style.marginInlineEnd].join(" "),
				// A nav entry's link pulls itself out by negative block margins;
				// elsewhere a block margin is the container's flow, not a link's.
				blockMargin: style.marginTop,
				// Not a line of actions' text link, held to a control's height.
				minimum: style.minBlockSize,
				decoration: style.textDecorationLine,
				edge: style.borderTopColor,
				ink: getComputedStyle(/** @type {Element} */ (link.querySelector("p"))).color,
			};
		}),
	);
	const plain = rows.find((row) => row.context === "plain");
	for (const row of rows) {
		expect(row.box, `${row.context}: box`).toBe(plain?.box);
		expect(row.decoration, `${row.context}: decoration`).toBe("none");
		expect(row.edge, `${row.context}: edge`).toBe(plain?.edge);
		expect(Number.parseFloat(row.minimum) || 0, `${row.context}: minimum height`).toBeLessThan(44);
		if (["nav", "navbar", "stacked"].includes(row.context ?? "")) expect(row.blockMargin, `${row.context}: block margin`).toBe("0px");
	}
	// In a notice the card keeps its ink, not the notice's link colour.
	expect(rows.find((row) => row.context === "notice")?.ink).toBe(plain?.ink);
});

test("on paper it keeps its address after it, as a destination", async ({ page }) => {
	await render(page, builds[0], '<a class="card" href="https://example.com/guide" id="printed"><h3>Guide</h3><p>Text.</p></a>');
	await page.emulateMedia({ media: "print" });
	const after = await page.locator("#printed").evaluate((node) => getComputedStyle(node, "::after").content);
	expect(after).toMatch(/example\.com\/guide|attr\(href\)/);
});

// :visited cannot be read back from a page (link-visited.spec.js), so the
// built rule is read: it leaves card links and button links out.
test("the visited recolour leaves card links and button links out", async () => {
	const css = read("cirth.css");
	const visited = css.split("}").find((block) => block.includes(":visited") && block.includes("--cirth-link-visited-color"));
	expect(visited).toBeTruthy();
	expect(visited).toContain("a[href].card");
	expect(visited).toContain("a[href], summary).button");
});

test("reduced motion: no press movement, only the edge and surface", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await render(page, builds[0], markup);
	await page.locator("#standalone").hover();
	await page.mouse.down();
	await page.waitForTimeout(200);
	const pressed = await page.evaluate(look, "standalone");
	await page.mouse.up();
	expect(pressed.transform).toBe("none");
	expect(pressed.translate).toBe("none");
});

test.describe("forced-colors: active", () => {
	test.use({ contextOptions: { forcedColors: "active" } });

	test("the edge is the link colour at rest and under the pointer", async ({ page, browserName }) => {
		test.skip(browserName === "webkit", "WebKit does not emulate forced colours");
		await render(page, builds[0], markup);
		const edge = () => page.locator("#standalone").evaluate((card) => getComputedStyle(card).borderTopColor);
		const link = await page.locator("#inline").evaluate((anchor) => getComputedStyle(anchor).color);
		expect(await edge()).toBe(link);
		await page.locator("#standalone").hover();
		expect(await edge()).toBe(link);
	});
});

test("classless builds have no .card: the link stays a text link", async ({ page }) => {
	for (const file of ["cirth.classless.css", "cirth.classless.scoped.css"]) {
		await render(page, { css: read(file), scoped: file.includes("scoped") }, markup);
		const card = await page.evaluate(look, "standalone");
		expect(card.padding, file).toBe("0px");
		expect(card.display, file).toBe("inline");
		expect(await page.locator("#standalone").evaluate((node) => getComputedStyle(node).borderTopStyle), file).toBe("none");
	}
});
