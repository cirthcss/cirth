const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { listPresetNames } = require("../scripts/lib/presets");
const { setContent } = require("./helpers/render");

// A quiet button's label reads 4.5:1 in every state it can be in, on every
// surface a control sits on (specs/accent-text-contrast.md, revision
// 2026-11-12). The states are reached with the pointer and the keyboard,
// not with the attribute the stylesheet shares with them, and the colours
// compared are the ones painted: the label over the control's background,
// its hover wash and the pressed wash, over every ancestor's background.
// The default dark outline read 3.97:1 on hover over a success notice and
// 3.84:1 in a dialog before its active text role took a floor.

const projectRoot = path.join(__dirname, "..");

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(projectRoot, file);
	if (!fs.existsSync(stylesheet)) throw new Error(`control-text-contrast.spec: ${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("dist/cirth.css");
const themes = [
	{ name: "default", css: "" },
	{ name: "probe", css: ":root { --cirth-primary: light-dark(oklch(50% 0.09 200deg), oklch(72% 0.1 200deg)); }" },
	...listPresetNames().map((name) => ({ name, css: read(`dist/presets/${name}.css`) })),
];

// The quiet variants, and a link styled as one, whose labels take the
// accent's active text role or a family's own; the filled ones paint their
// own fill and are held by specs/fill-labels.md.
const controls = [
	["ghost", "button", "ghost"],
	["ghost secondary", "button", "ghost secondary"],
	["ghost contrast", "button", "ghost contrast"],
	["ghost danger", "button", "ghost danger"],
	["link as ghost", "a", "ghost"],
	["link", "a", ""],
];

/** @param {string} where */
const row = (where) =>
	controls
		.map(([name, tag, cls]) => {
			const attributes = tag === "a" ? `href="#"${cls ? ' role="button"' : ""}` : 'type="button"';
			return `<${tag} class="${cls}" ${attributes} data-control="${name}" data-where="${where}">Open settings</${tag}>`;
		})
		.join(" ");

const families = ["success", "warning", "error"];
const surfaces = {
	canvas: `<p>${row("canvas")}</p>`,
	raised: `<article><p>${row("raised")}</p></article>`,
	band: `<article><p>A card</p><footer>${row("band")}</footer></article>`,
	// An application's recessed panel, declared as colors.md asks of any
	// container that paints a level of its own.
	recessed: `<div style="--cirth-surface: var(--cirth-surface-recessed); background-color: var(--cirth-surface-recessed)"><p>${row("recessed")}</p></div>`,
	"neutral notice": `<div class="notice"><p>${row("neutral notice")}</p></div>`,
	...Object.fromEntries(families.map((family) => [`${family} notice`, `<div class="notice ${family}"><p>${row(`${family} notice`)}</p></div>`])),
	dialog: `<dialog data-open="dialog"><article><p>${row("dialog")}</p>${families
		.map((family) => `<div class="notice ${family}"><p>${row(`${family} notice in a dialog`)}</p></div>`)
		.join("")}</article></dialog>`,
	popover: `<div popover data-open="popover"><p>${row("popover")}</p></div>`,
};

const markup = `<main class="container">${Object.values(surfaces).join("")}</main>`;

// Installed in the page: the painted label and the painted ground behind it.
const install = () => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 1;
	const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));
	/** @param {string} color @returns {number[]} */
	const rgba = (color) => {
		context.clearRect(0, 0, 1, 1);
		// A sentinel first: a colour the canvas cannot parse leaves it, and
		// would be measured as black, inflating a dark scheme's ratios.
		context.fillStyle = "#010203";
		context.fillStyle = color;
		if (context.fillStyle === "#010203" && !/^(#010203|rgb\(1, 2, 3\))$/.test(color)) throw new Error(`unparsed colour: ${color}`);
		context.fillRect(0, 0, 1, 1);
		const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
		return [r, g, b, a / 255];
	};
	/** @param {number[]} top @param {number[]} under */
	const over = (top, under) => {
		const alpha = top[3] + under[3] * (1 - top[3]);
		return [0, 1, 2].map((i) => (top[i] * top[3] + under[i] * under[3] * (1 - top[3])) / (alpha || 1)).concat(alpha);
	};
	/** @param {Element} element: its background, then a flat wash painted as a gradient over it */
	const ground = (element) => {
		const chain = [];
		for (let node = /** @type {Element | null} */ (element); node; node = node.parentElement) chain.unshift(node);
		return chain.reduce(
			(below, node) => {
				const style = getComputedStyle(node);
				const painted = over(rgba(style.backgroundColor), below);
				const wash = /linear-gradient\((rgba?\([^)]*\))/.exec(style.backgroundImage);
				return wash ? over(rgba(wash[1]), painted) : painted;
			},
			[255, 255, 255, 1],
		);
	};
	/** @param {number[]} color */
	const luminance = (color) =>
		color
			.slice(0, 3)
			.map((v) => v / 255)
			.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
			.reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
	/** @type {any} */ (window).labelContrast = (/** @type {Element} */ element) => {
		const back = ground(element);
		const text = over(rgba(getComputedStyle(element).color), back).map(Math.round);
		const [high, low] = [luminance(text), luminance(back.map(Math.round))].sort((a, b) => b - a);
		return (high + 0.05) / (low + 0.05);
	};
};

/** @param {import("@playwright/test").Locator} control */
const settled = (control) =>
	control.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished.catch(() => null))));

/** @param {import("@playwright/test").Locator} control @returns {Promise<number>} */
const measure = (control) => control.evaluate((element) => /** @type {any} */ (window).labelContrast(element));

/** @param {import("@playwright/test").Page} page */
const reportsPreference = async (page) => {
	await page.emulateMedia({ contrast: "more" });
	await setContent(page, '<style>#s{color:rgb(255,0,0)}@media (prefers-contrast: more){#s{color:rgb(0,255,0)}}</style><p id="s">s</p>');
	return page.locator("#s").evaluate((element) => getComputedStyle(element).color === "rgb(0, 255, 0)");
};

for (const theme of themes) {
	for (const scheme of /** @type {const} */ (["light", "dark"])) {
		for (const more of [false, true]) {
			test(`${theme.name}, ${scheme}${more ? ", more" : ""}: a quiet control's label reads 4.5:1 at rest, on hover, pressed and focused, on every surface`, async ({
				page,
			}) => {
				test.slow();
				if (more) test.skip(!(await reportsPreference(page)), "this engine does not expose prefers-contrast to automation");
				await page.emulateMedia({ colorScheme: scheme, contrast: more ? "more" : "no-preference" });
				await setContent(page, `<html lang="en"><head><title>Controls</title><style>${css}</style><style>${theme.css}</style></head><body>${markup}</body></html>`);
				await page.evaluate(install);
				const failures = [];
				for (const where of Object.keys(surfaces)) {
					const host = where.endsWith("in a dialog") ? "dialog" : where;
					if (host === "dialog") await page.locator("[data-open=dialog]").evaluate((dialog) => /** @type {HTMLDialogElement} */ (dialog).showModal());
					if (host === "popover") await page.locator("[data-open=popover]").evaluate((popover) => /** @type {HTMLElement} */ (popover).showPopover());
					const wheres = where === "dialog" ? ["dialog", ...families.map((family) => `${family} notice in a dialog`)] : [where];
					for (const place of wheres) {
						for (const [name] of controls) {
							const control = page.locator(`[data-where="${place}"][data-control="${name}"]`);
							await page.mouse.move(0, 0);
							await control.evaluate((element) => /** @type {HTMLElement} */ (element).blur());
							await settled(control);
							/** @type {Record<string, number>} */
							const states = { rest: await measure(control) };
							await control.hover();
							await settled(control);
							states.hover = await measure(control);
							await page.mouse.down();
							await settled(control);
							states.pressed = await measure(control);
							await page.mouse.up();
							await page.mouse.move(0, 0);
							await control.focus();
							await settled(control);
							states.focused = await measure(control);
							await control.evaluate((element) => /** @type {HTMLElement} */ (element).blur());
							for (const [state, ratio] of Object.entries(states)) {
								if (ratio < 4.5) failures.push(`${name} ${state} on ${place}: ${ratio.toFixed(3)}:1`);
							}
						}
					}
					if (host === "dialog") await page.locator("[data-open=dialog]").evaluate((dialog) => /** @type {HTMLDialogElement} */ (dialog).close());
					if (host === "popover") await page.locator("[data-open=popover]").evaluate((popover) => /** @type {HTMLElement} */ (popover).hidePopover());
				}
				expect(failures, failures.join("\n")).toEqual([]);
			});
		}
	}
}

