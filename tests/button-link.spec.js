const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { controlHeight } = require("./helpers/density");

// .button on a native link (specs/button-like-links.md): the button's
// presentation on an element that stays a link. It navigates with Enter,
// keeps Space and every link affordance the browser gives it, and is never
// disabled by a disabled attribute or a disabled fieldset. In every context
// that styles [role="button"] it takes the same place; classless builds
// have no such class.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`button-link.spec: dist/${file} not found: run \`npm run build\` first.`);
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
 * @param {string} [theme]
 */
const render = (page, build, body, theme = "light") =>
	setContent(
		page,
		`<html lang="en" data-theme="${theme}"><head><title>Button links</title><style>${build.css}</style></head><body>${build.scoped ? '<div class="cirth">' : ""}<main class="container">${body}</main>${build.scoped ? "</div>" : ""}<p id="dest">Destination</p></body></html>`,
	);

const compared = [
	"display",
	"padding-top",
	"padding-left",
	"margin-left",
	"margin-top",
	"min-block-size",
	"border-top-width",
	"border-top-color",
	"border-top-left-radius",
	"border-top-right-radius",
	"background-color",
	"color",
	"font-weight",
	"text-decoration-line",
	"text-align",
	"width",
	"cursor",
	"transform",
];

/** @param {string[]} names */
const pairs = (names) =>
	[...document.querySelectorAll("[data-pair]")].map((node) => {
		const style = getComputedStyle(node);
		return { pair: node.getAttribute("data-pair"), kind: node.getAttribute("data-kind"), style: Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)])) };
	});

// Each context once with the role and once with the class: the two must
// compute the same, since the role's styling is what the class reuses.
/** @param {string} id @param {string} attributes @param {string} label */
const both = (id, attributes, label) =>
	`<a href="#dest" role="button" ${attributes} data-pair="${id}" data-kind="role">${label}</a>` +
	`<a href="#dest" class="button ${attributes.match(/class="([^"]*)"/)?.[1] ?? ""}" ${attributes.replace(/class="[^"]*"/, "")} data-pair="${id}" data-kind="class">${label}</a>`;

const contexts = `
	<p>${both("plain", "", "Create a project")}</p>
	${["secondary", "contrast", "outline", "ghost", "danger", "outline secondary", "ghost contrast", "outline danger", "ghost danger"]
		.map((variant) => `<p>${both(variant, `class="${variant}"`, variant)}</p>`)
		.join("")}
	<p>${both("current", 'aria-current="page"', "Current")}</p>
	<p>${both("busy", 'aria-busy="true"', "Loading")}</p>
	<div class="actions">${both("actions", "", "In actions")}</div>
	${["role", "class"].map((kind) => `<div class="group">${kind === "role" ? `<button>Before</button><a href="#dest" role="button" data-pair="group" data-kind="role">In a group</a>` : `<button>Before</button><a href="#dest" class="button" data-pair="group" data-kind="class">In a group</a>`}<button>After</button></div>`).join("")}
	<nav><ul><li>${both("nav", "", "In a nav")}</li></ul></nav>
	<aside><nav><ul><li>${both("stacked", "", "Stacked")}</li></ul></nav></aside>
	<article><p>Body</p><footer>${both("card-footer", "", "Card footer")}</footer></article>
	<div class="notice error"><p>${both("notice", "", "In a notice")}</p></div>
	${["role", "class"].map((kind) => `<div><p>Introduction</p>${kind === "role" ? '<a href="#dest" role="button" data-pair="flow" data-kind="role">After a paragraph</a>' : '<a href="#dest" class="button" data-pair="flow" data-kind="class">After a paragraph</a>'}</div>`).join("")}
	${["role", "class"].map((kind) => `<header><nav><ul><li>${kind === "role" ? '<a href="#dest" role="button" data-pair="navbar" data-kind="role">Sign in</a>' : '<a href="#dest" class="button" data-pair="navbar" data-kind="class">Sign in</a>'}</li></ul></nav></header>`).join("")}
	<dialog open><article><header><h2>Dialog</h2></header><p>Body</p><footer>${both("dialog-footer", "", "Dialog action")}</footer></article></dialog>`;

for (const build of builds) {
	test.describe(build.file, () => {
		for (const theme of ["light", "dark"]) test(`a .button link computes as a role=button link in every context, ${theme}`, async ({ page }) => {
			await render(page, build, contexts, theme);
			const rows = await page.evaluate(pairs, compared);
			for (const pair of new Set(rows.map((row) => row.pair))) {
				const role = rows.find((row) => row.pair === pair && row.kind === "role");
				const link = rows.find((row) => row.pair === pair && row.kind === "class");
				expect.soft(link?.style, `${pair}: class against role`).toEqual(role?.style);
			}
			const plain = rows.find((row) => row.pair === "plain" && row.kind === "class");
			expect(plain?.style["text-decoration-line"]).toBe("none");
			expect(Number.parseFloat(plain?.style["min-block-size"] ?? "0")).toBeGreaterThanOrEqual(controlHeight);
		});

		test("the busy spinner and the focus ring follow the button", async ({ page, browserName }) => {
			await render(page, build, contexts);
			const spinner = await page.locator('[data-pair="busy"][data-kind="class"]').evaluate((node) => getComputedStyle(node, "::before").maskImage);
			expect(spinner).toContain("url(");
			await page.locator('[data-pair="plain"][data-kind="class"]').focus();
			// Default Safari leaves links out of Tab; Option+Tab reaches them.
			const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
			await page.keyboard.press(`Shift+${tab}`);
			await page.keyboard.press(tab);
			const ring = await page.locator('[data-pair="plain"][data-kind="class"]').evaluate((node) => {
				const style = getComputedStyle(node);
				return { style: style.outlineStyle, width: Number.parseFloat(style.outlineWidth), offset: Number.parseFloat(style.outlineOffset) };
			});
			expect(ring.style).toBe("solid");
			expect(ring.width).toBeGreaterThan(0);
			expect(ring.offset).toBeGreaterThan(0);
		});
	});
}

