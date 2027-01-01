const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { controlHeight } = require("./helpers/density");
const {
	layoutViewport,
	withAndWithoutScrollbar,
} = require("./helpers/viewport");

// gh#64 — the modal no longer asks an integrator's script for anything.
//
// Three dependencies went, and each is checked for the property it used to
// buy rather than for the selector that replaced it: the page stops
// scrolling without .modal-is-open or a measured --cirth-scrollbar-width,
// the dialog animates in without .modal-is-opening, and neither costs the
// layout shift the old scroll lock existed to compensate for.

const projectRoot = path.join(__dirname, "..");

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(projectRoot, file);

	if (!fs.existsSync(stylesheet)) {
		throw new Error(
			`modal.spec: ${file} not found: run \`npm run build\` first.`,
		);
	}

	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("dist/cirth.css");

const markup = `
	<main class="container">
		<p style="block-size: 300vh">A page tall enough to scroll.</p>
	</main>
	<dialog id="inline" open>
		<article><p>An open dialog that is not modal.</p></article>
	</dialog>
	<dialog id="sheet">
		<article>
			<header><strong>Confirm</strong></header>
			<p>Body copy.</p>
			<footer><button type="button">Cancel</button></footer>
		</article>
	</dialog>
`;

/** @param {import("@playwright/test").Page} page */
const render = (page) => setContent(page, `<style>${css}</style>${markup}`);

/** @param {import("@playwright/test").Page} page */
const measureWidth = (page) =>
	page.evaluate(() => {
		const main = document.querySelector("main");
		if (!main) {
			throw new Error("missing main");
		}
		return main.getBoundingClientRect().width;
	});

/** @param {import("@playwright/test").Page} page */
const dialogStyle = (page, /** @type {string} */ property) =>
	page.evaluate((name) => {
		// By id: this page also renders a non-modal dialog, and the first
		// dialog in the document is not the one these assertions are about.
		const sheet = document.querySelector("#sheet");
		if (!sheet) {
			throw new Error("missing dialog");
		}
		return getComputedStyle(sheet).getPropertyValue(name);
	}, property);

/** @param {import("@playwright/test").Page} page */
const rootOverflow = (page) =>
	page.evaluate(() => getComputedStyle(document.documentElement).overflow);

// --- The contract, on the built stylesheets ---------------------------

for (const build of [
	{ file: "dist/cirth.css", name: "default", scoped: false },
	{ file: "dist/cirth.classless.css", name: "classless", scoped: false },
	{ file: "dist/cirth.scoped.css", name: "scoped", scoped: true },
	{
		file: "dist/cirth.classless.scoped.css",
		name: "classless scoped",
		scoped: true,
	},
]) {
	test(`the ${build.name} build asks no script for anything`, () => {
		const source = read(build.file);

		for (const gone of [
			"modal-is-open",
			"modal-is-opening",
			"modal-is-closing",
			"--cirth-scrollbar-width",
		]) {
			expect(source, `${gone} is gone`).not.toContain(gone);
		}

		expect(source, "the dialog animates itself in").toContain(
			"@starting-style",
		);

		// The scoped builds are anchored in a wrapper and must not reach the
		// document root, so they cannot lock the page, and must not try.
		if (build.scoped) {
			expect(source).not.toContain("html:has(dialog:modal)");
		} else {
			expect(source).toContain("html:has(dialog:modal)");
		}
	});
}

// --- What the browser actually does -----------------------------------

test("the page stops scrolling while a dialog is open, and starts again after", async ({
	page,
}) => {
	await render(page);

	expect(await rootOverflow(page)).not.toBe("hidden");

	await page.evaluate(() => {
		/** @type {HTMLDialogElement | null} */
		const sheet = document.querySelector("#sheet");
		sheet?.showModal();
	});

	expect(await rootOverflow(page)).toBe("hidden");

	await page.keyboard.press("Escape");
	await expect.poll(() => rootOverflow(page)).not.toBe("hidden");
});

