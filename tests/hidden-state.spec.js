const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// The hidden attribute (specs/native-hidden-state.md). An element in the
// ordinary hidden state renders nothing and takes no focus, whatever display
// a Cirth component, control or layout gives it; hidden="until-found" keeps
// the browser's own path, in any letter case. An unlayered author rule still
// wins over every rule in Cirth's layer.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`hidden-state.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const builds = [
	{ file: "cirth.css", classes: true, scoped: false },
	{ file: "cirth.scoped.css", classes: true, scoped: true },
	{ file: "cirth.classless.css", classes: false, scoped: false },
	{ file: "cirth.classless.scoped.css", classes: false, scoped: true },
].map((build) => ({ ...build, css: read(build.file) }));

// Every case that sets display in Cirth on an element a page may hide, by
// responsibility. A case marked `classes` exists only where its class does.
const cases = [
	// Components and their parts
	{ id: "badge", html: '<span class="badge">Hidden status</span>', classes: true },
	{ id: "notice", html: '<div class="notice"><p>Hidden notice</p></div>', classes: true },
	{ id: "card-class", html: '<section class="card">Hidden card</section>', classes: true },
	{ id: "article", html: "<article>Hidden article</article>" },
	{ id: "nav", html: '<nav><ul><li><a href="#t">Hidden nav</a></li></ul></nav>' },
	{ id: "nav-list", html: '<nav><ul hidden data-case="nav-list"><li><a href="#t">Hidden list</a></li></ul></nav>', self: true },
	{ id: "progress", html: "<progress>Hidden</progress>" },
	{ id: "meter", html: '<meter value="0.5">Hidden</meter>' },
	{ id: "popover-open", html: '<div popover="auto">Hidden popover</div>', open: true },
	{ id: "dropdown", html: '<details class="dropdown"><summary>Menu</summary><ul><li><a href="#t">A</a></li></ul></details>', classes: true },
	// Form controls
	{ id: "checkbox", html: '<input type="checkbox" aria-label="Hidden">' },
	{ id: "radio", html: '<input type="radio" aria-label="Hidden">' },
	{ id: "switch", html: '<input type="checkbox" role="switch" aria-label="Hidden">' },
	{ id: "text", html: '<input type="text" aria-label="Hidden">' },
	{ id: "select", html: '<select aria-label="Hidden"><option>Hidden</option></select>' },
	{ id: "textarea", html: '<textarea aria-label="Hidden">Hidden</textarea>' },
	{ id: "segmented", html: '<fieldset class="segmented"><legend>Hidden</legend><label><input type="radio" name="hidden-plan"> One</label></fieldset>', classes: true },
	{ id: "segmented-option", html: '<fieldset class="segmented"><legend>Plan</legend><label><input type="radio" name="plan-option"> Shown</label><label hidden data-case="segmented-option"><input type="radio" name="plan-option"> Hidden</label></fieldset>', classes: true, self: true },
	{ id: "choice-label", html: '<p><input type="checkbox" id="hidden-choice" aria-label="Choice"><label for="hidden-choice" hidden data-case="choice-label">Hidden label</label></p>', self: true },
	// Commands
	{ id: "button", html: "<button>Hidden</button>" },
	{ id: "role-button", html: '<a href="#t" role="button">Hidden</a>' },
	{ id: "actions", html: '<div class="actions"><button>Hidden action</button></div>', classes: true },
	{ id: "actions-link", html: '<div class="actions"><button>Shown</button><a href="#t" hidden data-case="actions-link">Hidden link</a></div>', classes: true, self: true },
	// Rules that outweigh the line of actions' link rule, (0,1,1), and still
	// lose to the hidden state.
	{ id: "dropdown-link", html: '<details class="dropdown" open><summary>Menu</summary><ul><li class="actions"><a href="#t" hidden data-case="dropdown-link">Hidden item</a></li></ul></details>', classes: true, self: true },
	{ id: "dialog-close", html: '<dialog open><article><header><button class="close" hidden data-case="dialog-close" aria-label="Close"></button><h2>Dialog</h2></header><p>Body</p></article></dialog>', classes: true, self: true },
	{ id: "dialog-prev", html: '<dialog open><article><header><a href="#t" rel="prev" hidden data-case="dialog-prev" aria-label="Back"></a><h2>Dialog</h2></header><p>Body</p></article></dialog>', self: true },
	{ id: "group", html: '<div class="group"><button>A</button><button>B</button></div>', classes: true },
	{ id: "role-group", html: '<div role="group" aria-label="Hidden"><button>Hidden group</button></div>' },
	{ id: "role-search", html: '<form role="search"><input type="search" aria-label="Search"></form>' },
	{ id: "card-footer", html: '<article><p>Body</p><footer hidden data-case="card-footer"><button>Hidden</button></footer></article>', self: true },
	// Layout
	{ id: "grid", html: '<div class="grid">Hidden grid</div>', classes: true },
	{ id: "row", html: '<div class="row">Hidden row</div>', classes: true },
	{ id: "toolbar", html: '<div class="toolbar"><button>Hidden toolbar</button></div>', classes: true },
	{ id: "container", html: '<div class="container">Hidden container</div>', classes: true },
	{ id: "overflow", html: '<div class="overflow-auto">Hidden overflow</div>', classes: true },
	// Every value but until-found is the ordinary hidden state.
	{ id: "value-empty", html: '<div class="actions" hidden="" data-case="value-empty"><button>Empty value</button></div>', classes: true, self: true },
	{ id: "value-false", html: '<div role="search" hidden="false" data-case="value-false"><input type="search" aria-label="False value"></div>', self: true },
	// The retired reveal exception: hidden wins, no clipped box.
	{ id: "aria-hidden-false", html: '<div aria-hidden="false">Legacy reveal</div>' },
];

