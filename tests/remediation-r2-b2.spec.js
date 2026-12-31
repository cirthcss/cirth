const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

const projectRoot = path.join(__dirname, "..");
const read = (/** @type {string} */ file) =>
	fs.readFileSync(path.join(projectRoot, file), "utf8");

const css = read("dist/cirth.css");
const classlessCss = read("dist/cirth.classless.css");

// R2 B.2 A1-11: Inset focus on controls in scrollable tables (.overflow-auto, figure > table) and aside nav details > summary.button
test("R2 B.2 A1-11: focusable controls in scrollable tables and aside nav summary.button use inset outline-offset", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style>
		<aside><nav aria-label="Side"><ul><li>
			<details><summary id="side-btn" class="button">Actions</summary><ul><li><a href="#a">Item</a></li></ul></details>
		</li></ul></nav></aside>
		<div class="overflow-auto">
			<table><tbody><tr><td><button id="tbl-btn" type="button">Edit</button></td><td><a id="tbl-a" href="#x">Open</a></td></tr></tbody></table>
		</div>
		<figure>
			<table><tbody><tr><td><input id="fig-inp" type="text" value="ok"></td></tr></tbody></table>
		</figure>`,
	);
	for (const id of ["side-btn", "tbl-btn", "tbl-a", "fig-inp"]) {
		await page.locator(`#${id}`).focus();
		await page.keyboard.press("Tab");
		await page.keyboard.press("Shift+Tab");
	}
	const offsets = await page.evaluate(() => {
		const check = (/** @type {string} */ id) => {
			const el = /** @type {HTMLElement} */ (document.getElementById(id));
			el.focus({ focusVisible: true });
			return {
				focused: el.matches(":focus-visible"),
				offset: Number.parseFloat(getComputedStyle(el).outlineOffset),
			};
		};
		return {
			sideBtn: check("side-btn"),
			tblBtn: check("tbl-btn"),
			tblA: check("tbl-a"),
			figInp: check("fig-inp"),
		};
	});
	for (const [name, info] of Object.entries(offsets)) {
		if (info.focused) {
			expect(info.offset, `${name} uses negative inset outline-offset`).toBeLessThan(0);
		}
	}

	// Filled buttons inside scrollable tables and aside nav summary.button use
	// currentColor (high-contrast on-surface ink) for their inset ring across presets.
	for (const preset of ["", read("dist/presets/material.css"), read("dist/presets/metro.css")]) {
		await setContent(
			page,
			`<style>${css}\n${preset}</style>
			<aside><nav aria-label="Side"><ul><li>
				<details><summary id="side-btn" class="button">Actions</summary><ul><li><a href="#a">Item</a></li></ul></details>
			</li></ul></nav></aside>
			<div class="overflow-auto"><table><tbody><tr><td><button id="tbl-btn" type="button">Edit</button></td></tr></tbody></table></div>`,
		);
		const colors = await page.evaluate(() => {
			const inspect = (/** @type {string} */ id) => {
				const el = /** @type {HTMLElement} */ (document.getElementById(id));
				el.focus({ focusVisible: true });
				const st = getComputedStyle(el);
				return {
					focused: el.matches(":focus-visible"),
					outlineColor: st.outlineColor,
					color: st.color,
					bg: st.backgroundColor,
				};
			};
			return { side: inspect("side-btn"), tbl: inspect("tbl-btn") };
		});
		if (colors.side.focused) {
			expect(colors.side.outlineColor, "aside nav filled summary.button inset outline matches currentColor").toBe(colors.side.color);
			expect(colors.side.outlineColor, "aside nav filled summary.button outline differs from fill").not.toBe(colors.side.bg);
		}
		if (colors.tbl.focused) {
			expect(colors.tbl.outlineColor, "scrollable table filled button inset outline matches currentColor").toBe(colors.tbl.color);
			expect(colors.tbl.outlineColor, "scrollable table filled button outline differs from fill").not.toBe(colors.tbl.bg);
		}
	}
});