// Regression, found on this project's own documentation: the modal page
// renders an open <dialog> inline as its worked example, and a scroll lock
// keyed on [open] took the whole page's scrolling with it: the reader
// could not reach the prose below the demo. A non-modal dialog is ordinary
// in-flow content, so :modal is the condition, and this is the case that
// says so.
test("an open but non-modal dialog leaves the page scrolling", async ({
	page,
}) => {
	await render(page);

	const inline = page.locator("#inline");
	await expect(inline).toBeVisible();
	expect(await rootOverflow(page)).not.toBe("hidden");

	const scrolled = await page.evaluate(() => {
		window.scrollTo(0, 400);
		return window.scrollY;
	});
	expect(scrolled, "the reader can still reach the rest of the page").toBe(400);
});

test("locking the page does not shift the layout", async ({ page }) => {
	await render(page);
	const before = await measureWidth(page);

	await page.evaluate(() => {
		/** @type {HTMLDialogElement | null} */
		const sheet = document.querySelector("#sheet");
		sheet?.showModal();
	});
	await page.waitForTimeout(50);

	// The reason --cirth-scrollbar-width existed: hiding the overflow used to
	// widen the content by a scrollbar. scrollbar-gutter holds the space.
	expect(await measureWidth(page)).toBe(before);
});

test("the modal card sizes fluidly from one configurable cap", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	await render(page);
	await page.evaluate(() => {
		/** @type {HTMLDialogElement | null} */
		const sheet = document.querySelector("#sheet");
		sheet?.showModal();
	});

	const article = page.locator("#sheet > article");
	const spacing = 16;
	await expect(article).toHaveCSS("width", "700px");

	// Below the cap the card is the viewport less one --cirth-spacing on
	// each side, and the viewport it means is the layout viewport: the box
	// `width: 100%` resolves against. Asserting a literal 358px here read
	// the 390 straight off setViewportSize(), which is the window; on a
	// platform with classic scrollbars the layout viewport is 15px narrower
	// and the card was correctly 343. Both phone widths below are that same
	// phone (helpers/viewport.js), and the expected width is derived, so the
	// relationship is still pinned exactly.
	for (const width of withAndWithoutScrollbar(390)) {
		await page.setViewportSize({ width, height: 720 });
		const viewport = await layoutViewport(page);
		await expect(article, `card width at ${width}px`).toHaveCSS(
			"width",
			`${viewport.width - spacing * 2}px`,
		);
	}

	await page.addStyleTag({
		content: ":root { --cirth-modal-max-width: 30rem; }",
	});
	await page.setViewportSize({ width: 1280, height: 720 });
	await expect(article).toHaveCSS("width", "480px");
});

// Every context in this suite runs under prefers-reduced-motion: reduce,
// which is the right default and also collapses the very transitions these
// two tests are about. The first opts out deliberately; the second checks
// that leaving the default in place still silences the component.
test.describe("motion", () => {
	test.use({ contextOptions: { reducedMotion: "no-preference" } });

	test("it fades and slides in without a class being toggled", async ({
		page,
	}) => {
		await render(page);

		// Asked of the animation engine, and asked from inside the page: reading
		// opacity mid-flight races the round trip, and a @starting-style
		// transition only begins after the next style flush, so both the opening
		// and the question have to happen on the same side of the wire.
		const running = await page.evaluate(async () => {
			/** @type {HTMLDialogElement | null} */
			const sheet = document.querySelector("#sheet");
			if (!sheet) {
				throw new Error("missing dialog");
			}
			sheet.showModal();

			// Polled rather than sampled at a fixed frame: a @starting-style
			// transition begins after the next style flush, and how many
			// frames that takes is a property of the machine, not of the
			// component. A loaded CI runner is slower than a laptop, and a
			// test that only passes on the laptop proves nothing.
			for (let frame = 0; frame < 30; frame++) {
				const running = sheet
					.getAnimations({ subtree: true })
					.map((animation) =>
						animation instanceof CSSTransition
							? animation.transitionProperty
							: "",
					)
					.filter(Boolean);

				if (running.length > 0) {
					return running;
				}

				await new Promise((resolve) => requestAnimationFrame(resolve));
			}

			return [];
		});

		expect(running, "the backdrop fades").toContain("opacity");
		expect(running, "the sheet slides").toContain("translate");
		expect(running, "the sheet grows").toContain("scale");

		await expect.poll(() => dialogStyle(page, "opacity")).toBe("1");
	});
});

