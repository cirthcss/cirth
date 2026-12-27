const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

const projectRoot = path.join(__dirname, "..");
const read = (/** @type {string} */ file) =>
	fs.readFileSync(path.join(projectRoot, file), "utf8");

const css = read("dist/cirth.css");
const scopedCss = read("dist/cirth.scoped.css");
const materialCss = read("dist/presets/material.css");
const metroCss = read("dist/presets/metro.css");

// C.1 (A3-05, Decision 5): .outline family and --cirth-button-outline-border-color
// removed from all builds and presets; .contrast, .secondary and .ghost retained.
test("C.1 (A3-05): .outline and --cirth-button-outline-border-color are removed while .contrast and .ghost stay intact", async ({
	page,
}) => {
	for (const file of [
		"dist/cirth.css",
		"dist/cirth.min.css",
		"dist/cirth.scoped.css",
		"dist/cirth.classless.css",
		"dist/presets/material.css",
		"dist/presets/metro.css",
	]) {
		const content = read(file);
		expect(content, `${file} has no .outline selector`).not.toMatch(/\.outline\b/);
		expect(content, `${file} has no --cirth-button-outline-border-color`).not.toContain(
			"--cirth-button-outline-border-color",
		);
	}

	await setContent(
		page,
		`<style>${css}</style>
		<article>
			<button id="primary" type="button">Save</button>
			<button id="sec" type="button" class="secondary">Cancel</button>
			<button id="con" type="button" class="contrast">Contrast</button>
			<button id="gh" type="button" class="ghost">Ghost</button>
			<button id="gh-d" type="button" class="ghost danger">Remove</button>
		</article>`,
	);

	const m = await page.evaluate(() => {
		const g = (/** @type {string} */ id) =>
			getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		return {
			primaryBg: g("primary").backgroundColor,
			secBg: g("sec").backgroundColor,
			secBorder: g("sec").borderTopColor,
			conBg: g("con").backgroundColor,
			ghBg: g("gh").backgroundColor,
			ghDangerColor: g("gh-d").color,
		};
	});

	expect(m.conBg).not.toBe(m.primaryBg);
	expect(m.secBorder).not.toBe("rgba(0, 0, 0, 0)");
	expect(m.ghBg).toBe("rgba(0, 0, 0, 0)");
	expect(m.ghDangerColor).not.toBe(m.primaryBg);

	// Scoped and presets parse cleanly with .contrast retained
	expect(scopedCss).toContain(".contrast");
	expect(materialCss.length).toBeGreaterThan(0);
	expect(metroCss.length).toBeGreaterThan(0);
});

