const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// Anti-regression suite for Sub-lotto A.2 (Shadow DOM presets, dark contrast
// spinner, details clipping, button active shadow, contrast icons, RTL/:dir,
// date disabled, surface isolation, print dark subtrees, validation exclusions,
// modal alignment, avatar/badge/flow/functions details).

const root = path.join(__dirname, "..");

/** @param {string} file */
const read = (file) => {
	const target = path.join(root, "dist", file);
	if (!fs.existsSync(target)) {
		throw new Error(`remediation-a2.spec: dist/${file} not found: run \`npm run build\` first.`);
	}
	return fs.readFileSync(target, "utf8");
};

const css = read("cirth.css");
const scopedCss = read("cirth.scoped.css");
const editorialCss = read("cirth.editorial.css");
const materialCss = read("presets/material.css");
const metroCss = read("presets/metro.css");

// A1-04: cirth.scoped.css + preset material/metro inside Shadow DOM with :host([data-theme])
for (const [presetName, presetCss] of /** @type {const} */ ([
	["material", materialCss],
	["metro", metroCss],
])) {
	for (const theme of /** @type {const} */ (["light", "dark"])) {
		test(`A1-04 (${presetName}, ${theme}): scoped build + preset follows themed shadow host`, async ({
			page,
		}) => {
			const sheet = scopedCss + "\n" + presetCss;
			await page.emulateMedia({ colorScheme: "light" });
			await setContent(
				page,
				`<style>${sheet}</style><div class="cirth" data-theme="${theme}"><article id="card"><button id="btn">Save</button></article></div>`,
			);
			const expected = await page.evaluate(() => {
				const card = /** @type {Element} */ (document.getElementById("card"));
				const btn = /** @type {Element} */ (document.getElementById("btn"));
				return {
					cardBg: getComputedStyle(card).backgroundColor,
					btnBg: getComputedStyle(btn).backgroundColor,
					btnColor: getComputedStyle(btn).color,
				};
			});

			await setContent(page, `<div id="host" data-theme="${theme}"></div>`);
			const actual = await page.evaluate(([styles]) => {
				const host = /** @type {HTMLElement} */ (document.getElementById("host"));
				const shadow = host.attachShadow({ mode: "open" });
				shadow.innerHTML = `<style>${styles}</style><div class="cirth"><article id="card"><button id="btn">Save</button></article></div>`;
				const card = /** @type {Element} */ (shadow.getElementById("card"));
				const btn = /** @type {Element} */ (shadow.getElementById("btn"));
				return {
					cardBg: getComputedStyle(card).backgroundColor,
					btnBg: getComputedStyle(btn).backgroundColor,
					btnColor: getComputedStyle(btn).color,
				};
			}, [sheet]);

			expect(actual).toEqual(expected);
		});
	}
}

// A1-05: contrast ghost spinner in dark mode has no legacy filter: brightness(0)
test("A1-05: dark .contrast.ghost[aria-busy=true] has no filter: brightness(0) on ::before", async ({
	page,
}) => {
	expect(css).not.toContain("brightness(0)");
	await page.emulateMedia({ colorScheme: "dark" });
	await setContent(
		page,
		`<html lang="en" data-theme="dark"><head><style>${css}</style></head><body>
			<button id="cg" type="button" class="contrast ghost" aria-busy="true">Loading</button>
		</body></html>`,
	);
	const m = await page.locator("#cg").evaluate((el) => {
		const b = getComputedStyle(el, "::before");
		return { filter: b.filter, bg: b.backgroundColor, color: getComputedStyle(el).color };
	});
	expect(m.filter).toBe("none");
	expect(m.bg).toBe(m.color);
});

// A1-09: details::details-content guarded by interpolate-size and visible overflow when open
test("A1-09: open details does not keep overflow: hidden on ::details-content", async ({
	page,
}) => {
	expect(css).toMatch(/interpolate-size:\s*allow-keywords[\s\S]*?selector\(::details-content\)/);
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await setContent(
		page,
		`<style>${css}</style><main class="container">
			<details id="d" open><summary>More</summary><p><button type="button">Action</button></p></details>
		</main>`,
	);
	const overflow = await page.locator("#d").evaluate((el) => {
		const s = getComputedStyle(el, "::details-content");
		return s.overflow;
	});
	expect(overflow).not.toBe("hidden");
});