// The accents that broke a lightness cap on the text role
// (tests/surface-depth.spec.js) and a few dull and light ones, on the
// surfaces where a wash moves the ground furthest toward the label.
const hardAccents = [
	"oklch(0.8 0.268 143)",
	"oklch(0.75 0.2 160)",
	"oklch(0.7 0.17 200)",
	"oklch(0.6 0.169 144)",
	"oklch(0.9 0.19 110)",
	"oklch(0.52 0.05 255)",
	"oklch(0.25 0.28 30)",
	"oklch(0.35 0.25 264)",
	"oklch(0.72 0.3 330)",
	"oklch(0.62 0.25 29)",
	"oklch(0.55 0.02 90)",
];
const hardSurfaces = ["canvas", "recessed", "success notice", "error notice", "popover", "dialog"];

for (const scheme of /** @type {const} */ (["light", "dark"])) {
	for (const more of [false, true]) {
		test(`${scheme}${more ? ", more" : ""}: the ghost label reads 4.5:1 on hover and pressed for any accent`, async ({ page }) => {
			test.slow();
			if (more) test.skip(!(await reportsPreference(page)), "this engine does not expose prefers-contrast to automation");
			await page.emulateMedia({ colorScheme: scheme, contrast: more ? "more" : "no-preference" });
			const failures = [];
			for (const accent of hardAccents) {
				await setContent(page, `<html lang="en"><head><title>Controls</title><style>${css}</style><style>:root { --cirth-primary: ${accent}; }</style></head><body>${markup}</body></html>`);
				await page.evaluate(install);
				for (const where of hardSurfaces) {
					if (where === "dialog") await page.locator("[data-open=dialog]").evaluate((dialog) => /** @type {HTMLDialogElement} */ (dialog).showModal());
					if (where === "popover") await page.locator("[data-open=popover]").evaluate((popover) => /** @type {HTMLElement} */ (popover).showPopover());
					const places = where === "dialog" ? ["dialog", ...families.map((family) => `${family} notice in a dialog`)] : [where];
					for (const place of places) {
						for (const name of ["ghost"]) {
							const control = page.locator(`[data-where="${place}"][data-control="${name}"]`);
							await control.hover();
							await settled(control);
							const hover = await measure(control);
							await page.mouse.down();
							await settled(control);
							const pressed = await measure(control);
							await page.mouse.up();
							await page.mouse.move(0, 0);
							for (const [state, ratio] of Object.entries({ hover, pressed })) {
								if (ratio < 4.5) failures.push(`${accent} ${name} ${state} on ${place}: ${ratio.toFixed(3)}:1`);
							}
						}
					}
					if (where === "dialog") await page.locator("[data-open=dialog]").evaluate((dialog) => /** @type {HTMLDialogElement} */ (dialog).close());
					if (where === "popover") await page.locator("[data-open=popover]").evaluate((popover) => /** @type {HTMLElement} */ (popover).hidePopover());
				}
			}
			expect(failures, failures.join("\n")).toEqual([]);
		});
	}
}

