const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

const projectRoot = path.join(__dirname, "..");
const read = (/** @type {string} */ file) =>
	fs.readFileSync(path.join(projectRoot, file), "utf8");

const css = read("dist/cirth.css");
const classlessCss = read("dist/cirth.classless.css");
const presets = {
	default: "",
	material: read("dist/presets/material.css"),
	metro: read("dist/presets/metro.css"),
};

/**
 * Compute WCAG 2.1 contrast ratio between two CSS colour strings painted on a canvas.
 * @param {import("@playwright/test").Page} page
 * @param {string} fg
 * @param {string} bg
 */
const contrastRatio = (page, fg, bg) =>
	page.evaluate(
		([a, b]) => {
			const c = document.createElement("canvas");
			c.width = c.height = 1;
			const g = /** @type {CanvasRenderingContext2D} */ (c.getContext("2d"));
			const rgb = (/** @type {string} */ color) => {
				g.clearRect(0, 0, 1, 1);
				g.fillStyle = "#fff";
				g.fillRect(0, 0, 1, 1);
				g.fillStyle = color;
				g.fillRect(0, 0, 1, 1);
				return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3);
			};
			const lum = (/** @type {number[]} */ ch) =>
				ch
					.map((v) => {
						const n = v / 255;
						return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
					})
					.reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
			const [hi, lo] = [lum(rgb(a)), lum(rgb(b))].sort((x, y) => y - x);
			return (hi + 0.05) / (lo + 0.05);
		},
		[fg, bg],
	);