// A1-13: pressing .ghost stays flat (no raised hover shadow on :active)
test("A1-13: pressing .ghost and .ghost.secondary buttons keeps zero box-shadow", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style><main class="container">
			<button id="gh-sec" type="button" class="ghost secondary">Ghost secondary</button>
			<button id="gh" type="button" class="ghost">Ghost</button>
		</main>`,
	);
	for (const id of ["gh-sec", "gh"]) {
		const btn = page.locator(`#${id}`);
		const box = /** @type {{ x: number, y: number, width: number, height: number }} */ (await btn.boundingBox());
		await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
		await page.mouse.down();
		const shadow = await btn.evaluate((el) => getComputedStyle(el).boxShadow);
		await page.mouse.up();
		expect(shadow, `#${id} stays flat while :active`).toMatch(/^(none|rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)$/);
	}
});

// A1-14: filled icons in prefers-contrast: more, valid/invalid re-baked, reduced-motion in --cirth-icon-loading
test("A1-14: contrast icons use filled paths, valid/invalid are re-baked, and loading icon honors reduced motion", () => {
	const contrastBlock = css.slice(css.indexOf("@media (prefers-contrast: more)"));
	expect(contrastBlock).toContain("--cirth-icon-chevron:");
	expect(contrastBlock).toContain("--cirth-icon-valid:");
	expect(contrastBlock).toContain("--cirth-icon-invalid:");
	// No stroked legacy icons inside prefers-contrast: more
	expect(contrastBlock).not.toContain("stroke-linecap=");
	// Loading icon includes reduced-motion stop
	const loadingMatch = css.match(/--cirth-icon-loading:\s*url\("[^"]+"\);/);
	expect(loadingMatch?.[0] ?? "").toContain("prefers-reduced-motion");
});

// A1-16 & A1-26: RTL date/time via :dir(rtl), search :user-invalid both icons, disabled date fill
test("A1-16 & A1-26: RTL date icon position, nested dir, search :user-invalid icons, and disabled date fill", async ({
	page,
}) => {
	// Zero legacy [dir="rtl"] descendant selectors in compiled component rules (except [dir="rtl"] { direction: rtl })
	expect(css).not.toMatch(/\[dir="rtl"\]\s+[^{]/);

	await setContent(
		page,
		`<html lang="en" dir="rtl"><head><style>${css}</style></head><body><main class="container">
			<input id="d-rtl" type="date" value="2026-12-25">
			<div dir="ltr"><input id="d-nested-ltr" type="date" value="2026-12-25"></div>
			<input id="d-dis" type="date" value="2026-12-25" disabled>
			<input id="s-req" type="search" required>
			<button id="other" type="button">Blur</button>
		</main></body></html>`,
	);

	// RTL date icon sits near left edge (small x offset), nested LTR date icon sits near right edge
	const positions = await page.evaluate(() => ({
		rtl: getComputedStyle(/** @type {Element} */ (document.getElementById("d-rtl"))).backgroundPositionX,
		nestedLtr: getComputedStyle(/** @type {Element} */ (document.getElementById("d-nested-ltr"))).backgroundPositionX,
	}));
	expect(positions.rtl, "RTL date icon at left").toMatch(/^(12px|0%|calc\(0% \+ 12px\)|left)/);
	expect(positions.nestedLtr, "nested LTR date icon at right").not.toBe(positions.rtl);

	// Disabled date input takes disabled text color
	const dis = await page.evaluate(() => {
		const el = /** @type {Element} */ (document.getElementById("d-dis"));
		const s = getComputedStyle(el);
		const p = document.createElement("i");
		p.style.color = "var(--cirth-disabled-color)";
		document.body.append(p);
		const disabledColor = getComputedStyle(p).color;
		p.remove();
		return {
			disabledColor,
			textFill: s.webkitTextFillColor || s.color,
		};
	});
	expect(dis.textFill, "disabled date uses disabled text color").toBe(dis.disabledColor);

	// Trigger :user-invalid on search input
	await page.locator("#s-req").fill("a");
	await page.locator("#s-req").fill("");
	await page.locator("#other").click();
	const searchBg = await page.locator("#s-req").evaluate((el) => ({
		userInvalid: el.matches(":user-invalid"),
		bgImage: getComputedStyle(el).backgroundImage,
	}));
	expect(searchBg.userInvalid).toBe(true);
	expect(searchBg.bgImage.split("url(").length - 1, "search :user-invalid paints both search and invalid icons").toBe(2);
});

// A1-22: --cirth-surface-base reset, dialog > article isolation, striped & nav surface republish
test("A1-22: surface-base resets on nested cards, dialog isolates nested cards, and striped/nav republish surface", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style><main class="container">
			<div class="notice error">
				<article id="card-in-notice"><span class="badge" id="badge-in-nested-card">OK</span></article>
			</div>
			<article id="plain-card"><span class="badge" id="badge-in-plain-card">OK</span></article>
			<dialog id="dlg">
				<article id="dlg-panel">
					<article id="card-in-dlg"><p>Nested card</p></article>
				</article>
			</dialog>
			<article><table class="striped"><tbody><tr><td id="odd-cell">Odd</td></tr><tr><td id="even-cell">Even</td></tr></tbody></table></article>
		</main>`,
	);
	const m = await page.evaluate(() => {
		/** @type {HTMLDialogElement} */ (document.getElementById("dlg")).showModal();
		const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		const surf = (/** @type {string} */ id) => {
			const p = document.createElement("i");
			p.style.color = "var(--cirth-surface)";
			/** @type {Element} */ (document.getElementById(id)).append(p);
			const c = getComputedStyle(p).color;
			p.remove();
			return c;
		};
		return {
			nestedBadgeBg: s("badge-in-nested-card").backgroundColor,
			plainBadgeBg: s("badge-in-plain-card").backgroundColor,
			dlgShadow: s("dlg-panel").boxShadow,
			cardInDlgShadow: s("card-in-dlg").boxShadow,
			plainCardShadow: s("plain-card").boxShadow,
			oddSurface: surf("odd-cell"),
			evenSurface: surf("even-cell"),
		};
	});
	expect(m.nestedBadgeBg, "card inside notice resets --cirth-surface-base").toBe(m.plainBadgeBg);
	expect(m.cardInDlgShadow, "card inside dialog keeps card shadow, not modal elevation-4").toBe(m.plainCardShadow);
	expect(m.cardInDlgShadow).not.toBe(m.dlgShadow);
	expect(m.oddSurface, "striped odd cell republishes distinct --cirth-surface").not.toBe(m.evenSurface);

	// Material aside nav a[aria-current] republishes pill surface; Default keeps opaque surface
	for (const [name, sheet] of /** @type {const} */ ([["default", ""], ["material", materialCss]])) {
		await setContent(
			page,
			`<style>${css}</style><style>${sheet}</style><aside><nav><ul><li><a id="cur" href="#" aria-current="page">Home <span class="badge" id="nav-badge">3</span></a></li></ul></nav></aside>`,
		);
		const navSurf = await page.evaluate(() => {
			const cur = /** @type {Element} */ (document.getElementById("cur"));
			const p = document.createElement("i");
			p.style.color = "var(--cirth-surface)";
			cur.append(p);
			const surface = getComputedStyle(p).color;
			p.remove();
			const canvas = document.createElement("canvas");
			canvas.width = canvas.height = 1;
			const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));
			/** @param {string} c */
			const rgba = (c) => {
				g.clearRect(0, 0, 1, 1);
				g.fillStyle = c;
				g.fillRect(0, 0, 1, 1);
				return [...g.getImageData(0, 0, 1, 1).data];
			};
			return { surfaceRgba: rgba(surface), bgRgba: rgba(getComputedStyle(cur).backgroundColor) };
		});
		expect(navSurf.surfaceRgba[3], `${name} nav current --cirth-surface is opaque`).toBe(255);
		if (name === "material") {
			expect(navSurf.surfaceRgba, "material nav current republishes pill background").toEqual(navSurf.bgRgba);
		}
	}
});

// A1-25: print flattens [data-theme="dark"] descendants and prints URLs at meta size
test("A1-25: print flattens dark-themed descendants and uses --cirth-meta-font-size for link URLs", async ({
	page,
}) => {
	await page.emulateMedia({ media: "print", colorScheme: "light" });
	await setContent(
		page,
		`<style>${css}</style><main>
			<section data-theme="dark">
				<article id="dark-card"><p id="dark-text">Hello</p></article>
			</section>
			<p><a id="ext" href="https://example.com/docs">Docs</a></p>
		</main>`,
	);
	const m = await page.evaluate(() => ({
		cardBg: getComputedStyle(/** @type {Element} */ (document.getElementById("dark-card"))).backgroundColor,
		textColor: getComputedStyle(/** @type {Element} */ (document.getElementById("dark-text"))).color,
		urlSize: getComputedStyle(/** @type {Element} */ (document.getElementById("ext")), "::after").fontSize,
	}));
	expect(m.cardBg).toBe("rgba(0, 0, 0, 0)");
	expect(m.textColor).toMatch(/^(rgb\(0, 0, 0\)|oklch\(0 0 0\))$/);
	expect(m.urlSize).toBe("12px");
});

// A1-27: validation icons/padding exclude file, color, button inputs and select
test("A1-27: file, color, submit inputs and select do not get validation icon or extra padding", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style><main class="container">
			<input id="f-ok" type="file"><input id="f-bad" type="file" aria-invalid="true">
			<input id="c-bad" type="color" aria-invalid="true">
			<select id="sel-ok"><option>A</option></select>
			<select id="sel-bad" aria-invalid="true"><option>A</option></select>
		</main>`,
	);
	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		return {
			fileBg: s("f-bad").backgroundImage,
			colorBg: s("c-bad").backgroundImage,
			selOkPad: s("sel-ok").paddingInlineEnd,
			selBadPad: s("sel-bad").paddingInlineEnd,
		};
	});
	expect(m.fileBg).toBe("none");
	expect(m.colorBg).toBe("none");
	expect(m.selBadPad, "invalid select keeps normal chevron padding").toBe(m.selOkPad);
});