// C.2 (A3-01, A3-02, A3-03, A3-04, A3-08, A1-31): dead tokens, motion primitives,
// preset hook promotion/consolidation, internal icon slots, and 13px font-size-sm.
test("C.2: dead tokens, unused motion primitives, internal icon slots and retired micro-hooks are removed; preset hooks live on :root and font-size-sm is 13px", async ({
	page,
}) => {
	const removedTokens = [
		// A3-01 dead root tokens
		"--cirth-typography-spacing-vertical",
		"--cirth-secondary-border",
		"--cirth-secondary-border-active",
		"--cirth-secondary-on-surface",
		"--cirth-error-active",
		"--cirth-success-active",
		"--cirth-warning-active",
		"--cirth-elevation-2",
		"--cirth-z-index-modal-backdrop",
		"--cirth-z-index-sticky",
		// A3-02 unused motion primitives
		"--cirth-duration-fast",
		"--cirth-duration-slow",
		"--cirth-duration-slower",
		"--cirth-ease-linear",
		"--cirth-ease-in",
		"--cirth-ease-in-out",
		// A3-03 consolidated/removed micro-hooks
		"--cirth-switch-border-radius",
		"--cirth-switch-thumb-border-radius",
		"--cirth-range-thumb-border-radius",
		"--cirth-segmented-border-radius",
		"--cirth-segmented-selected-box-shadow",
		"--cirth-segmented-divider-color",
		"--cirth-segmented-selected-inset",
		// A3-04 internal icon slots
		"--cirth-icon-height",
		"--cirth-icon-position",
		"--cirth-icon-width",
	];

	const distFiles = [
		"dist/cirth.css",
		"dist/cirth.classless.css",
		"dist/cirth.scoped.css",
		"dist/cirth.classless.scoped.css",
		"dist/presets/material.css",
		"dist/presets/metro.css",
	];
	for (const file of distFiles) {
		const content = read(file);
		for (const token of removedTokens) {
			expect(content, `${file} omits ${token}`).not.toMatch(
				new RegExp(`${token}(?![a-z0-9-])`),
			);
		}
	}

	// A3-03: every custom property set by material.css or metro.css is also declared
	// in cirth.css (:root / scheme-roots) and present in DTCG light & dark exports.
	const coreDecls = new Set(
		[...css.matchAll(/(--cirth-[a-z0-9-]+)\s*:/g)].map((m) => m[1]),
	);
	const lightTokensRaw = read("dist/tokens/light.tokens.json");
	const darkTokensRaw = read("dist/tokens/dark.tokens.json");
	const collectDtcg = (/** @type {any} */ obj, /** @type {Set<string>} */ out) => {
		if (!obj || typeof obj !== "object") return;
		if (obj.$extensions?.["com.github.cirthcss"]?.unrepresented) {
			for (const name of Object.keys(obj.$extensions["com.github.cirthcss"].unrepresented)) {
				out.add(`--cirth-${name}`);
			}
		}
		for (const [k, v] of Object.entries(obj)) {
			if (k.startsWith("$")) continue;
			if (v && typeof v === "object" && "$value" in v) out.add(`--cirth-${k}`);
			else collectDtcg(v, out);
		}
	};
	const lightSet = new Set();
	const darkSet = new Set();
	collectDtcg(JSON.parse(lightTokensRaw), lightSet);
	collectDtcg(JSON.parse(darkTokensRaw), darkSet);

	for (const preset of ["dist/presets/material.css", "dist/presets/metro.css"]) {
		const presetCss = read(preset);
		const presetDecls = new Set(
			[...presetCss.matchAll(/(--cirth-[a-z0-9-]+)\s*:/g)].map((m) => m[1]),
		);
		for (const token of presetDecls) {
			expect(coreDecls, `${preset} token ${token} is declared in cirth.css`).toContain(token);
			expect(lightSet, `${preset} token ${token} is in light.tokens.json`).toContain(token);
			expect(darkSet, `${preset} token ${token} is in dark.tokens.json`).toContain(token);
		}
	}

	// A1-31 (Decision 6): xs (12) < sm (13) < md (14) strictly increasing
	await setContent(
		page,
		`<style>${css}</style><main class="container">
			<span id="xs" style="font-size: var(--cirth-font-size-xs)">XS</span>
			<span id="sm" style="font-size: var(--cirth-font-size-sm)">SM</span>
			<span id="md" style="font-size: var(--cirth-font-size-md)">MD</span>
		</main>`,
	);
	const sizes = await page.evaluate(() => ({
		xs: Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById("xs"))).fontSize),
		sm: Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById("sm"))).fontSize),
		md: Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById("md"))).fontSize),
	}));
	expect(sizes.xs).toBeCloseTo(12, 1);
	expect(sizes.sm).toBeCloseTo(13, 1);
	expect(sizes.md).toBeCloseTo(14, 1);
	expect(sizes.xs).toBeLessThan(sizes.sm);
	expect(sizes.sm).toBeLessThan(sizes.md);
});