test("under reduced motion it fades in a state length, without moving", async ({ page }) => {
	await render(page);

	// specs/motion-system.md: a short fade is kept, movement is not.
	const running = await page.evaluate(async () => {
		/** @type {HTMLDialogElement | null} */
		const sheet = document.querySelector("#sheet");
		if (!sheet) {
			throw new Error("missing dialog");
		}
		sheet.showModal();
		await new Promise((resolve) =>
			requestAnimationFrame(() => requestAnimationFrame(resolve)),
		);
		return sheet.getAnimations({ subtree: true }).map((animation) => ({
			property: /** @type {CSSTransition} */ (animation).transitionProperty,
			duration: Number(animation.effect?.getTiming().duration),
		}));
	});

	expect(
		running.filter((entry) => !["opacity", "display", "overlay"].includes(entry.property)),
		"nothing moves",
	).toEqual([]);
	for (const entry of running) expect(entry.duration, entry.property).toBeLessThanOrEqual(150);
	await expect.poll(() => dialogStyle(page, "opacity")).toBe("1");
});

test("a closed dialog renders nothing", async ({ page }) => {
	await render(page);

	// The user agent enforces this and author CSS cannot override it, which is
	// why the library does not ship a defensive rule of its own.
	expect(await dialogStyle(page, "display")).toBe("none");
});

test("the close button is a full-size target around a small icon", async ({
	page,
}) => {
	await setContent(page,
		`<style>${css}</style>
		<dialog id="sheet" open>
			<article>
				<header>
					<button id="close" type="button" aria-label="Close" command="close"></button>
					<strong id="title">Confirm</strong>
				</header>
				<p id="body">Body copy.</p>
			</article>
		</dialog>`,
	);

	// The icon is 1rem and stays 1rem: what grows is what a pointer has to
	// hit. 16px was the whole target for the control people reach for in a
	// hurry, and a floor that only grew its height would have left it tall
	// and thin, which is worse than either.
	const { close, header } = await page.evaluate(() => {
		const box = (/** @type {string} */ id) => {
			const el = document.getElementById(id);
			if (!el) {
				throw new Error(`missing ${id}`);
			}
			const { width, height } = el.getBoundingClientRect();
			return { width, height };
		};
		return { close: box("close"), header: box("title") };
	});

	expect(close.width).toBeGreaterThanOrEqual(controlHeight);
	expect(close.height).toBeGreaterThanOrEqual(controlHeight);

	// And the header it sits in is unchanged: the extra is taken back out
	// with negative margins, so the target grew without moving anything.
	expect(header.height).toBeLessThan(44);
});

// The target reaches into the panel's padding at its inline end and the
// panel scrolls, so a ring drawn outside the target was clipped once the
// control grew past 36px: Material's 40px, any coarse pointer's 44px. The
// ring, its width and offset included, stays inside the panel's padding box
// at every control height, with a wide ring as well.
for (const [label, extra] of /** @type {const} */ ([
	["36px controls", ""],
	["40px controls and a 3px ring 2px out", ":root { --cirth-form-element-spacing-vertical: calc(9em / 14); --cirth-outline-width: 0.1875rem; --cirth-outline-offset: 0.125rem; }"],
	["44px controls", ":root { --cirth-form-element-spacing-vertical: calc((2.75rem - 1lh) / 2 - var(--cirth-border-width)); }"],
])) {
	for (const dir of ["ltr", "rtl"]) test(`the close button's focus ring stays inside the panel, ${label}, ${dir}`, async ({ page }) => {
		await setContent(page,
			`<html dir="${dir}"><head><style>${css}</style><style>${extra}</style></head><body>
			<dialog id="sheet"><article id="panel">
				<header><button id="close" type="button" aria-label="Close" command="close"></button><h2>Confirm</h2></header>
				<p>Body copy.</p>
			</article></dialog></body></html>`,
		);
		await page.evaluate(() => /** @type {HTMLDialogElement} */ (document.getElementById("sheet")).showModal());
		await page.keyboard.press("Tab");
		await page.keyboard.press("Shift+Tab");
		const m = await page.evaluate(() => {
			const close = /** @type {HTMLElement} */ (document.getElementById("close"));
			const panel = /** @type {HTMLElement} */ (document.getElementById("panel"));
			if (!close.matches(":focus-visible")) close.focus({ focusVisible: true });
			const style = getComputedStyle(close);
			const reach = Number.parseFloat(style.outlineWidth) + Number.parseFloat(style.outlineOffset);
			const box = close.getBoundingClientRect();
			const outer = panel.getBoundingClientRect();
			const p = getComputedStyle(panel);
			// The panel clips at its padding box: inside its border.
			const clip = {
				left: outer.left + Number.parseFloat(p.borderLeftWidth),
				right: outer.right - Number.parseFloat(p.borderRightWidth),
				top: outer.top + Number.parseFloat(p.borderTopWidth),
			};
			return { focused: close.matches(":focus-visible"), height: box.height, ring: { left: box.left - reach, right: box.right + reach, top: box.top - reach }, clip };
		});
		expect(m.focused).toBe(true);
		expect(m.ring.left).toBeGreaterThanOrEqual(m.clip.left - 0.01);
		expect(m.ring.right).toBeLessThanOrEqual(m.clip.right + 0.01);
		expect(m.ring.top).toBeGreaterThanOrEqual(m.clip.top - 0.01);
	});
}