// A1-28: dialog .close vertical alignment with h2 and dialog form full width
test("A1-28: dialog .close centres on h2 and dialog form fills the modal interior", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await setContent(
		page,
		`<style>${css}</style>
		<dialog id="dlg" open><article id="panel">
			<header><button id="close" type="button" class="close" aria-label="Close"></button><h2 id="title">Settings</h2></header>
			<form id="dlg-form"><input type="text" aria-label="Name"></form>
		</article></dialog>`,
	);
	const m = await page.evaluate(() => {
		const close = /** @type {Element} */ (document.getElementById("close")).getBoundingClientRect();
		const title = /** @type {Element} */ (document.getElementById("title")).getBoundingClientRect();
		const panel = /** @type {Element} */ (document.getElementById("panel"));
		const ps = getComputedStyle(panel);
		const panelInner = panel.getBoundingClientRect().width - Number.parseFloat(ps.paddingLeft) - Number.parseFloat(ps.paddingRight) - Number.parseFloat(ps.borderLeftWidth) - Number.parseFloat(ps.borderRightWidth);
		const formWidth = /** @type {Element} */ (document.getElementById("dlg-form")).getBoundingClientRect().width;
		return {
			closeCenter: close.top + close.height / 2,
			titleCenter: title.top + title.height / 2,
			panelInner,
			formWidth,
		};
	});
	expect(Math.abs(m.closeCenter - m.titleCenter), "close centres on h2 within 1px").toBeLessThanOrEqual(1);
	expect(m.formWidth, "dialog form fills panel interior (> 640px)").toBeCloseTo(m.panelInner, 0);
});

