const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

const projectRoot = path.join(__dirname, "..");
const read = (/** @type {string} */ file) =>
	fs.readFileSync(path.join(projectRoot, file), "utf8");

const css = read("dist/cirth.css");
const classlessCss = read("dist/cirth.classless.css");
const editorialCss = read("dist/cirth.editorial.css");
const materialCss = read("dist/presets/material.css");

// R2 C.1 A1-16: Material .secondary keeps M3 tonal fill + M3 outline border (>= 3:1 on dialogs)
// and Material prefers-contrast: more aligns --cirth-muted-color (>= 7:1 AAA).
test("R2 C.1 A1-16: Material preset defines visible .secondary outline border and HC muted-color without initial", () => {
	expect(materialCss).not.toMatch(/:\s*initial\b/i);
	expect(materialCss).toContain("--cirth-button-secondary-border-color: var(--cirth-form-element-border-color)");
	expect(materialCss).toMatch(/prefers-contrast:\s*more[\s\S]*--cirth-muted-color:/);
});

// R2 C.2 A3-02/A3-03/A3-04: Dead tokens removed, 16px lg step calibrated,
// --cirth-control-box-shadow decoupled from --cirth-box-shadow, accordion/table tokens cleaned.
test("R2 C.2 A3-02..A3-04: dead tokens removed, lg=16px, control shadow slot decoupled, striped token guarded", async ({
	page,
}) => {
	const removed = [
		"--cirth-border-width-0",
		"--cirth-duration-normal",
		"--cirth-ease-out",
		"--cirth-group-box-shadow",
		"--cirth-font-family-serif",
		"--cirth-space-0",
		"--cirth-space-20",
		"--cirth-space-24",
		"--cirth-font-size-5xl",
		"--cirth-font-size-6xl",
		"--cirth-font-size-7xl",
		"--cirth-line-height-none",
		"--cirth-line-height-loose",
		"--cirth-accordion-close-summary-color",
		"--cirth-accordion-open-summary-color",
		"--cirth-table-row-stripped-background-color",
	];
	for (const token of removed) {
		expect(css, `dist/cirth.css removes ${token}`).not.toContain(token);
		expect(classlessCss, `dist/cirth.classless.css removes ${token}`).not.toContain(token);
	}
	expect(css, "dist/cirth.css exposes --cirth-table-row-striped-background-color").toContain(
		"--cirth-table-row-striped-background-color",
	);
	expect(classlessCss, "classless build does not leak --cirth-table-row-striped-background-color").not.toContain(
		"--cirth-table-row-striped-background-color",
	);
	expect(css, "dist/cirth.css exposes --cirth-accordion-summary-color").toContain(
		"--cirth-accordion-summary-color",
	);

	await setContent(
		page,
		`<style>${css}</style><style>${editorialCss}</style>
		<main class="container">
			<button id="btn" type="button">Save<span id="btn-child"></span></button>
			<input id="inp" type="text" aria-invalid="true" aria-describedby="err-msg">
			<small id="err-msg">Invalid value</small>
			<div id="lg-probe" style="font-size: var(--cirth-font-size-lg)">Sixteen</div>
			<div class="editorial"><div id="lg-editorial-probe" style="font-size: var(--cirth-font-size-lg)">Eighteen</div></div>
		</main>`,
	);
	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id) =>
			getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		const rootShadow = getComputedStyle(document.documentElement)
			.getPropertyValue("--cirth-box-shadow")
			.trim();
		return {
			rootShadow,
			btnBoxShadowToken: s("btn").getPropertyValue("--cirth-box-shadow").trim(),
			btnControlSlot: s("btn").getPropertyValue("--cirth-control-box-shadow").trim(),
			inpBoxShadowToken: s("inp").getPropertyValue("--cirth-box-shadow").trim(),
			lgPx: Number.parseFloat(s("lg-probe").fontSize),
			lgEditorialPx: Number.parseFloat(s("lg-editorial-probe").fontSize),
			errColor: s("err-msg").color,
			errTokenColor: (() => {
				const p = document.createElement("span");
				p.style.color = "var(--cirth-error-text)";
				document.body.append(p);
				const c = getComputedStyle(p).color;
				p.remove();
				return c;
			})(),
		};
	});
	expect(m.btnBoxShadowToken, "button does not overwrite --cirth-box-shadow").toBe(m.rootShadow);
	expect(m.inpBoxShadowToken, "input does not overwrite --cirth-box-shadow").toBe(m.rootShadow);
	expect(m.btnControlSlot, "button writes its shadow into --cirth-control-box-shadow").not.toBe("");
	expect(m.lgPx, "--cirth-font-size-lg resolves to 16px at default base").toBeCloseTo(16, 1);
	expect(m.lgEditorialPx, "--cirth-font-size-lg resolves to 18px inside .editorial").toBeCloseTo(18, 1);
	expect(m.errColor, "form invalid helper reads --cirth-error-text").toBe(m.errTokenColor);
});