// The scoped build paints the same active text inside .cirth and nothing
// outside it; the classless build has no quiet variants, and its links take
// the same role on hover.
for (const scheme of /** @type {const} */ (["light", "dark"])) {
	test(`${scheme}: the scoped build's ghost reads 4.5:1 on hover inside .cirth and leaves a control outside it alone`, async ({ page }) => {
		await page.emulateMedia({ colorScheme: scheme });
		await setContent(
			page,
			`<html lang="en"><head><title>Scoped</title><style>${read("dist/cirth.scoped.css")}</style></head><body><div class="cirth"><dialog id="d"><article><div class="notice success"><p><button type="button" class="ghost" id="inside">Open settings</button></p></div></article></dialog></div><p><button type="button" class="ghost" id="outside">Outside</button> <a href="#" id="outside-link">Outside</a></p></body></html>`,
		);
		await page.evaluate(install);
		await page.locator("#d").evaluate((dialog) => /** @type {HTMLDialogElement} */ (dialog).showModal());
		const inside = page.locator("#inside");
		await inside.hover();
		await settled(inside);
		expect(await measure(inside)).toBeGreaterThanOrEqual(4.5);
		await page.locator("#d").evaluate((dialog) => /** @type {HTMLDialogElement} */ (dialog).close());
		for (const id of ["outside", "outside-link"]) {
			const outside = page.locator(`#${id}`);
			await outside.hover();
			expect(await outside.evaluate((element) => getComputedStyle(element).getPropertyValue("--cirth-primary-active"))).toBe("");
		}
	});

	test(`${scheme}: the classless build's links read 4.5:1 on hover in a dialog`, async ({ page }) => {
		await page.emulateMedia({ colorScheme: scheme });
		await setContent(
			page,
			`<html lang="en"><head><title>Classless</title><style>${read("dist/cirth.classless.css")}</style></head><body><main><dialog id="d"><article><p><a href="#" id="link">Read the plan</a></p></article></dialog></main></body></html>`,
		);
		await page.evaluate(install);
		await page.locator("#d").evaluate((dialog) => /** @type {HTMLDialogElement} */ (dialog).showModal());
		const link = page.locator("#link");
		await link.hover();
		await settled(link);
		expect(await measure(link)).toBeGreaterThanOrEqual(4.5);
	});
}