// A1-31 & A1-32: avatar in editorial, popover flow, square Metro badge, figure > table badge nowrap, light contrast underline, safe denominators
test("A1-31 & A1-32: avatar in editorial, popover flow, Metro square badge, figure table badge nowrap, contrast underline", async ({
	page,
}) => {
	await setContent(
		page,
		`<html lang="en" data-theme="light"><head><style>${css}</style><style>${editorialCss}</style></head><body>
			<div class="editorial"><span class="avatar" id="av">RP</span></div>
			<div id="pop" popover><p id="p1">First</p><p id="p2">Second</p><button id="b1" type="button">Act</button></div>
			<figure><table><tbody><tr><td><span class="badge" id="fig-badge">In progress</span></td></tr></tbody></table></figure>
		</body></html>`,
	);
	await page.evaluate(() => /** @type {HTMLElement} */ (document.getElementById("pop")).showPopover());
	const m = await page.evaluate(() => {
		const resolve = (/** @type {string} */ token) => {
			const p = document.createElement("i");
			p.style.color = `var(${token})`;
			document.body.append(p);
			const c = getComputedStyle(p).color;
			p.remove();
			return c;
		};
		const p2 = /** @type {Element} */ (document.getElementById("p2")).getBoundingClientRect();
		const b1 = /** @type {Element} */ (document.getElementById("b1")).getBoundingClientRect();
		return {
			avatarFont: Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById("av"))).fontSize),
			popoverBtnGap: b1.top - p2.bottom,
			figBadgeWrap: getComputedStyle(/** @type {Element} */ (document.getElementById("fig-badge"))).whiteSpace,
			contrastUnderlineActive: resolve("--cirth-contrast-underline-active"),
			contrastActive: resolve("--cirth-contrast-active"),
		};
	});
	expect(m.avatarFont, "avatar initials stay ~10.8px in .editorial").toBeCloseTo(10.8, 0);
	expect(m.popoverBtnGap, "popover direct button gets block flow spacing").toBeGreaterThanOrEqual(14);
	expect(m.figBadgeWrap).toBe("nowrap");
	expect(m.contrastUnderlineActive, "light --cirth-contrast-underline-active matches --cirth-contrast-active").toBe(m.contrastActive);

	// Metro square badge drops pill curved-end extra padding
	await setContent(
		page,
		`<style>${css}</style><style>${metroCss}</style><span class="badge" id="metro-badge">Active</span>`,
	);
	const metroPad = await page.locator("#metro-badge").evaluate((el) => Number.parseFloat(getComputedStyle(el).paddingInlineStart));
	expect(metroPad, "square Metro badge drops pill end clearance").toBeLessThan(6);

	// Functions protect denominators with max(..., 0.0001) (minified to .0001)
	expect(css).toContain(", .0001)");
});

