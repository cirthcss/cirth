const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// Classless for applications (specs/classless-applications.md): what a
// screen written without classes needs from native markup. A button that
// closes a dialog without submitting it is the neutral button; a figure
// that holds a table is the table's scrolling region. Both in every build.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`classless-applications.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

/** @type {[string, string, (markup: string) => string][]} */
const builds = [
	["default", read("cirth.css"), (markup) => markup],
	["classless", read("cirth.classless.css"), (markup) => markup],
	["scoped", read("cirth.scoped.css"), (markup) => `<div class="cirth">${markup}</div>`],
	["classless scoped", read("cirth.classless.scoped.css"), (markup) => `<div class="cirth">${markup}</div>`],
];

const confirmation = `<dialog id="d" open><article><header><h2>Roll back?</h2><button type="button" id="x" rel="prev" commandfor="d" command="close" aria-label="Close"></button></header><p>Version 2.8.0 replaces 2.8.1.</p>
	<footer><button type="button" id="cancel" commandfor="d" command="request-close">Cancel</button>
	<button type="button" id="close" commandfor="d" command="close">Close</button>
	<button type="button" id="disabled-close" commandfor="d" command="close" disabled>Locked</button>
	<form method="dialog"><button id="confirm" value="confirm">Roll back</button></form></footer></article></dialog>`;

for (const [name, css, wrap] of builds) {
	const hasClasses = name === "default" || name === "scoped";
	for (const scheme of ["light", "dark"]) {
		test(`${name}, ${scheme}: a button that closes a dialog without submitting is the neutral button, keeps its group edge and preserves the close icon and variants`, async ({ page, browserName }) => {
			const groupMarkup = `<div ${hasClasses ? 'class="group"' : 'role="group"'} id="grp"><input aria-label="Filter"><button type="button" id="grp-close" commandfor="d" command="close">Dismiss</button></div>`;
			const variantMarkup = hasClasses
				? `<button type="button" id="danger-close" class="danger" command="close">Delete</button><button type="button" id="outline-close" class="outline" command="close">Cancel</button><div class="group"><button type="button" id="grp-danger-close" class="danger" command="close">Delete</button></div>`
				: "";
			await setContent(page, `<html lang="en" data-theme="${scheme}"><head><title>Classless</title><style>${css}</style></head><body>${wrap(`${confirmation}<p><button type="reset" id="reset">Reset</button></p>${groupMarkup}${variantMarkup}`)}</body></html>`);
			const m = await page.evaluate((hasClasses) => {
				const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
				const grp = /** @type {Element} */ (document.getElementById("grp"));
				const probe = document.createElement("i");
				grp.append(probe);
				probe.style.color = "var(--cirth-form-element-border-color)";
				const fieldEdge = getComputedStyle(probe).color;
				probe.remove();
				return {
					cancel: s("cancel").backgroundColor,
					close: s("close").backgroundColor,
					confirm: s("confirm").backgroundColor,
					reset: s("reset").backgroundColor,
					cancelInk: s("cancel").color,
					resetInk: s("reset").color,
					xBg: s("x").backgroundColor,
					xBorder: s("x").borderTopStyle,
					disabledPtr: s("disabled-close").pointerEvents,
					grpCloseEdge: s("grp-close").borderTopColor,
					fieldEdge,
					dangerBg: hasClasses ? s("danger-close").backgroundColor : "",
					outlineBg: hasClasses ? s("outline-close").backgroundColor : "",
					grpDangerEdge: hasClasses ? s("grp-danger-close").borderTopColor : "",
				};
			}, hasClasses);
			expect(m.cancel).not.toBe(m.confirm);
			expect(m.close).toBe(m.cancel);
			// The neutral button the build already has: a reset button's look.
			expect(m.cancelInk).toBe(m.resetInk);
			// The dialog's close icon keeps its transparent borderless look.
			expect(m.xBg).toBe("rgba(0, 0, 0, 0)");
			expect(m.xBorder).toBe("none");
			expect(m.disabledPtr).toBe("none");
			// Inside a group, the neutral close command takes the field's edge.
			expect(m.grpCloseEdge).toBe(m.fieldEdge);
			if (hasClasses) {
				expect(m.dangerBg).not.toBe(m.cancel);
				expect(m.outlineBg).not.toBe(m.confirm);
				expect(m.grpDangerEdge).not.toBe(m.fieldEdge);
			}
			// Keyboard focus inside the group draws the focused child's secondary ring (A1-12).
			await page.locator("#grp input").focus();
			await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
			const focusCheck = await page.evaluate(() => {
				const grp = /** @type {Element} */ (document.getElementById("grp"));
				const active = /** @type {Element} */ (document.activeElement);
				const probe = document.createElement("i");
				grp.append(probe);
				probe.style.color = "var(--cirth-secondary-focus)";
				const secondaryFocus = getComputedStyle(probe).color;
				probe.remove();
				const activeStyle = getComputedStyle(active);
				return {
					active: active?.id ?? "",
					outlineStyle: activeStyle.outlineStyle,
					outlineColor: activeStyle.outlineColor,
					secondaryFocus,
				};
			});
			expect(focusCheck.active).toBe("grp-close");
			expect(focusCheck.outlineStyle).toBe("solid");
			expect(focusCheck.outlineColor).toBe(focusCheck.secondaryFocus);
		});
	}
}

