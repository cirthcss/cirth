const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// gh#51 — [data-tooltip] is gone and [popover] took its place.
//
// The old component failed WCAG 1.4.13 by construction: its message lived
// in generated content, so nothing could reference it and no engine had to
// expose it. Every assertion here is aimed at the properties that failure
// cost, and at the one guarantee CSS still owns: that an element carrying
// an attribute the browser might not know stays hidden rather than
// spilling its contents into the page.

const projectRoot = path.join(__dirname, "..");

const builds = [
	{ file: "dist/cirth.css", name: "default" },
	{ file: "dist/cirth.classless.css", name: "classless" },
	{ file: "dist/cirth.scoped.css", name: "scoped" },
	{ file: "dist/cirth.classless.scoped.css", name: "classless scoped" },
];

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(projectRoot, file);

	if (!fs.existsSync(stylesheet)) {
		throw new Error(`popover.spec: ${file} not found: run \`npm run build\` first.`);
	}

	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("dist/cirth.css");

const markup = `
	<main>
		<button type="button" popovertarget="hint" aria-describedby="hint">Requirements</button>
		<span id="hint" popover>At least twelve characters.</span>
		<dialog id="sheet" popover><article><p>A dialog.</p></article></dialog>
	</main>
`;

/** @param {import("@playwright/test").Page} page */
const render = (page) => setContent(page, `<style>${css}</style>${markup}`);

/** @param {import("@playwright/test").Page} page @param {string} id @param {string} property */
const styleOf = (page, id, property) =>
	page.evaluate(
		([elementId, name]) => {
			const element = document.getElementById(elementId);
			if (!element) {
				throw new Error(`missing #${elementId}`);
			}
			return getComputedStyle(element).getPropertyValue(name);
		},
		/** @type {[string, string]} */ ([id, property]),
	);

// --- The contract, on the built stylesheets ---------------------------

for (const build of builds) {
	test(`the popover fails closed in the ${build.name} build`, () => {
		const source = read(build.file);
		const hidden = source
			.split("}")
			.find(
				(block) =>
					block.includes('[popover=""]') && block.includes("display: none"),
			);

		expect(hidden, "a rule hiding popovers by default").toBeDefined();
		expect(source, "revealed only by the open state").toContain(":popover-open");

		// A dialog has its own component and must not be restyled as a sheet.
		expect(source).toContain(":not(dialog)");

		// Only the popovers the library can claim. A manual popover belongs to
		// whoever is driving it, including tooling that injects one, which is
		// how a blanket rule once handed Playwright's own screenshot-mask
		// overlay a fade and made every masked capture unstable. Its author
		// can opt it in with a status family, in the builds with classes only
		// (specs/application-patterns.md): every mention of a manual popover
		// carries a family.
		expect(source, "auto is styled").toContain('[popover="auto"]');
		expect(source, "hint is styled").toContain('[popover="hint"]');
		const manual = source.split('[popover="manual"]').slice(1);
		for (const after of manual) {
			expect(after.startsWith(":where(.success, .warning, .error)"), "a manual popover is styled only with a family").toBe(true);
		}
		if (build.name.startsWith("classless")) expect(manual, "the classless builds leave every manual popover alone").toHaveLength(0);
	});

	test(`the ${build.name} build has no trace of the old tooltip`, () => {
		const source = read(build.file);

		expect(source).not.toContain("data-tooltip");
		expect(source).not.toContain("--cirth-tooltip");
	});
}

// --- What the browser actually does -----------------------------------

test("the hint is hidden until it is asked for, and announced either way", async ({
	page,
}) => {
	await render(page);

	expect(await styleOf(page, "hint", "display")).toBe("none");

	// aria-describedby resolves while the panel is closed: the property the
	// pseudo-element version could never have.
	const described = await page.evaluate(() => {
		const id = document.querySelector("button")?.getAttribute("aria-describedby");
		return id ? document.getElementById(id)?.textContent?.trim() : null;
	});

	expect(described).toContain("twelve characters");
});