test("the footer sits its buttons in the middle of its band", async ({
	page,
}) => {
	// Two buttons, typed as the documentation types them. [type="button"]
	// carries a flow margin of its own, and a footer reset written against a
	// bare `button` lost to it: 13px above the row and 28px below.
	await setContent(page,
		`<style>${css}</style>
		<dialog id="sheet" open>
			<article>
				<header><strong>Confirm</strong></header>
				<p>Body copy.</p>
				<footer id="footer">
					<button type="button" class="secondary">Cancel</button>
					<button type="button">Confirm</button>
				</footer>
			</article>
		</dialog>`,
	);

	const { above, below } = await page.evaluate(() => {
		const footer = document.getElementById("footer");
		if (!footer) {
			throw new Error("missing footer");
		}
		const band = footer.getBoundingClientRect();
		const style = getComputedStyle(footer);
		const buttons = [...footer.querySelectorAll("button")].map((button) =>
			button.getBoundingClientRect(),
		);
		return {
			above:
				Math.min(...buttons.map((box) => box.top)) -
				band.top -
				Number.parseFloat(style.borderTopWidth),
			below:
				band.bottom -
				Math.max(...buttons.map((box) => box.bottom)) -
				Number.parseFloat(style.borderBottomWidth),
		};
	});

	expect(Math.abs(above - below)).toBeLessThanOrEqual(1);
});

// The documented footer: a cancel button and a submit button inside a
// method="dialog" form. The form is a block, so the submit used to sit under
// the cancel with no space between them (specs/dialog-footer-actions.md).
/**
 * @param {import("@playwright/test").Page} page
 * @param {string} footer
 * @param {"ltr" | "rtl"} [dir]
 */
const openFooter = async (page, footer, dir = "ltr") => {
	await setContent(page, `<style>${css}</style><dialog id="sheet" dir="${dir}"><article><header><strong>Delete this item?</strong></header><p>Body copy.</p>${footer}</article></dialog>`);
	return page.evaluate(() => {
		/** @type {HTMLDialogElement} */ (document.getElementById("sheet")).showModal();
		const footer = /** @type {Element} */ (document.querySelector("footer"));
		const style = getComputedStyle(footer);
		const band = footer.getBoundingClientRect();
		return {
			buttons: [...footer.querySelectorAll("button")].map((button) => {
				const box = button.getBoundingClientRect();
				return { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
			}),
			contentLeft: band.left + Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.borderLeftWidth),
			contentRight: band.right - Number.parseFloat(style.paddingRight) - Number.parseFloat(style.borderRightWidth),
		};
	});
};

const documented = `<footer><button type="button" class="secondary">Cancel</button><form method="dialog"><button type="submit" class="danger" value="confirm">Delete</button></form></footer>`;

test("footer actions share a line at the end of the band", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	const { buttons: [cancel, confirm], contentRight } = await openFooter(page, documented);
	expect(Math.abs(cancel.top - confirm.top)).toBeLessThan(1);
	expect(confirm.left - cancel.right).toBeGreaterThanOrEqual(7);
	expect(confirm.right).toBeCloseTo(contentRight, 0);
});