/** @param {{ classes: boolean }} build */
const fixture = (build) =>
	cases
		.filter((item) => !item.classes || build.classes)
		.map((item) => (item.self ? item.html : item.html.replace(/^<(\w+)/, `<$1 hidden data-case="${item.id}"`)))
		.join("\n");

/**
 * @param {import("@playwright/test").Page} page
 * @param {{ css: string, scoped: boolean }} build
 * @param {string} body
 * @param {string} [extra]
 */
const render = (page, build, body, extra = "") =>
	setContent(
		page,
		`<html lang="en"><head><title>Hidden</title><style>${build.css}</style>${extra}</head><body>${build.scoped ? `<div class="cirth">${body}</div>` : body}<p id="t">Target</p></body></html>`,
	);

for (const build of builds) {
	test.describe(build.file, () => {
		test("an ordinary hidden element renders no box, whatever Cirth lays it out as", async ({ page }) => {
			await render(page, build, fixture(build));
			await page.locator('[data-case="popover-open"]').evaluate((node) => {
				const popover = /** @type {HTMLElement} */ (node);
				popover.removeAttribute("hidden");
				popover.showPopover();
				popover.setAttribute("hidden", "");
			});
			const rendered = await page.locator("[data-case]").evaluateAll((nodes) =>
				nodes
					.filter((node) => node.getClientRects().length > 0 || getComputedStyle(node).display !== "none")
					.map((node) => `${node.getAttribute("data-case")}: ${getComputedStyle(node).display}`),
			);
			expect(rendered).toEqual([]);
		});

		// F2 (docs/application-first-fixes.md): the HTML rendering rules draw
		// a hidden embed at zero size instead of removing it, so Cirth's
		// presentation (a card's padding, border, shadow and flow margin)
		// must add nothing to the box the engine gives it. Firefox draws a
		// hidden embed with valid content at its own size; Cirth adds nothing
		// to that either.
		test("a hidden embed keeps the engine's own box, whatever class it carries", async ({ page }) => {
			const svg = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="red"/></svg>');
			const embed = `<p>Before</p><embed id="embed" hidden class="card" type="image/svg+xml" src="data:image/svg+xml,${svg}">`;
			const box = () =>
				page.locator("#embed").evaluate((node) => {
					const rect = node.getBoundingClientRect();
					const style = getComputedStyle(node);
					return {
						width: Math.round(rect.width),
						height: Math.round(rect.height),
						marginBlockStart: style.marginBlockStart,
						boxShadow: style.boxShadow,
					};
				});
			await setContent(page, `<html lang="en"><head><title>Native</title></head><body>${embed}</body></html>`);
			const native = await box();
			await render(page, build, embed);
			expect(await box()).toEqual({ ...native, marginBlockStart: "0px", boxShadow: "none" });
		});

		test("Tab passes over hidden controls and lands on the next rendered one", async ({ page, browserName }) => {
			const groups = build.classes ? '<div class="actions" hidden><button>Hidden action</button></div><div class="group" hidden><button>A</button></div>' : "";
			await render(
				page,
				build,
				`<button id="before">Before</button>
				<input type="checkbox" role="switch" hidden aria-label="Hidden switch">
				<input type="radio" hidden aria-label="Hidden radio">
				<div role="group" hidden aria-label="Hidden"><button>Hidden group</button></div>
				<form role="search" hidden><input type="search" aria-label="Hidden search"></form>
				${groups}
				<button id="after">After</button>`,
			);
			await page.locator("#before").focus();
			await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
			await expect(page.locator("#after")).toBeFocused();
		});

		test("removing hidden restores the component's own layout", async ({ page }) => {
			await render(page, build, fixture(build));
			const restored = await page.locator("[data-case]").evaluateAll((nodes) =>
				Object.fromEntries(
					nodes.map((node) => {
						node.removeAttribute("hidden");
						return [node.getAttribute("data-case"), getComputedStyle(node).display];
					}),
				),
			);
			expect(restored.switch).toBe("inline-block");
			expect(restored.radio).toBe("inline-grid");
			expect(restored["role-search"]).toBe("inline-flex");
			if (build.classes) {
				expect(restored.actions).toBe("flex");
				expect(restored["actions-link"]).toBe("flex");
				expect(restored.badge).toBe("inline-block");
				expect(restored.group).toBe("inline-flex");
				expect(restored.segmented).toBe("grid");
				expect(restored.grid).toBe("grid");
			} else {
				expect(restored["role-group"]).toBe("inline-flex");
			}
			expect(restored["aria-hidden-false"]).toBe("block");
		});
	});
}