test("an invoker opens it, and the platform closes it", async ({ page }) => {
	await render(page);
	await page.getByRole("button", { name: "Requirements" }).click();

	await expect
		.poll(() => page.evaluate(() => document.getElementById("hint")?.matches(":popover-open")))
		.toBe(true);
	expect(await styleOf(page, "hint", "display")).toBe("block");

	// Dismissible without moving the pointer or the focus (WCAG 1.4.13).
	await page.keyboard.press("Escape");

	await expect
		.poll(() => page.evaluate(() => document.getElementById("hint")?.matches(":popover-open")))
		.toBe(false);
});

test("it enters with a short fade and a travel that settles on the spring", async ({ page }) => {
	// specs/motion-system.md: opacity over the small entrance, travel over
	// the travel duration.
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await render(page);

	const running = await page.evaluate(async () => {
		const hint = document.getElementById("hint");
		if (!hint) throw new Error("missing popover");
		hint.showPopover();
		for (let frame = 0; frame < 10; frame++) {
			await new Promise((resolve) => requestAnimationFrame(resolve));
			const transitions = hint
				.getAnimations()
				.filter((animation) => animation instanceof CSSTransition)
				.map((animation) => [
					/** @type {CSSTransition} */ (animation).transitionProperty,
					Number(animation.effect?.getTiming().duration),
				]);
			if (transitions.length > 0) return Object.fromEntries(transitions);
		}
		return {};
	});

	expect(running.opacity).toBe(220);
	expect(running.translate).toBe(420);
	expect(running.scale).toBe(420);
});

test("under reduced motion the popover fades in a state length, without moving", async ({
	page,
}) => {
	await render(page);
	const state = await page.evaluate(async () => {
		const hint = document.getElementById("hint");
		if (!hint) throw new Error("missing popover");
		hint.showPopover();
		await new Promise((resolve) => requestAnimationFrame(resolve));
		await new Promise((resolve) => requestAnimationFrame(resolve));
		const style = getComputedStyle(hint);
		return {
			transitions: hint
				.getAnimations()
				.map((animation) => /** @type {CSSTransition} */ (animation).transitionProperty)
				.filter((property) => !["display", "overlay"].includes(property)),
			moved: [style.transform, style.translate, style.scale],
		};
	});

	expect(state).toEqual({ transitions: ["opacity"], moved: ["none", "none", "none"] });
	await expect.poll(() => styleOf(page, "hint", "opacity")).toBe("1");
});

test("it is painted as a sheet, not as bare text", async ({ page }) => {
	await render(page);
	await page.getByRole("button", { name: "Requirements" }).click();
	await page.waitForFunction(() =>
		document.getElementById("hint")?.matches(":popover-open"),
	);

	expect(await styleOf(page, "hint", "border-top-style")).toBe("solid");
	expect(await styleOf(page, "hint", "background-color")).not.toBe("rgba(0, 0, 0, 0)");
	expect(Number.parseFloat(await styleOf(page, "hint", "border-top-left-radius"))).toBeGreaterThan(0);
});

test("a manual popover is left to whoever is driving it", async ({ page }) => {
	await setContent(page,
		`<style>${css}</style><div id="chrome" popover="manual">Tooling overlay.</div>`,
	);
	await page.evaluate(() => document.getElementById("chrome")?.showPopover());

	// The border it does have is the user agent's own default for [popover],
	// not this library's. What must not be there is Cirth's treatment, and
	// above all its transition: an overlay that fades in is an overlay a
	// screenshot can catch mid-fade.
	expect(await styleOf(page, "chrome", "transition-duration")).toBe("0s");
	expect(await styleOf(page, "chrome", "box-shadow")).toBe("none");
});

test("a dialog that is also a popover keeps the dialog treatment", async ({
	page,
}) => {
	await render(page);

	// The sheet rules must not have claimed it: a closed dialog is hidden by
	// the user agent, not by a border-radius and a box shadow.
	expect(await styleOf(page, "sheet", "border-top-style")).not.toBe("solid");
});