// The case the audit of 2026-11-12 reproduced, with the transitions as they
// run: the shipped notice fixture's success outline in the default dark
// theme, hovered with the pointer and read once its transition has ended.
test.describe("with motion", () => {
	test.use({ contextOptions: { reducedMotion: "no-preference" } });

	test("the default dark ghost on a success notice reads 4.5:1 once its hover transition ends", async ({ page }) => {
		await page.emulateMedia({ colorScheme: "dark" });
		await setContent(
			page,
			`<html lang="en"><head><title>Notice</title><style>${css}</style></head><body><main class="container"><div class="notice success" id="n-success"><h3>Project created</h3><p>Invite your team from its settings.</p><div class="actions"><a href="#" role="button" class="ghost">Open settings</a><a href="#">Later</a></div></div></main></body></html>`,
		);
		await page.evaluate(install);
		const control = page.locator("#n-success .ghost");
		expect(await control.evaluate((element) => getComputedStyle(element).transitionDuration)).not.toMatch(/^0s(, 0s)*$/);
		await control.hover();
		await settled(control);
		const hovered = await measure(control);
		expect(hovered, `hovered label ${hovered.toFixed(3)}:1`).toBeGreaterThanOrEqual(4.5);
	});
});

// G-08: inline code inside filled controls, achromatic danger buttons and
// Default resting track/segmented edges maintain WCAG contrast floors.
for (const scheme of /** @type {const} */ (["light", "dark"])) {
	test(`G-08 (${scheme}): inline code in button and achromatic danger button clear 4.5:1`, async ({ page }) => {
		await page.emulateMedia({ colorScheme: scheme });
		await setContent(
			page,
			`<html lang="en" data-theme="${scheme}"><head><style>${css}</style><style>.achr { --cirth-primary: oklch(0.45 0 0); }</style></head><body>
				<main class="container">
					<button type="button">Run <code id="btn-code">npm test</code></button>
					<div class="achr"><button id="achr-danger" type="button" class="danger">Delete</button></div>
				</main>
			</body></html>`,
		);
		await page.evaluate(install);
		expect(await measure(page.locator("#btn-code")), "<code> in primary button >= 4.5:1").toBeGreaterThanOrEqual(4.5);
		expect(await measure(page.locator("#achr-danger")), "achromatic primary .danger >= 4.5:1").toBeGreaterThanOrEqual(4.5);
	});
}