// R2 B.1 A1-23: Dialog header uses flex layout with .close after title (and legacy .close first), zero float, subtitle <p> and <hgroup>
test("R2 B.1 A1-23: dialog header uses flex layout, supports .close after title, subtitle <p> and <hgroup> without float", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style>
		<dialog id="d1" open>
			<article>
				<header id="h1">
					<h2 id="t1">Delete project</h2>
					<button id="c1" type="button" class="close" aria-label="Close"></button>
				</header>
				<p>Body</p>
			</article>
		</dialog>
		<dialog id="d2" open>
			<article>
				<header id="h2">
					<h2 id="t2">Rename workspace</h2>
					<p id="sub2">Visible to all members.</p>
					<button id="c2" type="button" class="close" aria-label="Close"></button>
				</header>
				<p>Body</p>
			</article>
		</dialog>
		<dialog id="d3" open>
			<article>
				<header id="h3">
					<button id="c3" type="button" class="close" aria-label="Close"></button>
					<hgroup id="hg3"><h2>Legacy order</h2><p>Subtitle</p></hgroup>
				</header>
				<p>Body</p>
			</article>
		</dialog>`,
	);
	const m = await page.evaluate(() => {
		const box = (/** @type {string} */ id) =>
			/** @type {Element} */ (document.getElementById(id)).getBoundingClientRect();
		const s = (/** @type {string} */ id) =>
			getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		return {
			h1Display: s("h1").display,
			c1Float: s("c1").cssFloat,
			c1RightOfT1: box("c1").left >= box("t1").right - 1,
			c1VertCenterDiff: Math.abs(
				box("c1").top + box("c1").height / 2 - (box("t1").top + box("t1").height / 2),
			),
			c2RightOfT2: box("c2").left >= box("t2").right - 1,
			sub2BelowT2: box("sub2").top >= box("t2").bottom - 1,
			c3RightOfHg3: box("c3").left >= box("hg3").right - 1,
		};
	});
	expect(m.h1Display, "dialog header uses flex layout").toBe("flex");
	expect(m.c1Float, ".close no longer uses float").toBe("none");
	expect(m.c1RightOfT1, ".close after title sits at inline end").toBe(true);
	expect(m.c1VertCenterDiff, ".close centers vertically on title").toBeLessThanOrEqual(2);
	expect(m.c2RightOfT2, ".close stays beside title when header has subtitle <p>").toBe(true);
	expect(m.sub2BelowT2, "subtitle <p> wraps cleanly below title row").toBe(true);
	expect(m.c3RightOfHg3, "legacy .close before <hgroup> still sits at inline end via flex order").toBe(true);
	expect(css, "hardcoded 28 / 22 dialog header formula is removed").not.toContain("var(--cirth-h2-font-size) * 28 / 22");
});

// R2 B.1 A2-06 + A1-11: Form wrapping <header>/<footer> in .card, <dialog><article><form>, and <dialog><form method="dialog">, plus a[href] in dialog footer and WCAG 2.4.11 sticky/scroll-padding
test("R2 B.1 A2-06 & A1-11: native form wrappers in card and dialog preserve bands, footer links, sticky threshold and scroll-padding", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	await setContent(
		page,
		`<style>${css}</style>
		<main class="container">
			<div class="grid" style="max-width: 900px">
				<section class="card" id="card-form-host">
					<form id="card-form">
						<header id="cf-hdr"><h2>Profile</h2></header>
						<label>Name <input type="text" value="Ada"></label>
						<footer id="cf-ftr"><button type="submit">Save</button><a id="cf-link" href="#">Cancel</a></footer>
					</form>
				</section>
				<section class="card" style="min-height: 260px">
					<header><h2>Tall sibling</h2></header>
					<p>Extra height</p>
					<footer><button type="button">OK</button></footer>
				</section>
			</div>
		</main>
		<dialog id="dlg-direct-form">
			<form method="dialog" id="direct-form-panel">
				<header id="df-hdr">
					<h2>Direct form modal</h2>
					<button id="df-close" type="button" class="close" aria-label="Close"></button>
				</header>
				<p>Body copy inside form method="dialog".</p>
				<footer id="df-ftr">
					<a id="df-link" href="#">Docs</a>
					<button type="submit" value="ok">Confirm</button>
				</footer>
			</form>
		</dialog>
		<dialog id="dlg-wrapped-form">
			<article id="wf-panel">
				<form id="wf-form">
					<header id="wf-hdr"><h2>Wrapped form modal</h2></header>
					${Array.from({ length: 18 }, (_, i) => `<p>Row ${i + 1}</p>`).join("")}
					<footer id="wf-ftr"><button type="submit">Save</button></footer>
				</form>
			</article>
		</dialog>`,
	);

	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id) =>
			getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		const box = (/** @type {string} */ id) =>
			/** @type {Element} */ (document.getElementById(id)).getBoundingClientRect();

		const d1 = /** @type {HTMLDialogElement} */ (document.getElementById("dlg-direct-form"));
		d1.showModal();
		const dfPanelStyle = s("direct-form-panel");
		const dfHdrDisplay = s("df-hdr").display;
		const dfHdrMarginLeft = Number.parseFloat(s("df-hdr").marginLeft);
		const dfFtrDisplay = s("df-ftr").display;
		const dfLinkHeight = box("df-link").height;
		const dfScrollPad = Number.parseFloat(dfPanelStyle.scrollPaddingBlockStart);
		d1.close();

		const d2 = /** @type {HTMLDialogElement} */ (document.getElementById("dlg-wrapped-form"));
		d2.showModal();
		const wfHdrPos = s("wf-hdr").position;
		const wfFtrPos = s("wf-ftr").position;
		const wfScrollPad = Number.parseFloat(s("wf-panel").scrollPaddingBlockStart);
		d2.close();

		return {
			cardFormMaxWidth: s("card-form").maxInlineSize,
			cfHdrMarginLeft: Number.parseFloat(s("cf-hdr").marginLeft),
			cfFtrDisplay: s("cf-ftr").display,
			cfFtrBottomGap: Math.abs(box("card-form-host").bottom - box("cf-ftr").bottom),
			dfPanelBorder: Number.parseFloat(dfPanelStyle.borderTopWidth),
			dfPanelRadius: Number.parseFloat(dfPanelStyle.borderTopLeftRadius),
			dfHdrDisplay,
			dfHdrMarginLeft,
			dfFtrDisplay,
			dfLinkHeight,
			dfScrollPad,
			wfHdrPos,
			wfFtrPos,
			wfScrollPad,
		};
	});

	expect(m.cardFormMaxWidth, "card > form:only-child drops 640px cap").toBe("none");
	expect(m.cfHdrMarginLeft, "card > form:only-child > header is full-bleed").toBeLessThan(0);
	expect(m.cfFtrDisplay, "card > form:only-child > footer keeps command-footer flex layout").toBe("flex");
	expect(m.cfFtrBottomGap, "card > form:only-child > footer pins to card bottom inside .grid").toBeLessThanOrEqual(2);
	expect(m.dfPanelBorder, "dialog > form:only-child paints modal border").toBeGreaterThanOrEqual(1);
	expect(m.dfPanelRadius, "dialog > form:only-child paints modal radius").toBeGreaterThan(0);
	expect(m.dfHdrDisplay, "dialog > form:only-child > header uses flex layout").toBe("flex");
	expect(m.dfHdrMarginLeft, "dialog > form:only-child > header is full-bleed").toBeLessThan(0);
	expect(m.dfFtrDisplay, "dialog footer with plain a[href] + button stays flex row").toBe("flex");
	expect(m.dfLinkHeight, "plain a[href] in dialog footer matches control height").toBeGreaterThanOrEqual(35);
	expect(m.dfScrollPad, "dialog scroll-padding-block >= 96px (6rem)").toBeGreaterThanOrEqual(95);
	expect(m.wfHdrPos, "dialog > article > form:only-child > header sticks at tall viewport").toBe("sticky");
	expect(m.wfFtrPos, "dialog > article > form:only-child > footer sticks at tall viewport").toBe("sticky");
	expect(m.wfScrollPad, "wrapped-form dialog panel keeps scroll-padding-block >= 96px").toBeGreaterThanOrEqual(95);

	// Below 30rem (480px) viewport height, sticky disables to satisfy WCAG 2.4.11
	await page.setViewportSize({ width: 800, height: 420 });
	const shortPos = await page.evaluate(() => {
		const d2 = /** @type {HTMLDialogElement} */ (document.getElementById("dlg-wrapped-form"));
		d2.showModal();
		const pos = getComputedStyle(/** @type {Element} */ (document.getElementById("wf-hdr"))).position;
		d2.close();
		return pos;
	});
	expect(shortPos, "sticky header disables below 30rem viewport height").not.toBe("sticky");
});

// R2 B.1 A1-10 & A2-02: .group refinements (select width beside input, invalid z-index: 1, direct >, split button divider, .ghost border, narrow wrap)
test("R2 B.1 A1-10 & A2-02: .group sizes select compactly beside input, lifts invalid z-index, scopes with >, draws split divider and styles .ghost", async ({
	page,
}) => {
	await page.setViewportSize({ width: 900, height: 720 });
	await setContent(
		page,
		`<style>${css}</style>
		<main class="container">
			<div class="group" id="g-select-input">
				<select id="g-sel"><option>https://</option></select>
				<input id="g-url" type="text" aria-invalid="true" value="bad">
				<button id="g-go" type="button">Go</button>
			</div>
			<div class="group" id="g-select-only">
				<select id="g-sel-only"><option>Region</option></select>
				<button type="button">Filter</button>
			</div>
			<div class="group" id="g-split">
				<button id="sp-main" type="button">Deploy</button>
				<button id="sp-caret" type="button" popovertarget="sp-menu" aria-label="More">▾</button>
				<menu id="sp-menu" popover><li><button id="sp-nested" type="button">Rollback</button></li></menu>
			</div>
			<div class="group" id="g-ghost">
				<input type="text" value="query">
				<button id="gh-btn" type="button" class="ghost">Clear</button>
			</div>
		</main>`,
	);
	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id) =>
			getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		const box = (/** @type {string} */ id) =>
			/** @type {Element} */ (document.getElementById(id)).getBoundingClientRect();
		/** @type {HTMLElement} */ (document.getElementById("sp-menu")).showPopover();
		const nestedMargin = Number.parseFloat(s("sp-nested").marginInlineStart);
		/** @type {HTMLElement} */ (document.getElementById("sp-menu")).hidePopover();
		return {
			selW: box("g-sel").width,
			urlW: box("g-url").width,
			selOnlyW: box("g-sel-only").width,
			urlZ: Number.parseInt(s("g-url").zIndex, 10),
			spMainBg: s("sp-main").backgroundColor,
			spCaretBorderStart: s("sp-caret").borderInlineStartColor,
			nestedMargin,
			ghBorderColor: s("gh-btn").borderTopColor,
		};
	});
	expect(m.selW, "select beside input sizes compactly (< half of input)").toBeLessThan(m.urlW * 0.5);
	expect(m.selOnlyW, "select paired only with button still fills group width").toBeGreaterThan(400);
	expect(m.urlZ, "invalid field inside .group lifts to z-index: 1").toBe(1);
	expect(m.spCaretBorderStart, "adjacent filled buttons show visible split divider").not.toBe(m.spMainBg);
	expect(m.nestedMargin, "direct > combinator leaves nested popover button margin untouched").toBe(0);
	expect(m.ghBorderColor, ".ghost button inside .group takes visible group border").not.toBe("rgba(0, 0, 0, 0)");
});

// R2 B.1 A1-25 & A2-03: form:has(:user-invalid) via token swap (no filter, explicit [type="submit"] only), aria-disabled form fields & labels, fieldset[inert]/form[inert]
test("R2 B.1 A1-25 & A2-03: form:has(:user-invalid) swaps tokens without filter on explicit [type=submit], styles aria-disabled controls/labels and scopes [inert]", async ({
	page,
}) => {
	for (const [presetName, presetCss] of Object.entries(presets)) {
		for (const scheme of /** @type {const} */ (["light", "dark"])) {
			await page.emulateMedia({ colorScheme: scheme });
			await setContent(
				page,
				`<html lang="en" data-theme="${scheme}"><head><style>${css}</style><style>${presetCss}</style></head><body>
					<main class="container">
						<form id="f-inv">
							<input id="f-email" type="email" required>
							<button id="f-submit" type="submit">Save</button>
							<button id="f-bare">Action</button>
						</form>
					</main>
				</body></html>`,
			);
			const before = await page.evaluate(() => ({
				subBg: getComputedStyle(/** @type {Element} */ (document.getElementById("f-submit"))).backgroundColor,
				bareBg: getComputedStyle(/** @type {Element} */ (document.getElementById("f-bare"))).backgroundColor,
			}));
			await page.locator("#f-email").fill("bad-email");
			await page.locator("#f-submit").focus();
			const after = await page.evaluate(() => {
				const sub = getComputedStyle(/** @type {Element} */ (document.getElementById("f-submit")));
				const bare = getComputedStyle(/** @type {Element} */ (document.getElementById("f-bare")));
				return {
					subFilter: sub.filter,
					subBg: sub.backgroundColor,
					subColor: sub.color,
					bareBg: bare.backgroundColor,
					bareFilter: bare.filter,
				};
			});
			expect(after.subFilter, `${presetName} ${scheme}: no filter stacking context on invalid submit`).toBe("none");
			expect(after.subBg, `${presetName} ${scheme}: explicit [type="submit"] swaps surface on :user-invalid`).not.toBe(before.subBg);
			expect(await contrastRatio(page, after.subColor, after.subBg), `${presetName} ${scheme}: muted invalid submit >= 4.5:1`).toBeGreaterThanOrEqual(4.5);
			expect(after.bareBg, `${presetName} ${scheme}: bare <button> without type="submit" keeps primary fill`).toBe(before.bareBg);
			expect(after.bareFilter, `${presetName} ${scheme}: bare <button> has no filter`).toBe("none");
		}
	}

	// aria-disabled on fields, label:has(+ :disabled), label:has([aria-disabled="true"]), and scoped [inert]
	await page.emulateMedia({ colorScheme: "light" });
	await setContent(
		page,
		`<style>${css}</style>
		<main class="container">
			<div id="global-inert" inert><p id="global-inert-p">Page behind modal</p></div>
			<form id="f-states">
				<label id="lbl-sib" for="inp-dis">Sibling disabled</label>
				<input id="inp-dis" type="text" disabled value="locked">
				<label id="lbl-wrap-ad">Wrapped aria-disabled <input id="inp-ad" type="text" aria-disabled="true" value="locked"></label>
				<select id="sel-ad" aria-disabled="true"><option>One</option></select>
				<textarea id="ta-ad" aria-disabled="true">Notes</textarea>
				<input id="inp-ok" type="text" value="active">
				<label id="lbl-ok" for="inp-ok">Active</label>
			</form>
			<fieldset id="fs-inert" inert>
				<legend id="fs-inert-leg">Inert group</legend>
				<label id="fs-inert-lbl">Field <input id="fs-inert-inp" type="text" value="x"></label>
			</fieldset>
			<form id="form-inert" inert>
				<label id="form-inert-lbl">Form inert <input id="form-inert-inp" type="text" value="y"></label>
			</form>
		</main>`,
	);
	const st = await page.evaluate(() => {
		const s = (/** @type {string} */ id) =>
			getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		return {
			globalInertOpacity: s("global-inert").opacity,
			globalInertColor: s("global-inert-p").color,
			inpDisBg: s("inp-dis").backgroundColor,
			inpDisColor: s("inp-dis").color,
			inpAdBg: s("inp-ad").backgroundColor,
			inpAdColor: s("inp-ad").color,
			inpAdCursor: s("inp-ad").cursor,
			inpAdPointerEvents: s("inp-ad").pointerEvents,
			selAdBg: s("sel-ad").backgroundColor,
			taAdBg: s("ta-ad").backgroundColor,
			lblSibColor: s("lbl-sib").color,
			lblWrapAdColor: s("lbl-wrap-ad").color,
			lblOkColor: s("lbl-ok").color,
			fsInertLegColor: s("fs-inert-leg").color,
			fsInertInpBg: s("fs-inert-inp").backgroundColor,
			formInertLblColor: s("form-inert-lbl").color,
			formInertInpBg: s("form-inert-inp").backgroundColor,
		};
	});
	expect(st.globalInertOpacity, "global [inert] is not dimmed").toBe("1");
	expect(st.inpAdBg, "input[aria-disabled] matches :disabled surface").toBe(st.inpDisBg);
	expect(st.inpAdColor, "input[aria-disabled] matches :disabled ink").toBe(st.inpDisColor);
	expect(st.inpAdCursor, "input[aria-disabled] shows not-allowed cursor").toBe("not-allowed");
	expect(st.inpAdPointerEvents, "input[aria-disabled] keeps pointer-events active").not.toBe("none");
	expect(st.selAdBg, "select[aria-disabled] matches :disabled surface").toBe(st.inpDisBg);
	expect(st.taAdBg, "textarea[aria-disabled] matches :disabled surface").toBe(st.inpDisBg);
	expect(st.lblSibColor, "label:has(+ :disabled) takes disabled color").not.toBe(st.lblOkColor);
	expect(st.lblWrapAdColor, "label:has([aria-disabled]) takes disabled color").toBe(st.lblSibColor);
	expect(st.fsInertLegColor, "fieldset[inert] > legend takes muted inactive color").toBe(st.lblSibColor);
	expect(st.fsInertInpBg, "fieldset[inert] control takes inactive surface").toBe(st.inpDisBg);
	expect(st.formInertLblColor, "form[inert] label takes muted inactive color").toBe(st.lblSibColor);
	expect(st.formInertInpBg, "form[inert] control takes inactive surface").toBe(st.inpDisBg);
	expect(classlessCss, "classless build also excludes filter: grayscale(1)").not.toContain("grayscale(1)");
});

// Reviewer regression guard: 320px long-title dialog header keeps .close on row 1,
// aria-disabled/inert checkboxes keep transparent outer border & disabled mark ink,
// and Material Dark checked checkbox/radio keeps high contrast on hover.
test("R2 B.1/B.4 reviewer guards: 320px dialog header, aria-disabled/inert choices and Material Dark hover", async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await setContent(
		page,
		`<style>${css}</style>
		<dialog id="dlg-narrow" open>
			<article>
				<header>
					<h2 id="narrow-title">Confirm permanent production database migration</h2>
					<button id="narrow-close" type="button" class="close" aria-label="Close"></button>
					<p id="narrow-sub">Review all affected replicas before proceeding.</p>
				</header>
				<p>Body</p>
			</article>
		</dialog>
		<form>
			<input id="cb-ad" type="checkbox" checked aria-disabled="true">
			<input id="rd-ad" type="radio" checked aria-disabled="true">
			<input id="sw-ad" type="checkbox" role="switch" checked aria-disabled="true">
		</form>
		<fieldset id="fs-inert-choices" inert>
			<input id="cb-inert" type="checkbox" checked>
			<button id="btn-inert" type="button">Submit</button>
		</fieldset>
		<div class="group">
			<button id="grp-pri" type="button">Save</button>
			<button id="grp-rst" type="reset">Reset</button>
		</div>`,
	);
	const m = await page.evaluate(() => {
		const box = (/** @type {string} */ id) =>
			/** @type {Element} */ (document.getElementById(id)).getBoundingClientRect();
		const s = (
			/** @type {string} */ id,
			/** @type {string | undefined} */ pseudo = undefined,
		) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)), pseudo);
		return {
			title: box("narrow-title"),
			close: box("narrow-close"),
			sub: box("narrow-sub"),
			cbAdBorder: s("cb-ad").borderTopColor,
			cbAdMark: s("cb-ad", "::before").backgroundColor,
			cbInertBorder: s("cb-inert").borderTopColor,
			cbInertMark: s("cb-inert", "::before").backgroundColor,
			swAdThumb: s("sw-ad", "::before").backgroundColor,
			btnInertBg: s("btn-inert").backgroundColor,
			grpPriBg: s("grp-pri").backgroundColor,
			grpRstBorderStart: s("grp-rst").borderInlineStartColor,
			grpPriBorderStart: s("grp-pri").borderInlineStartColor,
		};
	});
	expect(m.close.left, "320px long-title dialog keeps .close at inline-end of title").toBeGreaterThanOrEqual(m.title.right - 1);
	expect(m.sub.top, "subtitle sits below wrapped title").toBeGreaterThanOrEqual(m.title.bottom - 1);
	expect(m.cbAdBorder, "aria-disabled checkbox keeps transparent outer touch band").toBe("rgba(0, 0, 0, 0)");
	expect(m.cbInertBorder, "fieldset[inert] checkbox keeps transparent outer touch band").toBe("rgba(0, 0, 0, 0)");
	expect(m.cbAdMark, "aria-disabled checked checkbox uses disabled ink (not pure white)").not.toBe("rgb(255, 255, 255)");
	expect(m.cbInertMark, "fieldset[inert] checked checkbox uses disabled ink").toBe(m.cbAdMark);
	expect(m.swAdThumb, "aria-disabled checked switch thumb uses disabled ink").toBe(m.cbAdMark);
	expect(m.btnInertBg, "button inside fieldset[inert] is muted vs active primary").not.toBe(m.grpPriBg);
	expect(m.grpRstBorderStart, "neutral reset next to primary keeps neutral field seam").not.toBe(m.grpPriBorderStart);

	// Material Dark checked checkbox/radio hover contrast (>= 4.5:1)
	const materialCss = read("dist/presets/material.css");
	await page.emulateMedia({ colorScheme: "dark" });
	await setContent(
		page,
		`<style>${css}\n${materialCss}</style>
		<main data-theme="dark"><label><input id="mat-cb" type="checkbox" checked> Enabled</label></main>`,
	);
	await page.locator("#mat-cb").hover();
	const mat = await page.evaluate(() => {
		const cb = /** @type {Element} */ (document.getElementById("mat-cb"));
		return {
			bg: getComputedStyle(cb).backgroundColor,
			mark: getComputedStyle(cb, "::before").backgroundColor,
		};
	});
	expect(
		await contrastRatio(page, mat.mark, mat.bg),
		"Material Dark checked checkbox hover >= 4.5:1",
	).toBeGreaterThanOrEqual(4.5);
});