test.describe("a link stays a link", () => {
	const build = builds[0];

	test("role link, name and href; Enter navigates, Space does not activate it", async ({ page }) => {
		await render(page, build, '<p><a class="button" href="#dest" id="go">Create a project</a></p>');
		const link = page.getByRole("link", { name: "Create a project" });
		await expect(link).toHaveAttribute("href", "#dest");
		await expect(page.getByRole("button")).toHaveCount(0);

		await link.focus();
		await page.keyboard.press("Space");
		expect(await page.evaluate(() => location.hash)).toBe("");
		await link.focus();
		await page.keyboard.press("Enter");
		await expect.poll(() => page.evaluate(() => location.hash)).toBe("#dest");
	});

	test("disabled is not a link state: neither the attribute nor a disabled fieldset stops it", async ({ page }) => {
		await render(
			page,
			build,
			`<fieldset disabled><legend>Locked</legend><a class="button" href="#dest" id="in-fieldset">Read the policy</a></fieldset>
			<p><a class="button" href="#dest" disabled id="with-attribute">With the attribute</a> <button id="native" disabled>Native</button></p>`,
		);
		const states = await page.evaluate(() =>
			["in-fieldset", "with-attribute", "native"].map((id) => {
				const style = getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
				return { id, events: style.pointerEvents, background: style.backgroundColor };
			}),
		);
		const native = states.find((state) => state.id === "native");
		for (const state of states.filter((item) => item.id !== "native")) {
			expect(state.events, state.id).toBe("auto");
			expect(state.background, state.id).not.toBe(native?.background);
		}
		await page.locator("#in-fieldset").click();
		await expect.poll(() => page.evaluate(() => location.hash)).toBe("#dest");
	});

	test("only a link with href takes the presentation", async ({ page }) => {
		await render(page, build, '<p><a class="button" id="no-href">Placeholder</a> <a href="#dest" id="plain">Plain link</a> <span class="button" id="span">Span</span></p>');
		const paddings = await page.evaluate(() =>
			["no-href", "plain", "span"].map((id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id))).paddingLeft),
		);
		expect(paddings).toEqual(["0px", "0px", "0px"]);
	});

	// specs/motion-system.md: the press lands --cirth-control-press-offset
	// below the rest, on translate.
	test("the press lands below its rest only when motion is allowed, and never on aria-disabled", async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "no-preference" });
		await render(page, build, '<p><a class="button" href="#dest" id="press">Press</a> <a class="button" href="#dest" aria-disabled="true" id="inert">Unavailable</a></p>');
		for (const [id, moves] of [["press", true], ["inert", false]]) {
			const box = /** @type {{ x: number, y: number, width: number, height: number }} */ (await page.locator(`#${id}`).boundingBox());
			await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
			await page.mouse.down();
			await page.waitForTimeout(300);
			const translate = await page.locator(`#${id}`).evaluate((node) => getComputedStyle(node).translate);
			await page.mouse.up();
			expect(translate).toBe(moves ? "0px 0.5px" : "none");
		}
	});

	test("on paper it prints as an outlined label, without its address after it", async ({ page }) => {
		await render(page, build, '<p><a class="button" href="https://example.com/start" id="print">Start</a> <a href="https://example.com/doc" id="text-link">Docs</a></p>');
		await page.emulateMedia({ media: "print" });
		const printed = await page.evaluate(() => {
			const button = /** @type {Element} */ (document.getElementById("print"));
			const link = /** @type {Element} */ (document.getElementById("text-link"));
			return {
				after: getComputedStyle(button, "::after").content,
				linkAfter: getComputedStyle(link, "::after").content,
				background: getComputedStyle(button).backgroundImage + getComputedStyle(button).backgroundColor,
			};
		});
		expect(printed.after).toBe("none");
		// Firefox reports the declared attr(href), the others its value.
		expect(printed.linkAfter).toMatch(/example\.com\/doc|attr\(href\)/);
		expect(printed.background).toBe("nonergba(0, 0, 0, 0)");
	});
});

test("classless builds have no .button: the link keeps the link's presentation", async ({ page }) => {
	for (const file of ["cirth.classless.css", "cirth.classless.scoped.css"]) {
		const build = { css: read(file), scoped: file.includes("scoped") };
		await render(page, build, '<p><a class="button" href="#dest" id="link">Create</a> <a href="#dest" id="plain">Plain</a></p>');
		const styles = await page.evaluate(() =>
			["link", "plain"].map((id) => {
				const style = getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
				return [style.paddingLeft, style.backgroundColor, style.color];
			}),
		);
		expect(styles[0], file).toEqual(styles[1]);
	}
});