// Reviewer regression checks (Lotto A): select placeholder option disabled label, validated input padding, group helper small + inset focus, ghost.secondary forced-colors, disabled file input, aria-disabled focus flat shadow, preset print flattening
test("Lotto A reviewer regressions: select option:disabled label, validated input padding, group small & focus, disabled file, aria-disabled focus, preset print", async ({
	page,
	browserName,
}) => {
	await setContent(
		page,
		`<html lang="en" data-theme="light"><head><style>${css}</style></head><body><main class="container">
			<label id="sel-lbl">Country <select required><option value="" selected disabled>Choose...</option><option value="it">Italy</option></select></label>
			<input id="plain-in" type="text" value="Plain">
			<input id="inv-in" type="text" aria-invalid="true" value="Invalid value">
			<div class="group" id="grp"><input id="grp-in" type="text"><button id="grp-btn" type="button">Go</button><small id="grp-help">Helper text</small></div>
			<input id="dis-file" type="file" disabled>
			<button id="aria-dis-btn" type="button" aria-disabled="true">Unavailable</button>
			<button id="ghost-sec" type="button" class="ghost secondary">Quiet</button>
		</main></body></html>`,
	);

	// 1. label wrapping <select> with <option disabled> must NOT look disabled
	const selCheck = await page.evaluate(() => {
		const resolve = (/** @type {string} */ token) => {
			const p = document.createElement("i");
			p.style.color = `var(${token})`;
			document.body.append(p);
			const c = getComputedStyle(p).color;
			p.remove();
			return c;
		};
		const lbl = getComputedStyle(/** @type {Element} */ (document.getElementById("sel-lbl")));
		const plain = Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById("plain-in"))).paddingInlineEnd);
		const inv = Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById("inv-in"))).paddingInlineEnd);
		const grpBtn = /** @type {Element} */ (document.getElementById("grp-btn"));
		const grpHelp = /** @type {Element} */ (document.getElementById("grp-help"));
		const disFile = getComputedStyle(/** @type {Element} */ (document.getElementById("dis-file")));
		return {
			lblColor: lbl.color,
			disabledColor: resolve("--cirth-disabled-color"),
			plainPad: plain,
			invPad: inv,
			grpHelpTop: grpHelp.getBoundingClientRect().top,
			grpBtnBottom: grpBtn.getBoundingClientRect().bottom,
			grpBtnEndRadius: Number.parseFloat(getComputedStyle(grpBtn).borderStartEndRadius),
			disFileBg: disFile.backgroundColor,
		};
	});
	expect(selCheck.lblColor, "active select label with disabled placeholder option is not dimmed").not.toBe(selCheck.disabledColor);
	expect(selCheck.invPad - selCheck.plainPad, "validated text input reserves >= 20px for validation icon").toBeGreaterThanOrEqual(20);
	expect(selCheck.grpHelpTop, ".group > small wraps below the controls row").toBeGreaterThanOrEqual(selCheck.grpBtnBottom - 1);
	expect(selCheck.grpBtnEndRadius, "control before trailing .group > small keeps rounded end corner").toBeGreaterThan(0);
	expect(selCheck.disFileBg, "disabled file input keeps transparent outer box").toBe("rgba(0, 0, 0, 0)");

	// 2. .group focused member uses inset outline-offset and aria-disabled button stays flat on focus
	await page.locator("#grp-in").focus();
	const grpOffset = await page.locator("#grp-in").evaluate((el) => Number.parseFloat(getComputedStyle(el).outlineOffset));
	expect(grpOffset, ".group focused member keeps inset focus outline").toBeLessThanOrEqual(0);

	await page.locator("#aria-dis-btn").focus();
	const ariaDisShadow = await page.locator("#aria-dis-btn").evaluate((el) => getComputedStyle(el).getPropertyValue("--cirth-control-box-shadow").trim());
	expect(ariaDisShadow, "focused aria-disabled button keeps flat shadow").toBe("0 0 0 transparent");

	// 3. .ghost.secondary gets ButtonText border in forced-colors
	if (browserName !== "webkit") {
		await page.emulateMedia({ forcedColors: "active" });
		const ghostBorder = await page.locator("#ghost-sec").evaluate((el) => getComputedStyle(el).borderTopColor);
		expect(ghostBorder, ".ghost.secondary border visible in forced-colors").not.toBe("rgba(0, 0, 0, 0)");
		await page.emulateMedia({ forcedColors: "none" });
	}

	// 4. Material preset does not overwrite @media print flattening on [data-theme="dark"]
	await page.emulateMedia({ media: "print", colorScheme: "dark" });
	await setContent(
		page,
		`<html lang="en" data-theme="dark"><head><style>${css}</style><style>${materialCss}</style></head><body>
			<section data-theme="dark"><article id="print-card"><p id="print-p">Report</p></article></section>
		</body></html>`,
	);
	const printCheck = await page.evaluate(() => {
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = 1;
		const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
		ctx.fillStyle = getComputedStyle(/** @type {Element} */ (document.getElementById("print-p"))).color;
		ctx.fillRect(0, 0, 1, 1);
		return {
			cardBg: getComputedStyle(/** @type {Element} */ (document.getElementById("print-card"))).backgroundColor,
			pRgb: [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3),
		};
	});
	expect(printCheck.cardBg, "Material preset dark subtree card flattens in print").toBe("rgba(0, 0, 0, 0)");
	expect(printCheck.pRgb, "Material preset dark subtree text prints black").toEqual([0, 0, 0]);
});