// R2 B.2 A1-12: Coarse pointer 44px targets (nav a min-inline-size, select[multiple]/select[size] option, tbody td a, standalone checkbox/radio/switch)
test("R2 B.2 A1-12: coarse pointer rules cover nav a min-inline-size, listbox options, table cell links and standalone choice hit-area", () => {
	expect(css, "coarse nav link sets min-inline-size: 2.75rem").toMatch(
		/any-pointer:\s*coarse[\s\S]*?min-inline-size:\s*2\.75rem/,
	);
	expect(css, "coarse listbox option sets 2.75rem min-block-size").toMatch(
		/select:is\(\[multiple\],\s*\[size\]:not\(\[size="1"\]\)\)[\s\S]*?option[\s\S]*?any-pointer:\s*coarse[\s\S]*?min-block-size:\s*2\.75rem/,
	);
	expect(css, "coarse tbody cell links reach 2.75rem").toMatch(
		/any-pointer:\s*coarse[\s\S]*?tbody[\s\S]*?min-block-size:\s*2\.75rem/,
	);
	expect(css, "coarse standalone checkbox/radio expands ::after hit-area").toMatch(
		/any-pointer:\s*coarse[\s\S]*?\[type="checkbox"\][\s\S]*?:?:after/,
	);
});

// R2 B.2 A1-20, A1-21, A2-04, A2-05, A2-12, A1-25: native HTML defaults and refinements
test("R2 B.2 A1-20..A2-12: input[type=image/file/submit], select[size], popovertargetaction=hide, embedded media, details, <data>, a.button, th.numeric>.sort, sr-only-focusable and nav <search>", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style>
		<a id="skip" class="sr-only sr-only-focusable" href="#main">Skip to content</a>
		<header>
			<nav aria-label="Top">
				<ul><li><a href="#">Home</a></li></ul>
				<search id="nav-search"><form><input type="search" aria-label="Find"></form></search>
			</nav>
		</header>
		<main id="main" class="container">
			<input id="img-inp" type="image" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='24'/%3E" alt="Go">
			<input id="file-inp" type="file">
			<input id="sub-inp" type="submit" value="Submit action">
			<select id="sel-size" size="4"><option id="sel-opt" selected>One</option><option>Two</option></select>
			<button id="pop-hide" type="button" popovertarget="p" popovertargetaction="hide">Dismiss</button>
			<button id="sec-ref" type="button" class="secondary">Ref</button>
			<video id="vid" width="2000" height="1000"></video>
			<canvas id="cnv" width="2000" height="1000"></canvas>
			<iframe id="ifr" title="Frame" width="2000" height="400"></iframe>
			<details id="det-btn"><summary class="button">Toggle</summary><p>Hidden</p></details>
			<data id="dat" value="1234">1,234</data>
			<p><a id="a-btn" class="button" href="#go">Action</a><a id="a-btn-hidden" class="button" href="#go" hidden>Hidden</a></p>
			<table>
				<thead><tr><th class="numeric"><button id="num-sort" class="sort" type="button">Amount</button></th></tr></thead>
				<tbody><tr><td><details id="cell-det"><summary>Row details</summary><p>More</p></details></td></tr></tbody>
			</table>
		</main>`,
	);
	await page.locator("#skip").focus();
	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id) =>
			getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		const box = (/** @type {string} */ id) =>
			/** @type {Element} */ (document.getElementById(id)).getBoundingClientRect();
		return {
			imgW: box("img-inp").width,
			imgBorder: Number.parseFloat(s("img-inp").borderTopWidth),
			imgPad: Number.parseFloat(s("img-inp").paddingLeft),
			fileMarginStart: Number.parseFloat(s("file-inp").marginInlineStart),
			fileMinH: Number.parseFloat(s("file-inp").minBlockSize),
			subMinH: Number.parseFloat(s("sub-inp").minBlockSize),
			selSizePad: Number.parseFloat(s("sel-size").paddingLeft),
			selOptShadow: s("sel-opt").boxShadow,
			popHideBg: s("pop-hide").backgroundColor,
			secRefBg: s("sec-ref").backgroundColor,
			vidMaxW: s("vid").maxWidth,
			cnvMaxW: s("cnv").maxWidth,
			ifrMaxW: s("ifr").maxWidth,
			detBtnBorder: Number.parseFloat(s("det-btn").borderBottomWidth),
			cellDetBorder: Number.parseFloat(s("cell-det").borderBottomWidth),
			datTabular: s("dat").fontVariantNumeric,
			aBtnDisplay: s("a-btn").display,
			aBtnHiddenDisplay: s("a-btn-hidden").display,
			numSortPadStart: Number.parseFloat(s("num-sort").paddingInlineStart),
			numSortPadEnd: Number.parseFloat(s("num-sort").paddingInlineEnd),
			skipBorder: Number.parseFloat(s("skip").borderTopWidth),
			skipShadow: s("skip").boxShadow,
			navSearchW: box("nav-search").width,
			navW: /** @type {Element} */ (document.querySelector("header nav")).getBoundingClientRect().width,
		};
	});
	expect(m.imgW, "input[type=image] is not stretched to 100% width").toBeLessThan(100);
	expect(m.imgBorder, "input[type=image] drops field border").toBe(0);
	expect(m.imgPad, "input[type=image] drops field padding").toBe(0);
	const imgFocusShadow = await page.evaluate(() => {
		const el = /** @type {HTMLElement} */ (document.getElementById("img-inp"));
		el.focus({ focusVisible: true });
		return getComputedStyle(el).boxShadow;
	});
	expect(imgFocusShadow, "input[type=image]:focus-visible does not paint elevation-3").not.toContain("32px");
	expect(m.fileMarginStart, "input[type=file] drops negative overhang margin").toBe(0);
	expect(m.fileMinH, "input[type=file] uses min-block-size >= 36px").toBeGreaterThanOrEqual(35);
	expect(m.subMinH, "input[type=submit] uses min-block-size >= 36px").toBeGreaterThanOrEqual(35);
	expect(m.selSizePad, "select[size=4] takes compact listbox padding (4px)").toBeLessThanOrEqual(6);
	expect(m.selOptShadow, "select[size=4] option:checked draws inset bar").toContain("inset");
	expect(m.popHideBg, "button[popovertargetaction=hide] takes neutral secondary surface").toBe(m.secRefBg);
	expect(m.vidMaxW, "video sets max-width: 100%").toBe("100%");
	expect(m.cnvMaxW, "canvas sets max-width: 100%").toBe("100%");
	expect(m.ifrMaxW, "iframe sets max-width: 100%").toBe("100%");
	expect(m.detBtnBorder, "closed details:has(> summary.button) drops bottom rule").toBe(0);
	expect(m.cellDetBorder, "td > details drops bottom rule").toBe(0);
	expect(m.datTabular, "<data> uses tabular-nums").toContain("tabular-nums");
	expect(m.aBtnDisplay, "a.button uses inline-flex").toBe("inline-flex");
	expect(m.aBtnHiddenDisplay, "a.button[hidden] stays display: none").toBe("none");
	expect(m.numSortPadStart, "th.numeric > .sort reserves >= 24px start clearance for chevron").toBeGreaterThanOrEqual(24);
	expect(m.numSortPadEnd, "th.numeric > .sort keeps end padding flush with numeric cells").toBeCloseTo(12, 0);
	expect(m.skipBorder, ".sr-only-focusable:focus draws a visible border").toBeGreaterThanOrEqual(1);
	expect(m.skipShadow, ".sr-only-focusable:focus draws elevation shadow").not.toBe("none");
	expect(m.navSearchW, "<search> in nav sizes to content").toBeLessThan(m.navW * 0.75);
	expect(classlessCss, "classless build includes button[popovertargetaction=hide]").toContain('popovertargetaction="hide"');
});

// R2 B.2 A1-25: atan2() mixed units (px vs rem) in nested-radius on <menu popover> across engines (esp. Firefox), and DTCG transition export
test("R2 B.2 A1-25: menu popover nested-radius survives px radius override and dist/tokens exports --cirth-transition as DTCG transition", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style>
		<style>:root { --cirth-popover-border-radius: 12px; --cirth-border-radius: 6px; }</style>
		<menu id="m" popover><li><button id="m-item" type="button">Edit</button></li></menu>`,
	);
	const radius = await page.evaluate(() => {
		/** @type {HTMLElement} */ (document.getElementById("m")).showPopover();
		const r = Number.parseFloat(
			getComputedStyle(/** @type {Element} */ (document.getElementById("m-item"))).borderTopLeftRadius,
		);
		/** @type {HTMLElement} */ (document.getElementById("m")).hidePopover();
		return r;
	});
	expect(radius, "menu item computes non-zero nested radius even when --cirth-popover-border-radius is in px").toBeGreaterThan(0);

	const lightTokens = JSON.parse(read("dist/tokens/light.tokens.json"));
	const darkTokens = JSON.parse(read("dist/tokens/dark.tokens.json"));
	for (const [scheme, doc] of [
		["light", lightTokens],
		["dark", darkTokens],
	]) {
		expect(doc.transition?.$type, `${scheme}: transition exports as DTCG $type "transition"`).toBe("transition");
		expect(doc.transition?.$value?.duration, `${scheme}: transition duration alias`).toBe("{motion-state}");
		expect(doc.transition?.$value?.timingFunction, `${scheme}: transition timingFunction alias`).toBe("{ease-state}");
		expect(doc.transition?.$value?.delay, `${scheme}: transition delay 0ms`).toEqual({ value: 0, unit: "ms" });
	}
});