test("footer actions end at the inline end in a right-to-left dialog", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	const { buttons: [cancel, confirm], contentLeft } = await openFooter(page, documented, "rtl");
	expect(Math.abs(cancel.top - confirm.top)).toBeLessThan(1);
	expect(cancel.left - confirm.right).toBeGreaterThanOrEqual(7);
	expect(confirm.left).toBeCloseTo(contentLeft, 0);
});

test("footer actions that do not fit wrap with a gap between the lines", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	const { buttons: [cancel, confirm] } = await openFooter(
		page,
		`<footer><button type="button" class="secondary">Keep editing this item</button><form method="dialog"><button type="submit" class="danger" value="confirm">Delete it permanently</button></form></footer>`,
	);
	expect(confirm.top).toBeGreaterThan(cancel.top);
	expect(confirm.top - cancel.bottom).toBeGreaterThanOrEqual(7);
});

test("two buttons inside one form keep their space, two forms stay on one line", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	const inForm = await openFooter(page, `<footer><form method="dialog"><button value="cancel" class="secondary">Cancel</button><button value="confirm">Confirm</button></form></footer>`);
	expect(inForm.buttons[1].left - inForm.buttons[0].right).toBeGreaterThanOrEqual(7);
	const twoForms = await openFooter(page, `<footer><form method="dialog"><button value="cancel" class="secondary">Cancel</button></form><form method="dialog"><button value="confirm">Confirm</button></form></footer>`);
	expect(Math.abs(twoForms.buttons[0].top - twoForms.buttons[1].top)).toBeLessThan(1);
});

test("a footer that holds text as well as an action keeps the block flow", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await setContent(page, `<style>${css}</style><dialog id="sheet"><article><p>Body.</p><footer><p id="note">A closing note.</p><button id="ok" type="button">OK</button></footer></article></dialog>`);
	const { note, ok } = await page.evaluate(() => {
		/** @type {HTMLDialogElement} */ (document.getElementById("sheet")).showModal();
		return {
			note: /** @type {Element} */ (document.getElementById("note")).getBoundingClientRect().bottom,
			ok: /** @type {Element} */ (document.getElementById("ok")).getBoundingClientRect().top,
		};
	});
	expect(ok).toBeGreaterThanOrEqual(note);
});

// A line of actions in the footer (specs/natural-width-actions.md): a member
// of the footer like a button, at the end of the band, spaced by its own gap
// and not by the footer's inline margin as well.
for (const dir of /** @type {const} */ (["ltr", "rtl"])) {
	test(`a footer with a line of actions keeps them at the end, 8px apart (${dir})`, async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		const { buttons: [cancel, confirm], contentLeft, contentRight } = await openFooter(
			page,
			`<footer><div class="actions"><button type="button" class="secondary">Cancel</button><form method="dialog"><button type="submit" class="danger" value="confirm">Delete</button></form></div></footer>`,
			dir,
		);
		expect(Math.abs(cancel.top - confirm.top)).toBeLessThan(1);
		if (dir === "ltr") {
			expect(Math.abs(confirm.left - cancel.right - 8)).toBeLessThanOrEqual(0.5);
			expect(confirm.right).toBeCloseTo(contentRight, 0);
		} else {
			expect(Math.abs(cancel.left - confirm.right - 8)).toBeLessThanOrEqual(0.5);
			expect(confirm.left).toBeCloseTo(contentLeft, 0);
		}
	});
}

test("a footer that is itself a line of actions closes the dialog with the form's value", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	const { buttons: [cancel, confirm], contentRight } = await openFooter(
		page,
		`<footer class="actions"><button type="button" class="secondary">Cancel</button><form method="dialog"><button type="submit" class="danger" value="confirm" id="confirm">Delete</button></form></footer>`,
	);
	expect(Math.abs(confirm.left - cancel.right - 8)).toBeLessThanOrEqual(0.5);
	expect(confirm.right).toBeCloseTo(contentRight, 0);
	await page.locator("#confirm").click();
	expect(await page.evaluate(() => {
		const dialog = /** @type {HTMLDialogElement} */ (document.getElementById("sheet"));
		return { open: dialog.open, value: dialog.returnValue };
	})).toEqual({ open: false, value: "confirm" });
});