// =========================================================================
// Round 2 Sub-lotto A.2 (2026-12-27)
// =========================================================================

// R2 A1-05: print resets :root/:host (Shadow DOM dark), [popover], bare dialog:modal, aria-disabled & aria-pressed buttons
test("R2 A1-05: print flattens Shadow DOM dark :host, open popovers, bare modal dialogs, and aria-disabled/aria-pressed buttons", async ({
	page,
}) => {
	await page.emulateMedia({ media: "print", colorScheme: "dark" });
	await setContent(
		page,
		`<html lang="en" data-theme="dark"><head><style>${css}</style></head><body>
			<div id="host" data-theme="dark"></div>
			<div id="pop-n" popover><p>Neutral popover</p></div>
			<div id="pop-e" popover class="error"><p>Error popover <a id="pop-e-link" href="#">Details</a></p></div>
			<dialog id="bare-dlg"><p>Bare modal</p></dialog>
			<button id="btn-ad" type="button" aria-disabled="true">Unavailable</button>
			<button id="btn-pr" type="button" class="secondary" aria-pressed="true">Active toggle</button>
		</body></html>`,
	);
	const m = await page.evaluate(([sheet]) => {
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = 1;
		const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));
		const rgba = (/** @type {string} */ c) => {
			g.clearRect(0, 0, 1, 1);
			g.fillStyle = c;
			g.fillRect(0, 0, 1, 1);
			return [...g.getImageData(0, 0, 1, 1).data];
		};

		// Shadow DOM dark host
		const host = /** @type {HTMLElement} */ (document.getElementById("host"));
		const shadow = host.attachShadow({ mode: "open" });
		shadow.innerHTML = `<style>${sheet}</style><article id="sc"><p id="sp">Shadow text</p></article>`;
		const sp = /** @type {Element} */ (shadow.getElementById("sp"));
		const sc = /** @type {Element} */ (shadow.getElementById("sc"));

		const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		// Measure each top-layer overlay while it is open (opening the next auto
		// popover or modal dialog light-dismisses the previous auto popover).
		const popN = /** @type {HTMLElement} */ (document.getElementById("pop-n"));
		popN.showPopover();
		const popNPos = s("pop-n").position;
		const popNOverflow = s("pop-n").overflow;
		const popNShadow = s("pop-n").boxShadow;
		const popNBgAlpha = rgba(s("pop-n").backgroundColor)[3];
		popN.hidePopover();

		const popE = /** @type {HTMLElement} */ (document.getElementById("pop-e"));
		popE.showPopover();
		const popEPos = s("pop-e").position;
		const popEOverflow = s("pop-e").overflow;
		const popEBgAlpha = rgba(s("pop-e").backgroundColor)[3];
		const popEInk = rgba(s("pop-e-link").color);
		popE.hidePopover();

		/** @type {HTMLDialogElement} */ (document.getElementById("bare-dlg")).showModal();

		return {
			shadowInk: rgba(getComputedStyle(sp).color),
			shadowCardBgAlpha: rgba(getComputedStyle(sc).backgroundColor)[3],
			popNPos,
			popNOverflow,
			popNShadow,
			popNBgAlpha,
			popEPos,
			popEOverflow,
			popEBgAlpha,
			popEInk,
			bareOverflow: s("bare-dlg").overflow,
			bareBgAlpha: rgba(s("bare-dlg").backgroundColor)[3],
			adBgAlpha: rgba(s("btn-ad").backgroundColor)[3],
			adBorderStyle: s("btn-ad").borderTopStyle,
			prBgAlpha: rgba(s("btn-pr").backgroundColor)[3],
			prBorderWidth: Number.parseFloat(s("btn-pr").borderTopWidth),
			prInk: rgba(s("btn-pr").color),
		};
	}, [css]);

	expect(m.shadowInk.slice(0, 3), "Shadow DOM dark text prints black").toEqual([0, 0, 0]);
	expect(m.shadowCardBgAlpha, "Shadow DOM dark card flattens in print").toBe(0);
	// Top-layer spec coerces specified position: static to computed absolute
	expect(m.popNPos, "neutral popover releases fixed positioning in print").not.toBe("fixed");
	expect(m.popNOverflow, "neutral popover expands overflow in print").toBe("visible");
	expect(m.popNShadow, "neutral popover drops shadow in print").toBe("none");
	expect(m.popNBgAlpha, "neutral popover background flattens in print").toBe(0);
	expect(m.popEPos, "error popover releases fixed positioning in print").not.toBe("fixed");
	expect(m.popEOverflow, "error popover expands overflow in print").toBe("visible");
	expect(m.popEBgAlpha, "error popover background flattens in print").toBe(0);
	expect(m.popEInk.slice(0, 3), "error popover link prints black").toEqual([0, 0, 0]);
	expect(m.bareOverflow, "bare dialog:modal sets overflow: visible in print").toBe("visible");
	expect(m.bareBgAlpha, "bare dialog:modal flattens in print").toBe(0);
	expect(m.adBgAlpha, "aria-disabled button flattens in print").toBe(0);
	expect(m.adBorderStyle, "aria-disabled button uses dashed border in print").toBe("dashed");
	expect(m.prBgAlpha, "aria-pressed button flattens in print").toBe(0);
	expect(m.prBorderWidth, "aria-pressed button keeps 2px border cue in print").toBeGreaterThanOrEqual(2);
	expect(m.prInk.slice(0, 3), "aria-pressed button prints black ink").toEqual([0, 0, 0]);
});