// C.3 (A1-07/A3-06, A1-20, A3-07, A2-11): summary.button, narrowed role=search
// and aria-busy, editorial residues moved/removed, compact input[type=color].
test("C.3: summary.button replaces summary[role=button], role=search is classless-only, aria-busy targets controls/:empty, editorial residues leave core, and input[type=color] is compact", async ({
	page,
}) => {
	const classlessCss = read("dist/cirth.classless.css");
	const editorialCss = read("dist/cirth.editorial.css");

	// A3-07: redundant blockquote alias tokens removed from dist and DTCG
	for (const token of [
		"--cirth-blockquote-border-color",
		"--cirth-blockquote-footer-color",
	]) {
		expect(css).not.toContain(token);
		expect(read("dist/tokens/light.tokens.json")).not.toContain(
			token.replace("--cirth-", ""),
		);
	}

	await setContent(
		page,
		`<style>${css}${editorialCss}</style>
		<main class="container">
			<details><summary id="sum-btn" class="button secondary">Button summary</summary><p>Panel</p></details>
			<details><summary id="sum-role" role="button">Legacy role summary</summary><p>Panel</p></details>
			<form id="bare-search" role="search"><input id="bare-in" type="search" aria-label="Q"><button id="bare-go" type="submit">Go</button></form>
			<form id="grp-search" role="search" class="group"><input id="grp-in" type="search" aria-label="Q"><button id="grp-go" type="submit">Go</button></form>
			<button id="busy-btn" type="button" aria-busy="true">Saving</button>
			<div id="busy-empty" aria-busy="true" aria-label="Loading"></div>
			<section id="busy-sec" aria-busy="true"><p>Content</p></section>
			<table id="busy-tbl" aria-busy="true"><tbody><tr><td>Row</td></tr></tbody></table>
			<ul id="core-list"><li id="core-li">Item</li></ul>
			<article id="ed-region" class="editorial"><p>Editorial text</p></article>
			<form><label>Accent <input id="color-in" type="color" value="#0172ad"></label></form>
			<div class="group"><input id="group-color" type="color" value="#0172ad" aria-label="Swatch"><input id="group-hex" type="text" value="#0172ad" aria-label="Hex"></div>
			<select id="multi-sel" multiple><optgroup label="Group"><option id="multi-opt">One</option></optgroup></select>
			<aside><nav aria-label="Side"><ul><li><details><summary id="nav-sum-btn" class="button">Sidebar Action</summary><p>Detail</p></details></li></ul></nav></aside>
		</main>`,
	);

	const m = await page.evaluate(() => {
		const g = (/** @type {string} */ id, /** @type {string | null} */ p = null) =>
			getComputedStyle(/** @type {Element} */ (document.getElementById(id)), p);
		return {
			sumBtnBg: g("sum-btn").backgroundColor,
			sumBtnTextAlign: g("sum-btn").textAlign,
			sumRoleBg: g("sum-role").backgroundColor,
			navSumBtnColor: g("nav-sum-btn").color,
			navSumBtnBg: g("nav-sum-btn").backgroundColor,
			bareDisplay: g("bare-search").display,
			bareGoRadius: g("bare-go").borderStartStartRadius,
			grpDisplay: g("grp-search").display,
			grpGoRadius: g("grp-go").borderStartStartRadius,
			busyBtnBefore: g("busy-btn", "::before").content,
			busyEmptyBefore: g("busy-empty", "::before").content,
			busySecBefore: g("busy-sec", "::before").content,
			busyTblBefore: g("busy-tbl", "::before").content,
			coreLiStyle: g("core-li").listStyleType,
			htmlRendering: getComputedStyle(document.documentElement).textRendering,
			edRendering: g("ed-region").textRendering,
			colorDisplay: g("color-in").display,
			colorWidth: /** @type {Element} */ (document.getElementById("color-in")).getBoundingClientRect().width,
			groupColorWidth: /** @type {Element} */ (document.getElementById("group-color")).getBoundingClientRect().width,
			groupHexWidth: /** @type {Element} */ (document.getElementById("group-hex")).getBoundingClientRect().width,
			multiOptPadTop: Number.parseFloat(g("multi-opt").paddingTop),
			multiOptFontSize: Number.parseFloat(g("multi-opt").fontSize),
			multiOptFontWeight: Number.parseFloat(g("multi-opt").fontWeight),
		};
	});

	// A1-07 / A3-06 (including inside sidebar nav)
	expect(m.sumBtnBg).not.toBe("rgba(0, 0, 0, 0)");
	expect(m.sumBtnTextAlign).toBe("start");
	expect(m.sumRoleBg).toBe("rgba(0, 0, 0, 0)");
	expect(m.navSumBtnBg).not.toBe("rgba(0, 0, 0, 0)");
	expect(m.navSumBtnColor).toMatch(/^(rgb\(255, 255, 255\)|oklch\(1 0 0\))$/);

	// A1-20 (classes build): bare role=search is NOT a joined group; .group IS
	expect(m.bareDisplay).not.toMatch(/flex/);
	expect(m.bareGoRadius).not.toBe("0px");
	expect(m.grpDisplay).toMatch(/^(inline-)?flex$/);
	expect(m.grpGoRadius).toBe("0px");

	// A1-20 (aria-busy): controls & :empty get ::before; non-empty structural containers do not
	expect(m.busyBtnBefore).not.toBe("none");
	expect(m.busyEmptyBefore).not.toBe("none");
	expect(m.busySecBefore).toBe("none");
	expect(m.busyTblBefore).toBe("none");

	// A3-07: disc in core, optimizeLegibility moved from html to .editorial
	expect(m.coreLiStyle).toBe("disc");
	expect(m.htmlRendering.toLowerCase()).not.toBe("optimizelegibility");
	expect(m.edRendering.toLowerCase()).toBe("optimizelegibility");

	// A2-11: compact block color input (~56px, stays compact in .group) & reset multiple optgroup option
	expect(m.colorDisplay).toBe("block");
	expect(m.colorWidth).toBeGreaterThanOrEqual(44);
	expect(m.colorWidth).toBeLessThan(80);
	expect(m.groupColorWidth).toBeLessThan(80);
	expect(m.groupHexWidth).toBeGreaterThan(m.groupColorWidth * 2);
	expect(m.multiOptPadTop).toBeGreaterThan(0);
	expect(m.multiOptFontSize).toBeCloseTo(14, 0);
	expect(m.multiOptFontWeight).toBe(400);

	// A1-07 forced-colors: summary.button::after uses CanvasText (GrayText when aria-disabled)
	expect(css).toMatch(/summary\.button[\s\S]*forced-colors:\s*active/);

	// A1-20 (classless build): bare role=search remains a joined group
	await setContent(
		page,
		`<style>${classlessCss}</style><main><form id="cl-search" role="search"><input type="search" aria-label="Q"><button id="cl-go" type="submit">Go</button></form></main>`,
	);
	const cl = await page.evaluate(() => ({
		display: getComputedStyle(/** @type {Element} */ (document.getElementById("cl-search"))).display,
		radius: getComputedStyle(/** @type {Element} */ (document.getElementById("cl-go"))).borderStartStartRadius,
	}));
	expect(cl.display).toMatch(/^(inline-)?flex$/);
	expect(cl.radius).toBe("0px");
});