test.describe("hidden until found", () => {
	const build = builds[0];

	for (const value of ["until-found", "UNTIL-FOUND", "Until-Found"]) {
		test(`hidden="${value}" keeps the browser's state: not forced to display none`, async ({ page }) => {
			await render(page, build, `<div hidden="${value}" id="found"><div class="actions"><a href="#t" id="inner">Inside</a></div></div>`);
			const state = await page.locator("#found").evaluate((node) => ({
				display: getComputedStyle(node).display,
				contentVisibility: getComputedStyle(node).contentVisibility,
				native: "onbeforematch" in node,
			}));
			expect(state.display).toBe("block");
			test.skip(!state.native, "this engine has no hidden=until-found");
			expect(state.contentVisibility).toBe("hidden");
			expect(await page.locator("#inner").evaluate((node) => node.checkVisibility())).toBe(false);
		});
	}

	test("on a component Cirth lays out, the box stays and its content is skipped, out of Tab", async ({ page, browserName }) => {
		await render(
			page,
			build,
			`<button id="before">Before</button><div class="actions" hidden="Until-Found" id="found"><a href="#t" id="inner">Inside</a><button>Inner</button></div><button id="after">After</button>`,
		);
		const state = await page.locator("#found").evaluate((node) => ({ display: getComputedStyle(node).display, native: "onbeforematch" in node }));
		expect(state.display).toBe("flex");
		test.skip(!state.native, "this engine has no hidden=until-found");
		expect(await page.locator("#inner").evaluate((node) => node.checkVisibility())).toBe(false);
		await page.locator("#before").focus();
		await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
		await expect(page.locator("#after")).toBeFocused();
	});

	test("a fragment inside it fires beforematch, reveals it, and restores layout and Tab", async ({ page, browserName }) => {
		await render(
			page,
			build,
			`<button id="before">Before</button><section hidden="UNTIL-FOUND" id="found"><div class="actions"><a href="#t" id="inner">Inside</a></div><h2 id="deep">Deep</h2></section>`,
		);
		const native = await page.locator("#found").evaluate((node) => "onbeforematch" in node);
		test.skip(!native, "this engine has no hidden=until-found");
		await page.evaluate(() => {
			const found = /** @type {HTMLElement} */ (document.getElementById("found"));
			found.addEventListener("beforematch", () => found.setAttribute("data-matched", ""), { once: true });
			location.hash = "#deep";
		});
		await expect(page.locator("#found")).toHaveAttribute("data-matched", "");
		await expect(page.locator("#found")).not.toHaveAttribute("hidden");
		expect(await page.locator("#inner").evaluate((node) => node.checkVisibility())).toBe(true);
		expect(await page.locator("#found .actions").evaluate((node) => getComputedStyle(node).display)).toBe("flex");
		await page.locator("#before").focus();
		await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
		await expect(page.locator("#inner")).toBeFocused();
	});
});

test.describe("boundaries", () => {
	test("an unlayered author rule still shows a hidden element it chooses to", async ({ page }) => {
		await render(page, builds[0], '<div class="actions author-shown" hidden id="shown"><button>Shown</button></div>', "<style>.author-shown { display: block; }</style>");
		expect(await page.locator("#shown").evaluate((node) => getComputedStyle(node).display)).toBe("block");
	});

	test("hidden stays hidden inside .no-cirth and on paper", async ({ page }) => {
		await render(
			page,
			builds[0],
			`<div class="no-cirth"><div class="actions" hidden data-case="excluded">Excluded</div></div>
			<div class="actions" hidden data-case="printed"><button>Not printed</button></div>
			<p class="print-only" hidden data-case="print-only">Print only, hidden</p>`,
		);
		await page.emulateMedia({ media: "print" });
		const rendered = await page.locator("[data-case]").evaluateAll((nodes) =>
			nodes.filter((node) => getComputedStyle(node).display !== "none").map((node) => node.getAttribute("data-case")),
		);
		expect(rendered).toEqual([]);
	});
});