// R2 A1-13: cirth.scoped.css respects light DOM ancestor [data-theme] and preset scheme-roots uses .cirth :where([data-theme])
test("R2 A1-13: scoped build follows ancestor [data-theme] in light DOM and preset scheme-roots stays (0,1,0) inside .cirth", async ({
	page,
}) => {
	expect(materialCss).not.toMatch(/\.cirth\s+\[data-theme\]/);
	expect(metroCss).not.toMatch(/\.cirth\s+\[data-theme\]/);
	expect(materialCss).toContain(".cirth :where([data-theme])");

	await page.emulateMedia({ colorScheme: "light" });
	await setContent(
		page,
		`<html lang="en" data-theme="dark"><head><style>${scopedCss}</style><style>${metroCss}</style></head><body>
			<div class="cirth"><article id="card"><p id="p">Dark scoped</p></article></div>
		</body></html>`,
	);
	const darkRes = await page.evaluate(() => {
		const card = /** @type {Element} */ (document.getElementById("card"));
		return {
			scheme: getComputedStyle(card).colorScheme,
			bg: getComputedStyle(card).backgroundColor,
			shadow: getComputedStyle(card).boxShadow,
		};
	});
	expect(darkRes.scheme).toBe("dark");
	expect(darkRes.bg, "Metro dark card background applies inside ancestor data-theme=dark").toBe("rgb(0, 0, 0)");
	expect(darkRes.shadow, "Metro flat shadow beats scoped ancestor dark at equal specificity").toMatch(/^(none|rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)$/);

	// Symmetric light override under OS dark preference
	await page.emulateMedia({ colorScheme: "dark" });
	await setContent(
		page,
		`<html lang="en" data-theme="light"><head><style>${scopedCss}</style></head><body>
			<div class="cirth"><article id="card"><p id="p">Light scoped</p></article></div>
		</body></html>`,
	);
	const lightScheme = await page.locator("#card").evaluate((el) => getComputedStyle(el).colorScheme);
	expect(lightScheme).toBe("light");
});