/** @param {string[]} cells */
const wide = (cells) => `<tr><th scope="row">${cells[0]}</th>${cells.slice(1).map((c) => `<td>${c}</td>`).join("")}</tr>`;
const table = `<table id="t"><thead><tr><th scope="col">Service</th><th scope="col">Version</th><th scope="col">Commit</th><th scope="col">Region</th><th scope="col">Duration</th></tr></thead><tbody>
	${wide(["service-notifications-dispatcher", "4.18.2", "<code id=\"code-cell\">b3bea9e6978f51b22848</code>", "eu-central-1", "3 min 12 s"])}
	${wide(["service-checkout-api", "4.18.0", "<code>a8cb8ff8e1094c22</code>", "eu-central-1", "11 min 48 s"])}</tbody></table>`;

for (const [name, css, wrap] of builds) {
	test(`${name}: a figure holding a table acts as a table card, scrolls cleanly at 320px by keyboard, protects code cells and row heads, and prints whole`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 800 });
		await setContent(page, `<html lang="en"><head><title>Classless</title><style>${css}</style></head><body><main>${wrap(`<article id="card"><header><h2 id="title">Recent deployments</h2></header><figure id="f" tabindex="0"><figcaption id="cap">Last 24 hours</figcaption>${table}</figure></article>`)}</main></body></html>`);
		const m = await page.evaluate(() => {
			const el = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));
			const cell = /** @type {HTMLElement} */ (el("t").querySelector("td"));
			const colHead = /** @type {HTMLElement} */ (el("t").querySelector("thead th"));
			const rowHead = /** @type {HTMLElement} */ (el("t").querySelector("tbody th"));
			const codeTd = /** @type {HTMLElement} */ (el("code-cell").closest("td"));
			return {
				pageFits: document.documentElement.scrollWidth <= window.innerWidth,
				cardPad: getComputedStyle(el("card")).paddingTop,
				titleLeft: el("title").getBoundingClientRect().left,
				rowHeadTextLeft: rowHead.getBoundingClientRect().left + Number.parseFloat(getComputedStyle(rowHead).paddingLeft),
				capPadLeft: getComputedStyle(el("cap")).paddingLeft,
				overflow: getComputedStyle(el("f")).overflowX,
				scrolls: el("f").scrollWidth > el("f").clientWidth,
				cellWrap: getComputedStyle(cell).whiteSpace,
				colHeadWrap: getComputedStyle(colHead).whiteSpace,
				rowHeadWrap: getComputedStyle(rowHead).whiteSpace,
				codeWidth: codeTd.getBoundingClientRect().width,
				rowHeadWidth: rowHead.getBoundingClientRect().width,
			};
		});
		expect(m.pageFits).toBe(true);
		expect(m.cardPad).toBe("0px");
		expect(m.rowHeadTextLeft).toBeCloseTo(m.titleLeft, 0);
		expect(m.capPadLeft).toBe("16px");
		expect(m.overflow).toBe("auto");
		expect(m.scrolls).toBe(true);
		expect(m.cellWrap).toBe("normal");
		expect(m.colHeadWrap).toBe("nowrap");
		expect(m.rowHeadWrap).toBe("nowrap");
		expect(m.codeWidth).toBeGreaterThanOrEqual(135.5);
		expect(m.rowHeadWidth).toBeGreaterThanOrEqual(159.5);
		// Keyboard operable: Tab reaches the figure, paints the focus ring, and ArrowRight scrolls it.
		await page.keyboard.press("Tab");
		const focusId = await page.evaluate(() => document.activeElement?.id ?? "");
		expect(focusId).toBe("f");
		const ring = await page.locator("#f").evaluate((el) => getComputedStyle(el).outlineStyle);
		expect(ring).toBe("solid");
		await page.keyboard.press("ArrowRight");
		await expect.poll(() => page.locator("#f").evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
		// Print: the scrolling figure opens up, breaks across pages and lets headers wrap.
		await page.emulateMedia({ media: "print" });
		const printed = await page.evaluate(() => {
			const f = /** @type {HTMLElement} */ (document.getElementById("f"));
			const colHead = /** @type {HTMLElement} */ (f.querySelector("thead th"));
			const rowHead = /** @type {HTMLElement} */ (f.querySelector("tbody th"));
			return {
				overflow: getComputedStyle(f).overflowX,
				breakInside: getComputedStyle(f).breakInside,
				colHeadWrap: getComputedStyle(colHead).whiteSpace,
				rowHeadWrap: getComputedStyle(rowHead).whiteSpace,
			};
		});
		expect(printed.overflow).toBe("visible");
		expect(printed.breakInside).toBe("auto");
		expect(printed.colHeadWrap).toBe("normal");
		expect(printed.rowHeadWrap).toBe("normal");
	});

	test(`${name}: a figure with other content beside a table is not a scroller and keeps ordinary card padding`, async ({ page }) => {
		await setContent(page, `<html lang="en"><head><title>Classless</title><style>${css}</style></head><body><main>${wrap(`<article id="mixed-card"><figure id="mixed"><p>Text beside.</p>${table}</figure></article>`)}</main></body></html>`);
		const m = await page.evaluate(() => {
			const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
			return { overflow: s("mixed").overflowX, cardPad: s("mixed-card").paddingTop };
		});
		expect(m.overflow).toBe("visible");
		expect(m.cardPad).toBe("16px");
	});
}