// Regression, found on this project's own documentation: a layout rule
// zeroing the bottom margin of a container's last child also zeroed it on
// the popover, which happened to be that last child. The user agent centres
// a popover with `margin: auto` on all four sides, so removing one of them
// left the other three to absorb every pixel of free space and the panel
// slid to the bottom edge of the screen.
//
// Nothing about that rule is unusual, and a library that only stays centred
// while no one touches its margins is not centred, it is lucky. So the
// component declares the centring itself, and these cases hold it to it:
// the panel is asked to land in the middle of the viewport with exactly the
// page CSS that used to push it off.
//
// What that declaration can defend against changed with gh#124. Cirth now
// sits in a cascade layer, so any unlayered page rule beats it: the
// accidental one included, where before only a more specific selector did.
// The centring still holds against the user agent and against page CSS that
// yields to Cirth; an unlayered layout rule has to leave popovers out, as
// this project's own docs now do (`.docs-demo-preview > :last-child
// :not([popover])`).

/**
 * The open panel's distance from the viewport's centre, with page CSS
 * loaded before Cirth's stylesheet, after it, or both.
 *
 * @param {import("@playwright/test").Page} page
 * @param {{ before?: string, after?: string }} pageCss
 */
const offCentre = async (page, { before = "", after = "" }) => {
	await setContent(page,
		`<style>${before}</style><style>${css}</style><style>${after}</style>
		<div class="preview">
			<p>Preceding content.</p>
			<span id="hint" popover>A panel with nothing to anchor to.</span>
		</div>`,
	);
	await page.evaluate(() => document.getElementById("hint")?.showPopover());

	const { box, viewport } = await page.evaluate(() => {
		const hint = document.getElementById("hint");
		if (!hint) {
			throw new Error("missing popover");
		}
		const { top, left, width, height } = hint.getBoundingClientRect();

		// Measured against the box a fixed element is actually laid out in,
		// by putting a fixed element in it. window.innerWidth counts the
		// scrollbar and this library reserves that space permanently with
		// scrollbar-gutter, so on a platform with classic scrollbars a
		// correctly centred popover reads as half a gutter off, which is
		// what CI saw on Linux (7.5px) while macOS, with overlay scrollbars,
		// agreed. documentElement.clientHeight is no better: setContent
		// writes no doctype, and in quirks mode Firefox answers with the
		// document's height rather than the viewport's. This asks the
		// question in the terms the spec answers it in.
		const probe = document.createElement("div");
		probe.style.cssText =
			"position: fixed; inset: 0; visibility: hidden; pointer-events: none";
		document.body.append(probe);
		const { width: vw, height: vh } = probe.getBoundingClientRect();
		probe.remove();

		return {
			box: { top, left, width, height },
			viewport: { width: vw, height: vh },
		};
	});

	return {
		x: Math.abs(box.left + box.width / 2 - viewport.width / 2),
		y: Math.abs(box.top + box.height / 2 - viewport.height / 2),
	};
};

// The page rule is written the way the one that caused this was: a
// container tidying up its last child, reaching the popover only because
// the popover happens to be it.
const tidyLastChild =
	".preview > :last-child { margin-block-end: 0; margin-inline-end: 0 }";

test("it stays centred against page CSS that yields to Cirth", async ({
	page,
}) => {
	// Centred to within a pixel, which is as exact as sub-pixel layout gets.
	for (const pageCss of [
		// Layout CSS in a layer ordered before Cirth's, stated up front.
		{ before: `@layer layout, cirth; @layer layout { ${tidyLastChild} }` },
		// Unlayered layout CSS that leaves popovers out.
		{
			after: tidyLastChild.replace(
				":last-child",
				":last-child:not([popover])",
			),
		},
	]) {
		const offset = await offCentre(page, pageCss);
		const label = JSON.stringify(pageCss);
		expect(offset.y, `vertically centred under ${label}`).toBeLessThanOrEqual(1);
		expect(offset.x, `horizontally centred under ${label}`).toBeLessThanOrEqual(1);
	}
});

test("an unlayered page rule that reaches it now wins over the centring", async ({
	page,
}) => {
	// The gh#124 trade-off, pinned so that it cannot change unnoticed in
	// either direction: before the layer, this case was centred.
	const offset = await offCentre(page, { after: tidyLastChild });
	expect(offset.y).toBeGreaterThan(1);
});