// R2 A1-19: [data-theme] text color, scheme-scope derived tokens, surface republish, dynamic striped & semi-transparent nav
test("R2 A1-19: [data-theme] sets color, derived tokens re-evaluate, surfaces republish, and striped/nav handle arbitrary alpha", async ({
	page,
}) => {
	await page.emulateMedia({ colorScheme: "light" });
	await setContent(
		page,
		`<html lang="en" data-theme="light"><head><style>${css}</style><style>
			.custom-stripe { --cirth-table-row-striped-background-color: rgb(0 0 0 / 20%); }
			.semi-nav { --cirth-nav-current-background-color: rgb(180 0 120 / 12%); }
		</style></head><body>
			<section data-theme="dark" id="dark-sub"><p id="dark-p">Light ink on dark subtree</p></section>
			<fieldset class="segmented"><legend>Mode</legend>
				<label id="seg-on"><input type="radio" name="s" checked> Active</label>
				<label id="seg-off"><input type="radio" name="s"> Idle</label>
			</fieldset>
			<button id="filled-btn" type="button">Filled</button>
			<button id="ghost-btn" type="button" class="ghost">Ghost</button>
			<a id="skip" href="#main" class="sr-only sr-only-focusable">Skip</a>
			<table class="striped custom-stripe"><tbody><tr><td id="st-odd">Odd</td></tr><tr><td id="st-even">Even</td></tr></tbody></table>
			<aside class="semi-nav"><nav><ul><li><a id="semi-cur" href="#" aria-current="page">Current</a></li></ul></nav></aside>
		</body></html>`,
	);
	await page.locator("#skip").focus();
	const m = await page.evaluate(() => {
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = 1;
		const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));
		const rgb = (/** @type {string} */ c) => {
			g.clearRect(0, 0, 1, 1);
			g.fillStyle = c;
			g.fillRect(0, 0, 1, 1);
			return [...g.getImageData(0, 0, 1, 1).data];
		};
		const surf = (/** @type {string} */ id) => {
			const p = document.createElement("i");
			p.style.color = "var(--cirth-surface)";
			/** @type {Element} */ (document.getElementById(id)).append(p);
			const c = getComputedStyle(p).color;
			p.remove();
			return rgb(c);
		};
		const bodyInk = rgb(getComputedStyle(document.body).color);
		const darkSubInk = rgb(getComputedStyle(/** @type {Element} */ (document.getElementById("dark-p"))).color);
		return {
			bodyInk,
			darkSubInk,
			segOnSurf: surf("seg-on"),
			segOffSurf: surf("seg-off"),
			btnSurf: surf("filled-btn"),
			btnBg: rgb(getComputedStyle(/** @type {Element} */ (document.getElementById("filled-btn"))).backgroundColor),
			ghostSurf: surf("ghost-btn"),
			canvasRgb: rgb(getComputedStyle(document.documentElement).backgroundColor),
			skipSurf: surf("skip"),
			stOddSurf: surf("st-odd"),
			stEvenSurf: surf("st-even"),
			semiNavSurf: surf("semi-cur"),
		};
	});
	// Dark subtree ink is light (> 180) vs light body ink (< 80)
	expect(m.darkSubInk[0], "dark subtree p paints light ink").toBeGreaterThan(180);
	expect(m.bodyInk[0], "light body paints dark ink").toBeLessThan(80);
	expect(m.segOnSurf, "checked segmented label republishes selected surface").not.toEqual(m.segOffSurf);
	expect(m.btnSurf, "filled button republishes its painted background as --cirth-surface").toEqual(m.btnBg);
	expect(m.ghostSurf, "ghost button keeps inherited surface").toEqual(m.canvasRgb);
	expect(m.skipSurf, "focused .sr-only-focusable republishes canvas surface").toEqual(m.canvasRgb);
	// 20% black stripe over light canvas drops luminance noticeably more than 3.75% (~48 units vs ~10 units)
	expect(m.stEvenSurf[0] - m.stOddSurf[0], "table.striped follows actual 20% alpha instead of hardcoded 3.75%").toBeGreaterThan(30);
	// Semi-transparent 12% nav pill stays light tint (green channel > 190, NOT solid dark magenta ~0!)
	expect(m.semiNavSurf[1], "semi-transparent nav current background stays a soft tint, not solid").toBeGreaterThan(190);
});

// R2 A1-24 & A3-06: prefixed progress keyframes and dead rules removed
test("R2 A1-24 & A3-06: progress keyframes carry cirth- prefix and dead rules are removed", () => {
	expect(css).toContain("@keyframes cirth-progress-indeterminate");
	expect(css).not.toMatch(/@keyframes\s+progress-indeterminate\b/);
	expect(css).not.toContain("font-weight: bolder");
	const rmBlock = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
	expect(rmBlock.slice(0, 400)).not.toContain('*:not([aria-busy="true"])');
});