// R2 C.3 A3-05: label[aria-disabled="true"] and invalid button[rel="prev"] removed;
// valid empty button[command="close"] works as close icon in classless dialogs.
test("R2 C.3 A3-05: label[aria-disabled] and button[rel=prev] removed; empty button[command=close] acts as classless dialog close icon", async ({
	page,
}) => {
	expect(css, "dist/cirth.css removes label[aria-disabled]").not.toContain('label[aria-disabled="true"]');
	expect(css, "dist/cirth.css removes button[rel=prev]").not.toMatch(/button\)\[rel=["']?prev/);
	expect(classlessCss, "dist/cirth.classless.css removes button[rel=prev]").not.toMatch(/button\)\[rel=["']?prev/);

	await setContent(
		page,
		`<style>${classlessCss}</style>
		<dialog id="d" open>
			<article>
				<header>
					<h2 id="title">Confirm action</h2>
					<div><a id="nested-prev" href="#back" rel="prev" aria-label="Back"></a></div>
					<button id="cmd-close" type="button" commandfor="d" command="close" aria-label="Close"></button>
				</header>
				<p>Are you sure?</p>
				<footer>
					<button id="footer-cancel" type="button" commandfor="d" command="close">Cancel</button>
					<button type="button">Confirm</button>
				</footer>
			</article>
		</dialog>
		<form>
			<label id="lbl-legacy" aria-disabled="true">Legacy label</label>
			<label id="lbl-plain">Plain label</label>
		</form>`,
	);
	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id, /** @type {string | undefined} */ pseudo = undefined) =>
			getComputedStyle(/** @type {Element} */ (document.getElementById(id)), pseudo);
		return {
			cmdCloseBg: s("cmd-close").backgroundColor,
			cmdCloseMask: s("cmd-close", "::before").maskImage,
			cmdCloseOrder: s("cmd-close").order,
			nestedPrevOrder: s("nested-prev").order,
			nestedPrevFlexShrink: s("nested-prev").flexShrink,
			footerCancelBg: s("footer-cancel").backgroundColor,
			footerCancelMask: s("footer-cancel", "::before").maskImage,
			lblLegacyColor: s("lbl-legacy").color,
			lblPlainColor: s("lbl-plain").color,
			lblLegacyPointer: s("lbl-legacy").pointerEvents,
		};
	});
	expect(m.cmdCloseBg, "empty command=close header button is transparent icon").toBe("rgba(0, 0, 0, 0)");
	expect(m.cmdCloseMask, "empty command=close header button renders close icon mask").toContain("url(");
	expect(m.cmdCloseOrder, "direct header close icon gets order: 1").toBe("1");
	expect(m.nestedPrevOrder, "nested rel=prev inside wrapper does not get header direct-child order").toBe("0");
	expect(m.nestedPrevFlexShrink, "nested rel=prev inside wrapper does not get header direct-child flex: 0 0 auto").toBe("1");
	expect(m.footerCancelBg, "labelled footer command=close stays neutral button").not.toBe("rgba(0, 0, 0, 0)");
	expect(m.footerCancelMask, "labelled footer command=close does not render close icon mask").toBe("none");
	expect(m.lblLegacyColor, "label[aria-disabled=true] no longer alters label colour").toBe(m.lblPlainColor);
	expect(m.lblLegacyPointer, "label[aria-disabled=true] no longer sets pointer-events: none").not.toBe("none");
});
