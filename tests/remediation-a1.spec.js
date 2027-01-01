const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { contrastRatio, parseColor } = require("../scripts/lib/color");
const { setContent } = require("./helpers/render");

// Anti-regression suite for Sub-lotto A.1 (critical a11y, state, contrast,
// keyboard, forced-colors, coarse-pointer and 320px reflow fixes).

const root = path.join(__dirname, "..");

/** @param {string} file */
const read = (file) => {
	const target = path.join(root, "dist", file);
	if (!fs.existsSync(target)) {
		throw new Error(`remediation-a1.spec: dist/${file} not found: run \`npm run build\` first.`);
	}
	return fs.readFileSync(target, "utf8");
};

const css = read("cirth.css");
const presets = {
	default: "",
	material: read("presets/material.css"),
	metro: read("presets/metro.css"),
};

/** @param {import("@playwright/test").Page} page @param {string} c1 @param {string} c2 */
const paintedContrast = (page, c1, c2) =>
	page.evaluate(([a, b]) => {
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = 1;
		const g = /** @type {CanvasRenderingContext2D} */ (
			canvas.getContext("2d", { willReadFrequently: true })
		);
		/** @param {string} value */
		const rgb = (value) => {
			g.clearRect(0, 0, 1, 1);
			g.fillStyle = "#000";
			g.fillStyle = value;
			g.fillRect(0, 0, 1, 1);
			const [r, gr, bl] = g.getImageData(0, 0, 1, 1).data;
			return [r, gr, bl];
		};
		/** @param {number[]} ch */
		const lum = (ch) =>
			ch
				.map((v) => {
					const c = v / 255;
					return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
				})
				.reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
		const [hi, lo] = [lum(rgb(a)), lum(rgb(b))].sort((x, y) => y - x);
		return (hi + 0.05) / (lo + 0.05);
	}, [c1, c2]);

/** @param {import("@playwright/test").Page} page */
const reportsContrastMore = async (page) => {
	await page.emulateMedia({ contrast: "more" });
	await setContent(
		page,
		'<style>#s{color:rgb(255,0,0)}@media (prefers-contrast: more){#s{color:rgb(0,255,0)}}</style><p id="s">s</p>',
	);
	return page.locator("#s").evaluate((el) => getComputedStyle(el).color === "rgb(0, 255, 0)");
};

// A1-01: checked switch keeps its ON track background and no inset box-shadow on focus
for (const [preset, sheet] of Object.entries(presets)) {
	for (const scheme of /** @type {const} */ (["light", "dark"])) {
		test(`A1-01 (${preset}, ${scheme}): checked switch preserves ON track color and no inset shadow on focus`, async ({
			page,
		}) => {
			await page.emulateMedia({ colorScheme: scheme });
			await setContent(
				page,
				`<html lang="en" data-theme="${scheme}"><head><style>${css}</style><style>${sheet}</style></head><body>
				<main class="container">
					<label><input id="off" type="checkbox" role="switch"> Off</label>
					<label><input id="on" type="checkbox" role="switch" checked> On</label>
				</main></body></html>`,
			);
			const before = await page.evaluate(() => ({
				offBg: getComputedStyle(/** @type {Element} */ (document.getElementById("off"))).backgroundColor,
				onBg: getComputedStyle(/** @type {Element} */ (document.getElementById("on"))).backgroundColor,
			}));
			await page.locator("#on").focus();
			const after = await page.evaluate(() => {
				const on = /** @type {Element} */ (document.getElementById("on"));
				const style = getComputedStyle(on);
				return {
					bg: style.backgroundColor,
					shadow: style.boxShadow,
					thumb: getComputedStyle(on, "::before").backgroundColor,
				};
			});
			expect(after.bg, "checked switch background stays ON when focused").toBe(before.onBg);
			expect(after.bg, "checked switch does not revert to OFF color").not.toBe(before.offBg);
			expect(after.shadow, "checked switch does not inherit checkbox inset box-shadow").toBe("none");
			expect(await paintedContrast(page, after.thumb, after.bg), "thumb vs track >= 3:1").toBeGreaterThanOrEqual(3);
		});
	}
}

// A1-02: input[readonly] and textarea[readonly] show a visible focus ring
test("A1-02: readonly input and textarea render a solid focus ring on keyboard focus", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style><main class="container">
			<label>API key <input id="ro-input" type="text" value="ck_live_1234" readonly></label>
			<label>Public key <textarea id="ro-textarea" readonly>ssh-ed25519 AAAA</textarea></label>
		</main>`,
	);
	for (const id of ["ro-input", "ro-textarea"]) {
		await page.keyboard.press("Tab");
		const target = page.locator(`#${id}`);
		if (!(await target.evaluate((el) => el === document.activeElement))) {
			await target.focus();
		}
		const ring = await target.evaluate((el) => {
			const s = getComputedStyle(el);
			return {
				focusVisible: el.matches(":focus-visible"),
				outlineStyle: s.outlineStyle,
				outlineWidth: Number.parseFloat(s.outlineWidth),
			};
		});
		expect(ring.focusVisible, `#${id} matches :focus-visible`).toBe(true);
		expect(ring.outlineStyle, `#${id} has solid focus ring`).toBe("solid");
		expect(ring.outlineWidth, `#${id} outline width > 0`).toBeGreaterThan(0);
	}
});

// A1-03 & A1-08: progress/meter forced-colors rules and indeterminate progress under reduced motion
test("A1-03 & A1-08: indeterminate progress stays visible under reduced motion and dead [value] selector is gone", async ({
	page,
}) => {
	expect(css).not.toMatch(/progress:indeterminate\[value\]/);
	expect(css).toContain("::-webkit-progress-value");
	expect(css).toContain("::-webkit-meter-optimum-value");
	expect(css).toMatch(/forced-colors:\s*active[\s\S]*?::-webkit-progress-value[\s\S]*?highlight/i);
	expect(css).toMatch(/forced-colors:\s*active[\s\S]*?::-webkit-meter-optimum-value[\s\S]*?highlight/i);
	expect(css).toMatch(/forced-colors:\s*active[\s\S]*?::-webkit-slider-runnable-track[\s\S]*?graytext/i);

	await page.emulateMedia({ reducedMotion: "reduce" });
	await setContent(
		page,
		`<style>${css}</style><main class="container">
			<progress id="indet"></progress>
			<progress id="empty" value="0" max="100"></progress>
		</main>`,
	);
	const indetStyle = await page.locator("#indet").evaluate((el) => {
		const s = getComputedStyle(el);
		return { bgImage: s.backgroundImage, animationName: s.animationName };
	});
	expect(indetStyle.bgImage, "indeterminate progress paints a static indicator").not.toBe("none");
	expect(indetStyle.animationName, "no animation under reduced motion").toBe("none");

	const [indetShot, emptyShot] = await Promise.all([
		page.locator("#indet").screenshot(),
		page.locator("#empty").screenshot(),
	]);
	expect(indetShot.equals(emptyShot), "indeterminate does not look identical to value=0").toBe(false);
});

test.describe("A1-03 & A1-15: forced-colors active", () => {
	test.use({ contextOptions: { forcedColors: "active" } });

	test("progress and meter bars remain visible against track in forced-colors", async ({
		page,
		browserName,
	}) => {
		test.skip(browserName === "webkit", "WebKit emulation keeps author colours");
		await setContent(
			page,
			`<style>${css}</style><main class="container">
				<progress id="p-half" value="50" max="100"></progress>
				<progress id="p-zero" value="0" max="100"></progress>
				<meter id="m-opt" value="8" min="0" max="10" low="3" high="7" optimum="10"></meter>
				<meter id="m-zero" value="0" min="0" max="10" low="3" high="7" optimum="10"></meter>
			</main>`,
		);
		const [pHalf, pZero, mOpt, mZero] = await Promise.all([
			page.locator("#p-half").screenshot(),
			page.locator("#p-zero").screenshot(),
			page.locator("#m-opt").screenshot(),
			page.locator("#m-zero").screenshot(),
		]);
		expect(pHalf.equals(pZero), "progress bar paints distinctly from empty track").toBe(false);
		expect(mOpt.equals(mZero), "meter bar paints distinctly from empty track").toBe(false);
	});

	test("containers, secondary/ghost/reset/close/disabled buttons keep explicit borders in forced-colors", async ({
		page,
		browserName,
	}) => {
		test.skip(browserName === "webkit", "WebKit emulation keeps author colours");
		await setContent(
			page,
			`<style>${css}</style><main class="container">
				<article id="card"><p>Card</p><footer><button id="sec" type="button" class="secondary">Secondary</button></footer></article>
				<button id="ghost" type="button" class="ghost">Ghost</button>
				<button id="reset" type="reset">Reset</button>
				<button id="dis" type="button" disabled>Disabled</button>
				<button id="aria-dis" type="button" aria-disabled="true">Aria disabled</button>
				<dialog id="dlg"><article id="dlg-card"><header><h2>Title</h2><button id="close" type="button" class="close" aria-label="Close"></button></header><p>Body</p></article></dialog>
				<div id="pop" popover><p>Popover</p></div>
			</main>`,
		);
		await page.evaluate(() => {
			/** @type {HTMLDialogElement} */ (document.getElementById("dlg")).showModal();
			/** @type {HTMLElement} */ (document.getElementById("pop")).showPopover();
		});
		const borders = await page.evaluate(() => {
			const ids = ["card", "sec", "ghost", "reset", "dis", "aria-dis", "dlg-card", "close", "pop"];
			return Object.fromEntries(
				ids.map((id) => {
					const s = getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
					return [id, { style: s.borderTopStyle, width: Number.parseFloat(s.borderTopWidth), color: s.borderTopColor }];
				}),
			);
		});
		for (const [id, b] of Object.entries(borders)) {
			expect(b.style, `#${id} has solid border`).toBe("solid");
			expect(b.width, `#${id} border width > 0`).toBeGreaterThan(0);
			expect(b.color, `#${id} border is not transparent`).not.toBe("rgba(0, 0, 0, 0)");
		}
		expect(borders.dis.color, "disabled border differs from enabled secondary border").not.toBe(borders.sec.color);
		expect(borders["aria-dis"].color, "aria-disabled border matches disabled border").toBe(borders.dis.color);
	});
});

// A1-10: dialog .close has opacity 1 and >= 3:1 contrast at rest across all themes
for (const [preset, sheet] of Object.entries(presets)) {
	for (const scheme of /** @type {const} */ (["light", "dark"])) {
		test(`A1-10 (${preset}, ${scheme}): dialog .close is opaque at rest with >= 3:1 icon contrast`, async ({
			page,
		}) => {
			await page.emulateMedia({ colorScheme: scheme });
			await setContent(
				page,
				`<html lang="en" data-theme="${scheme}"><head><style>${css}</style><style>${sheet}</style></head><body>
				<dialog id="dlg" open><article id="panel"><header id="hdr"><h2>Confirm</h2><button id="close" type="button" class="close" aria-label="Close"></button></header><p>Body</p></article></dialog>
				</body></html>`,
			);
			const m = await page.evaluate(() => {
				const close = /** @type {Element} */ (document.getElementById("close"));
				const hdr = /** @type {Element} */ (document.getElementById("hdr"));
				return {
					opacity: Number.parseFloat(getComputedStyle(close).opacity),
					iconColor: getComputedStyle(close, "::before").backgroundColor,
					headerBg: getComputedStyle(hdr).backgroundColor,
				};
			});
			expect(m.opacity).toBe(1);
			expect(await paintedContrast(page, m.iconColor, m.headerBg)).toBeGreaterThanOrEqual(3);
		});
	}
}

// A1-11: Default Dark active range thumb holds >= 3:1 on track, card and dialog
test("A1-11: Default Dark active range thumb clears 3:1 against track, card and dialog", async ({
	page,
}) => {
	await page.emulateMedia({ colorScheme: "dark" });
	await setContent(
		page,
		`<html lang="en" data-theme="dark"><head><style>${css}</style></head><body>
		<main class="container"><article id="card"><input id="r" type="range"></article></main>
		</body></html>`,
	);
	const colors = await page.evaluate(() => {
		const resolve = (/** @type {string} */ token) => {
			const probe = document.createElement("i");
			probe.style.color = `var(${token})`;
			document.body.append(probe);
			const c = getComputedStyle(probe).color;
			probe.remove();
			return c;
		};
		return {
			thumb: resolve("--cirth-range-thumb-active-color"),
			track: resolve("--cirth-range-border-color"),
			card: resolve("--cirth-card-background-color"),
			dialog: resolve("--cirth-modal-background-color"),
		};
	});
	expect(await paintedContrast(page, colors.thumb, colors.track), "thumb vs track").toBeGreaterThanOrEqual(3);
	expect(await paintedContrast(page, colors.thumb, colors.card), "thumb vs card").toBeGreaterThanOrEqual(3);
	expect(await paintedContrast(page, colors.thumb, colors.dialog), "thumb vs dialog").toBeGreaterThanOrEqual(3);
});

// A1-12: individual visible focus inside .group (z-index: 3), .danger/:user-invalid colors, hover z-index: 2
test("A1-12: .group preserves visible individual focus ring (z-index 3) and error focus colors", async ({
	page,
	browserName,
}) => {
	await setContent(
		page,
		`<style>${css}</style><main class="container"><form>
			<div class="group" id="g">
				<input id="g-text" type="text" required aria-label="Value">
				<button id="g-sec" type="button" class="secondary">Reset</button>
				<button id="g-danger" type="button" class="danger">Delete</button>
			</div>
		</form></main>`,
	);
	// Hover lifts hovered item above siblings
	await page.locator("#g-sec").hover();
	expect(await page.locator("#g-sec").evaluate((el) => getComputedStyle(el).zIndex)).toBe("2");

	// Keyboard focus on individual controls inside .group
	const focusViaKey = async (/** @type {string} */ id) => {
		await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
		const loc = page.locator(`#${id}`);
		if (!(await loc.evaluate((el) => el === document.activeElement))) {
			await loc.focus();
		}
		return loc.evaluate((el) => {
			const s = getComputedStyle(el);
			return {
				focusVisible: el.matches(":focus-visible"),
				outlineStyle: s.outlineStyle,
				outlineWidth: Number.parseFloat(s.outlineWidth),
				outlineColor: s.outlineColor,
				zIndex: s.zIndex,
			};
		});
	};

	const textFocus = await focusViaKey("g-text");
	expect(textFocus.focusVisible).toBe(true);
	expect(textFocus.outlineStyle).toBe("solid");
	expect(textFocus.outlineWidth).toBeGreaterThan(0);
	expect(textFocus.zIndex).toBe("3");

	const dangerFocus = await focusViaKey("g-danger");
	expect(dangerFocus.focusVisible).toBe(true);
	expect(dangerFocus.outlineStyle).toBe("solid");
	expect(dangerFocus.zIndex).toBe("3");

	const errorFocusColor = await page.evaluate(() => {
		const p = document.createElement("i");
		p.style.color = "var(--cirth-form-element-invalid-focus-color)";
		document.body.append(p);
		const c = getComputedStyle(p).color;
		p.remove();
		return c;
	});
	expect(dangerFocus.outlineColor, ".danger uses error focus color").toBe(errorFocusColor);

	// Trigger :user-invalid on #g-text
	await page.locator("#g-text").fill("a");
	await page.locator("#g-text").fill("");
	await page.locator("#g-sec").click();
	const invalidFocus = await focusViaKey("g-text");
	expect(invalidFocus.outlineColor, ":user-invalid uses error focus color").toBe(errorFocusColor);
});

// A1-17: coarse pointer thead / selection >= 44px and non-negative padding under large text spacing
test("A1-17: coarse pointer preserves 44px thead targets and non-negative control padding", async ({
	browser,
}) => {
	const context = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
	try {
		const page = await context.newPage();
		await setContent(
			page,
			`<style>${css}</style><main class="container">
				<table><thead><tr><th class="selection"><label id="sel-all"><input type="checkbox" aria-label="Select all"></label></th><th id="col-head">Name</th></tr></thead>
				<tbody><tr><td class="selection"><label><input type="checkbox" aria-label="Row"></label></td><td>api</td></tr></tbody></table>
				<input id="field" type="text" value="Hello">
			</main>`,
		);
		const isCoarse = await page.evaluate(() => matchMedia("(any-pointer: coarse)").matches);
		if (isCoarse) {
			const heights = await page.evaluate(() => ({
				selAll: /** @type {Element} */ (document.getElementById("sel-all")).getBoundingClientRect().height,
				head: /** @type {Element} */ (document.getElementById("col-head")).getBoundingClientRect().height,
			}));
			expect(heights.selAll, "thead select-all label >= 44px").toBeGreaterThanOrEqual(43.5);
			expect(heights.head, "thead cell >= 44px").toBeGreaterThanOrEqual(43.5);
		}
		// Even with WCAG 1.4.12 inflated line-height, vertical padding stays >= 0
		await page.addStyleTag({ content: "html { font-size: 200%; } * { line-height: 2 !important; }" });
		const padTop = await page.locator("#field").evaluate((el) => Number.parseFloat(getComputedStyle(el).paddingTop));
		expect(padTop, "vertical padding never turns negative").toBeGreaterThan(0);
	} finally {
		await context.close();
	}
});

// A1-18: 320px reflow for header > nav, segmented in <search>, .group with long select, tall popover
test("A1-18: 320px reflow without overflow for nav, filter segmented, group select, and tall popover", async ({
	browser,
}) => {
	const context = await browser.newContext({ viewport: { width: 320, height: 480 } });
	try {
		const page = await context.newPage();
		await setContent(
			page,
			`<style>${css}</style>
			<header class="container"><nav aria-label="Primary"><ul>
				<li><a href="#1">Overview</a></li><li><a href="#2">Deployments</a></li>
				<li><a href="#3">Environments</a></li><li><a href="#4">Audit Log</a></li>
				<li><a href="#5">Settings</a></li>
			</ul></nav></header>
			<main class="container">
				<search><form>
					<input type="search" aria-label="Filter">
					<fieldset class="segmented" id="seg"><legend>Status</legend>
						<label><input type="radio" name="s" checked> All</label>
						<label><input type="radio" name="s"> Pending</label>
						<label><input type="radio" name="s"> Running</label>
						<label><input type="radio" name="s"> Archived</label>
					</fieldset>
				</form></search>
				<div class="group">
					<select aria-label="Region"><option>europe-west1-production-primary-cluster-with-long-label</option></select>
					<button type="button">Apply</button>
				</div>
				<div id="tall-pop" popover>${"<p>Long popover item line.</p>".repeat(30)}</div>
			</main>`,
		);
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
		);
		expect(overflow, "no horizontal overflow at 320px").toBe(0);

		await page.evaluate(() => /** @type {HTMLElement} */ (document.getElementById("tall-pop")).showPopover());
		const popMetrics = await page.locator("#tall-pop").evaluate((el) => {
			const r = el.getBoundingClientRect();
			const s = getComputedStyle(el);
			return { height: r.height, vh: window.innerHeight, overflowY: s.overflowY };
		});
		expect(popMetrics.height, "tall popover fits within viewport").toBeLessThanOrEqual(popMetrics.vh);
		expect(["auto", "scroll"]).toContain(popMetrics.overflowY);
	} finally {
		await context.close();
	}
});

// A1-19: primary .badge >= 4.5:1 on recessed surfaces and Material Light modal
test("A1-19: primary badge clears 4.5:1 on recessed surfaces and Material Light dialog", async ({
	page,
}) => {
	await page.emulateMedia({ colorScheme: "light" });
	for (const [preset, sheet] of Object.entries(presets)) {
		await setContent(
			page,
			`<html lang="en" data-theme="light"><head><style>${css}</style><style>${sheet}</style></head><body>
				<div style="--cirth-surface: var(--cirth-surface-recessed); background: var(--cirth-surface-recessed)">
					<span class="badge" id="recessed-badge">Primary</span>
				</div>
				<dialog open><article><p><span class="badge" id="dialog-badge">Primary</span></p></article></dialog>
			</body></html>`,
		);
		for (const id of ["recessed-badge", "dialog-badge"]) {
			const colors = await page.locator(`#${id}`).evaluate((el) => {
				const s = getComputedStyle(el);
				return { fg: s.color, bg: s.backgroundColor };
			});
			expect(
				await paintedContrast(page, colors.fg, colors.bg),
				`${preset} light #${id} >= 4.5:1`,
			).toBeGreaterThanOrEqual(4.5);
		}
	}
});

// A1-29: .secondary visible boundary on card/dialog in Default and prefers-contrast: more; Metro & Material High Contrast tokens
test("A1-29: secondary button keeps a visible >= 3:1 border on card and dialog in Default", async ({
	page,
}) => {
	for (const scheme of /** @type {const} */ (["light", "dark"])) {
		await page.emulateMedia({ colorScheme: scheme });
		await setContent(
			page,
			`<html lang="en" data-theme="${scheme}"><head><style>${css}</style></head><body>
				<article id="card"><button id="card-sec" type="button" class="secondary">Cancel</button></article>
				<dialog open><article id="dlg-card"><button id="dlg-sec" type="button" class="secondary">Cancel</button></article></dialog>
			</body></html>`,
		);
		for (const [btnId, hostId] of [["card-sec", "card"], ["dlg-sec", "dlg-card"]]) {
			const m = await page.evaluate(([b, h]) => ({
				border: getComputedStyle(/** @type {Element} */ (document.getElementById(b))).borderTopColor,
				bg: getComputedStyle(/** @type {Element} */ (document.getElementById(h))).backgroundColor,
			}), [btnId, hostId]);
			expect(m.border, `${scheme} #${btnId} border is not transparent`).not.toBe("rgba(0, 0, 0, 0)");
			expect(await paintedContrast(page, m.border, m.bg), `${scheme} #${btnId} border vs #${hostId} >= 3:1`).toBeGreaterThanOrEqual(3);
		}
	}
});

test("A1-29: prefers-contrast: more keeps secondary border, Metro primary-border-active, and opaque secondary underline", async ({
	page,
}) => {
	test.skip(!(await reportsContrastMore(page)), "engine does not emulate prefers-contrast: more");
	for (const [name, sheet] of Object.entries(presets)) {
		await page.emulateMedia({ colorScheme: "dark", contrast: "more" });
		await setContent(
			page,
			`<html lang="en" data-theme="dark"><head><style>${css}</style><style>${sheet}</style></head><body>
				<button id="sec" type="button" class="secondary">Cancel</button>
				<a id="sec-link" href="#" class="secondary">Link</a>
			</body></html>`,
		);
		const m = await page.evaluate(() => {
			const resolve = (/** @type {string} */ token) => {
				const p = document.createElement("i");
				p.style.color = `var(${token})`;
				document.body.append(p);
				const c = getComputedStyle(p).color;
				p.remove();
				return c;
			};
			return {
				secBorder: getComputedStyle(/** @type {Element} */ (document.getElementById("sec"))).borderTopColor,
				secUnderline: resolve("--cirth-secondary-underline"),
				primaryBorderActive: resolve("--cirth-primary-border-active"),
				controlBorder: resolve("--cirth-form-element-border-color"),
			};
		});
		expect(m.secBorder, `${name} secondary border visible in high contrast`).not.toBe("rgba(0, 0, 0, 0)");
		expect(parseColor(m.secUnderline).alpha, `${name} secondary underline is opaque`).toBe(1);
		if (name === "metro") {
			expect(m.primaryBorderActive, "Metro Dark high contrast primary-border-active keeps control edge").toBe(m.controlBorder);
		}
	}
});

// A1-30: aria-disabled buttons, label:has(:disabled), fieldset[disabled] > legend, range reduced motion
test("A1-30: aria-disabled buttons, disabled labels/legends, and range thumb reduced motion", async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await setContent(
		page,
		`<style>${css}</style><main class="container">
			<button id="btn-dis" type="button" disabled>Disabled</button>
			<button id="btn-aria" type="button" aria-disabled="true">Aria disabled</button>
			<a id="link-aria" href="#" class="button" aria-disabled="true">Aria disabled link</a>
			<label id="lbl-dis"><input type="checkbox" disabled> Disabled option</label>
			<fieldset disabled><legend id="leg-dis">Disabled group</legend><label id="lbl-fs"><input type="text"> Name</label></fieldset>
			<input id="rng" type="range" value="50">
		</main>`,
	);
	const res = await page.evaluate(() => {
		const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		const disabledColor = (() => {
			const p = document.createElement("i");
			p.style.color = "var(--cirth-disabled-color)";
			document.body.append(p);
			const c = getComputedStyle(p).color;
			p.remove();
			return c;
		})();
		return {
			disabledColor,
			btnDisBg: s("btn-dis").backgroundColor,
			btnAriaBg: s("btn-aria").backgroundColor,
			btnAriaColor: s("btn-aria").color,
			linkAriaBg: s("link-aria").backgroundColor,
			linkAriaColor: s("link-aria").color,
			lblDisColor: s("lbl-dis").color,
			lblDisCursor: s("lbl-dis").cursor,
			legDisColor: s("leg-dis").color,
			lblFsColor: s("lbl-fs").color,
		};
	});
	expect(res.btnAriaBg).toBe(res.btnDisBg);
	expect(res.btnAriaColor).toBe(res.disabledColor);
	expect(res.linkAriaBg).toBe(res.btnDisBg);
	expect(res.linkAriaColor).toBe(res.disabledColor);
	expect(res.lblDisColor).toBe(res.disabledColor);
	expect(res.lblDisCursor).toBe("default");
	expect(res.legDisColor).toBe(res.disabledColor);
	expect(res.lblFsColor).toBe(res.disabledColor);

	// Check compiled CSS puts range thumb scale(1.25) inside prefers-reduced-motion: no-preference
	const scaleIdx = css.indexOf("scale(1.25)");
	expect(scaleIdx).toBeGreaterThan(-1);
	const beforeScale = css.slice(Math.max(0, scaleIdx - 400), scaleIdx);
	expect(beforeScale).toContain("prefers-reduced-motion: no-preference");
});

// =========================================================================
// Round 2 Sub-lotto A.1 (2026-12-27)
// =========================================================================

// R2 A1-01: Default resting range track border & fieldset.segmented border >= 3:1
test("R2 A1-01: Default resting range track and fieldset.segmented borders clear 3:1", async ({
	page,
}) => {
	for (const scheme of /** @type {const} */ (["light", "dark"])) {
		await page.emulateMedia({ colorScheme: scheme });
		await setContent(
			page,
			`<html lang="en" data-theme="${scheme}"><head><style>${css}</style></head><body>
				<main class="container">
					<input id="r" type="range" value="50" aria-label="Level">
					<fieldset class="segmented" id="seg"><legend>Mode</legend>
						<label id="seg-lbl"><input type="radio" name="m" checked> One</label>
						<label><input type="radio" name="m"> Two</label>
					</fieldset>
				</main>
			</body></html>`,
		);
		const colors = await page.evaluate(() => {
			const resolve = (/** @type {string} */ token) => {
				const p = document.createElement("i");
				p.style.color = `var(${token})`;
				document.body.append(p);
				const c = getComputedStyle(p).color;
				p.remove();
				return c;
			};
			return {
				canvas: resolve("--cirth-canvas"),
				card: resolve("--cirth-card-background-color"),
				rangeBorder: resolve("--cirth-range-active-border-color"),
				segBorder: resolve("--cirth-segmented-border-color"),
				controlBorder: resolve("--cirth-form-element-border-color"),
			};
		});
		expect(colors.rangeBorder, `${scheme} range resting border aligns with control border`).toBe(colors.controlBorder);
		expect(colors.segBorder, `${scheme} segmented resting border aligns with control border`).toBe(colors.controlBorder);
		expect(await paintedContrast(page, colors.rangeBorder, colors.canvas), `${scheme} range border vs canvas >= 3:1`).toBeGreaterThanOrEqual(3);
		expect(await paintedContrast(page, colors.rangeBorder, colors.card), `${scheme} range border vs card >= 3:1`).toBeGreaterThanOrEqual(3);
		expect(await paintedContrast(page, colors.segBorder, colors.canvas), `${scheme} segmented border vs canvas >= 3:1`).toBeGreaterThanOrEqual(3);
		expect(await paintedContrast(page, colors.segBorder, colors.card), `${scheme} segmented border vs card >= 3:1`).toBeGreaterThanOrEqual(3);
	}
});

// R2 A1-02: <fieldset disabled><legend><button> stays interactive per HTML §4.10.16
test("R2 A1-02: controls inside first legend of disabled fieldset remain enabled and interactive", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style><main class="container">
			<button id="ref-enabled" type="button">Enabled</button>
			<fieldset disabled>
				<legend>
					Section
					<button id="leg-btn" type="button">Unlock</button>
					<span id="leg-role" role="button" tabindex="0">Toggle</span>
				</legend>
				<button id="body-btn" type="button">Inside</button>
				<span id="body-role" role="button" tabindex="0">Inside role</span>
			</fieldset>
		</main>`,
	);
	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		return {
			refBg: s("ref-enabled").backgroundColor,
			legBg: s("leg-btn").backgroundColor,
			legPtr: s("leg-btn").pointerEvents,
			legRolePtr: s("leg-role").pointerEvents,
			bodyBg: s("body-btn").backgroundColor,
			bodyPtr: s("body-btn").pointerEvents,
			bodyRolePtr: s("body-role").pointerEvents,
		};
	});
	expect(m.legBg, "legend button keeps enabled fill").toBe(m.refBg);
	expect(m.legPtr, "legend button keeps pointer-events").not.toBe("none");
	expect(m.legRolePtr, "legend role=button keeps pointer-events").not.toBe("none");
	expect(m.bodyBg, "body button in disabled fieldset is disabled").not.toBe(m.refBg);
	expect(m.bodyPtr, "body button has pointer-events: none").toBe("none");
	expect(m.bodyRolePtr, "body role=button has pointer-events: none").toBe("none");
});

// R2 A1-03: input[type=submit|button][aria-busy=true] in Material Dark, aria-disabled exclusion, forced-colors
test("R2 A1-03: input button aria-busy spinner clears contrast in Material Dark, excludes aria-disabled, and adapts to forced-colors", async ({
	page,
	browserName,
}) => {
	await page.emulateMedia({ colorScheme: "dark" });
	await setContent(
		page,
		`<html lang="en" data-theme="dark"><head><style>${css}</style><style>${presets.material}</style></head><body>
			<main class="container">
				<input id="mat-sub" type="submit" value="Save" aria-busy="true">
				<input id="mat-dis" type="submit" value="Save" aria-disabled="true" aria-busy="true">
				<input id="mat-nat-dis" type="submit" value="Save" disabled aria-busy="true">
				<input id="mat-sec-pr" type="button" class="secondary" value="Pinned" aria-pressed="true" aria-busy="true">
			</main>
		</body></html>`,
	);
	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		return {
			subBgImage: s("mat-sub").backgroundImage,
			disBgImage: s("mat-dis").backgroundImage,
			natDisBgImage: s("mat-nat-dis").backgroundImage,
			secPrBgImage: s("mat-sec-pr").backgroundImage,
			subColor: s("mat-sub").color,
			subBg: s("mat-sub").backgroundColor,
		};
	});
	// Filled input button spinner derives from currentColor (not hardcoded white SVG)
	expect(m.subBgImage, "Material Dark submit spinner uses currentColor gradient, not white SVG").toContain("conic-gradient");
	expect(m.secPrBgImage, "pressed .secondary input button uses currentColor gradient over primary fill").toContain("conic-gradient");
	expect(await paintedContrast(page, m.subColor, m.subBg), "Material Dark submit text/spinner color >= 4.5:1").toBeGreaterThanOrEqual(4.5);
	// aria-disabled="true" matches :disabled spinner treatment instead of white-on-fill
	expect(m.disBgImage, "aria-disabled input button uses same spinner as :disabled").toBe(m.natDisBgImage);

	if (browserName !== "webkit") {
		await page.emulateMedia({ forcedColors: "active" });
		const fc = await page.locator("#mat-sub").evaluate((el) => {
			const s = getComputedStyle(el);
			return { bgImage: s.backgroundImage, borderStyle: s.borderTopStyle };
		});
		expect(fc.bgImage, "forced-colors drops un-recolorable background-image spinner").toBe("none");
		expect(fc.borderStyle, "forced-colors shows dashed busy border cue").toBe("dashed");
	}
});

// R2 A1-04: code, samp, var inherit color inside button, a, h1..h4, .notice
test("R2 A1-04: inline code, samp and var inherit surrounding color inside button, a, headings and .notice", async ({
	page,
}) => {
	await page.emulateMedia({ colorScheme: "light" });
	await setContent(
		page,
		`<html lang="en" data-theme="light"><head><style>${css}</style></head><body>
			<main class="container">
				<button id="b" type="button">Run <code id="b-code">npm test</code> <samp id="b-samp">ok</samp> <var id="b-var">x</var></button>
				<p><a id="a" href="#">Inspect <code id="a-code">dist/</code></a></p>
				<h2 id="h2">Heading <code id="h2-code">foo()</code></h2>
				<div class="notice error" id="n"><p>Invalid <code id="n-code">NODE_ENV</code></p></div>
			</main>
		</body></html>`,
	);
	const pairs = [
		["b", "b-code"],
		["b", "b-samp"],
		["b", "b-var"],
		["a", "a-code"],
		["h2", "h2-code"],
		["n", "n-code"],
	];
	const res = await page.evaluate((list) => {
		const c = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id))).color;
		const btnBg = getComputedStyle(/** @type {Element} */ (document.getElementById("b"))).backgroundColor;
		return {
			btnBg,
			pairs: list.map(([parent, child]) => ({ parent, child, parentColor: c(parent), childColor: c(child) })),
		};
	}, pairs);
	for (const p of res.pairs) {
		expect(p.childColor, `#${p.child} inherits #${p.parent} color`).toBe(p.parentColor);
	}
	expect(
		await paintedContrast(page, res.pairs[0].childColor, res.btnBg),
		"<code> inside primary button clears 4.5:1",
	).toBeGreaterThanOrEqual(4.5);

	// Also verify <code> inside Metro Light checked segmented label and .badge clears 4.5:1
	await setContent(
		page,
		`<html lang="en" data-theme="light"><head><style>${css}</style><style>${presets.metro}</style></head><body>
			<main class="container">
				<fieldset class="segmented">
					<label id="seg-lbl"><input type="radio" name="s" checked><code id="seg-code">v2</code></label>
					<label><input type="radio" name="s">v1</label>
				</fieldset>
				<span class="badge error" id="bdg">Err <code id="bdg-code">E42</code></span>
			</main>
		</body></html>`,
	);
	const extra = await page.evaluate(() => {
		const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		return {
			segColor: s("seg-code").color,
			segBg: s("seg-lbl").backgroundColor,
			bdgColor: s("bdg-code").color,
			bdgParentColor: s("bdg").color,
		};
	});
	expect(await paintedContrast(page, extra.segColor, extra.segBg), "Metro Light segmented checked <code> clears 4.5:1").toBeGreaterThanOrEqual(4.5);
	expect(extra.bdgColor, "<code> inside .badge inherits badge ink").toBe(extra.bdgParentColor);
});

// R2 A1-07: forced-colors active on select::picker-icon, picker options, search and validation icons
test.describe("R2 A1-07: forced-colors active form controls", () => {
	test.use({ contextOptions: { forcedColors: "active" } });

	test("select chevron, picker options, search input and validated inputs adapt cleanly to forced-colors", async ({
		page,
		browserName,
	}) => {
		test.skip(browserName === "webkit", "WebKit emulation keeps author colours");
		await setContent(
			page,
			`<style>${css}</style><main class="container">
				<select id="sel"><option value="a">Alpha</option><option value="b" disabled>Beta</option></select>
				<input id="srch" type="search" value="query">
				<input id="srch-inv" type="search" aria-invalid="true" value="bad query">
				<input id="inv" type="text" aria-invalid="true" value="bad">
				<input id="plain" type="text" value="ok">
				<button id="p-dis" type="button" aria-pressed="true" disabled>Locked</button>
			</main>`,
		);
		const m = await page.evaluate(() => {
			const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
			const supportsBaseSelect = CSS.supports("appearance", "base-select");
			return {
				supportsBaseSelect,
				selBg: s("sel").backgroundImage,
				pickerIconDisplay: getComputedStyle(/** @type {Element} */ (document.getElementById("sel")), "::picker-icon").display,
				srchBg: s("srch").backgroundImage,
				srchInvBg: s("srch-inv").backgroundImage,
				srchPadStart: s("srch").paddingInlineStart,
				plainPadStart: s("plain").paddingInlineStart,
				invBg: s("inv").backgroundImage,
				invPadEnd: s("inv").paddingInlineEnd,
				plainPadEnd: s("plain").paddingInlineEnd,
				pDisBorderWidth: Number.parseFloat(s("p-dis").borderTopWidth),
				pDisBorderStyle: s("p-dis").borderTopStyle,
			};
		});
		expect(m.selBg, "select drops baked SVG chevron in forced-colors").toBe("none");
		if (m.supportsBaseSelect) {
			expect(m.pickerIconDisplay, "base-select ::picker-icon is not hidden in forced-colors").not.toBe("none");
		}
		expect(m.srchBg, "search input drops baked SVG icon in forced-colors").toBe("none");
		expect(m.srchInvBg, "invalid search input drops both baked SVG icons in forced-colors").toBe("none");
		expect(m.srchPadStart, "search input drops dead icon padding in forced-colors").toBe(m.plainPadStart);
		expect(m.invBg, "invalid input drops baked SVG icon in forced-colors").toBe("none");
		expect(m.invPadEnd, "invalid input drops dead icon padding in forced-colors").toBe(m.plainPadEnd);
		expect(m.pDisBorderStyle, "disabled pressed toggle uses double border in forced-colors").toBe("double");
		expect(m.pDisBorderWidth, "disabled pressed double border is >= 3px so two lines render").toBeGreaterThanOrEqual(3);
		// Verify compiled CSS rules for picker option :hover/:disabled in forced-colors
		expect(css).toMatch(/forced-colors:\s*active[\s\S]*?highlighttext/i);
		expect(css).toMatch(/forced-colors:\s*active[\s\S]*?option:disabled[\s\S]*?graytext|option[\s\S]*?:disabled[\s\S]*?forced-colors:\s*active[\s\S]*?graytext/i);
	});
});

// R2 A1-14: button[aria-pressed="true"] keeps focus halo via --cirth-control-box-shadow, preserves .ghost.danger/.contrast roles, and signals :disabled
test("R2 A1-14: pressed toggle preserves focus halo, ghost.danger/contrast roles, and disabled cue", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style><main class="container">
			<button id="p-pri" type="button" aria-pressed="true">Primary</button>
			<button id="p-gd" type="button" class="ghost danger" aria-pressed="true">Danger</button>
			<button id="p-gc" type="button" class="ghost contrast" aria-pressed="true">Contrast</button>
			<button id="ref-d" type="button" class="danger">Ref Danger</button>
			<button id="ref-c" type="button" class="contrast">Ref Contrast</button>
			<button id="p-dis" type="button" aria-pressed="true" disabled>Pressed disabled</button>
			<button id="u-dis" type="button" disabled>Unpressed disabled</button>
		</main>`,
	);
	await page.keyboard.press("Tab");
	const priLoc = page.locator("#p-pri");
	if (!(await priLoc.evaluate((el) => el === document.activeElement))) {
		await priLoc.focus();
	}
	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		return {
			priFocusVisible: /** @type {Element} */ (document.getElementById("p-pri")).matches(":focus-visible"),
			priBoxShadow: s("p-pri").boxShadow,
			priTokenShadow: s("p-pri").getPropertyValue("--cirth-control-box-shadow").trim(),
			gdBg: s("p-gd").backgroundColor,
			refDBg: s("ref-d").backgroundColor,
			gcBg: s("p-gc").backgroundColor,
			refCBg: s("ref-c").backgroundColor,
			pDisShadow: s("p-dis").boxShadow,
			uDisShadow: s("u-dis").boxShadow,
			pDisWeight: Number.parseInt(s("p-dis").fontWeight, 10),
		};
	});
	expect(m.priTokenShadow, "pressed inset ring lives in --cirth-control-box-shadow").toContain("inset");
	if (m.priFocusVisible) {
		// Box shadow combines inset ring AND focus halo (6px outer ring)
		expect(m.priBoxShadow, "focused pressed button keeps inset ring").toContain("inset");
		expect(m.priBoxShadow, "focused pressed button includes focus halo layer").toMatch(/inset\s*,|,\s*.*inset/);
	}
	expect(m.gdBg, "pressed .ghost.danger uses danger fill, not primary").toBe(m.refDBg);
	expect(m.gcBg, "pressed .ghost.contrast uses contrast fill, not primary").toBe(m.refCBg);
	expect(m.pDisWeight, "disabled pressed button keeps semibold weight").toBeGreaterThanOrEqual(600);
	expect(m.pDisShadow, "disabled pressed button differs visually from unpressed disabled").not.toBe(m.uDisShadow);
});

// R2 A1-15: button.danger stays red with achromatic primary and in Material Dark prefers-contrast: more
test("R2 A1-15: button.danger keeps red chroma with achromatic primary and Material Dark high contrast", async ({
	page,
}) => {
	const readRedness = async () =>
		page.locator("#d").evaluate((el) => {
			const s = getComputedStyle(el);
			const canvas = document.createElement("canvas");
			canvas.width = canvas.height = 1;
			const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
			g.fillStyle = s.backgroundColor;
			g.fillRect(0, 0, 1, 1);
			const [r, gr, b] = g.getImageData(0, 0, 1, 1).data;
			return { r, g: gr, b, fg: s.color, bg: s.backgroundColor };
		});

	// 1. Achromatic primary
	await setContent(
		page,
		`<style>${css}</style><style>:root { --cirth-primary: oklch(0.45 0 0); }</style>
		<button id="d" type="button" class="danger">Delete</button>`,
	);
	const achr = await readRedness();
	expect(achr.r - achr.g, "achromatic primary danger button is visibly red (R >> G)").toBeGreaterThan(60);
	expect(await paintedContrast(page, achr.fg, achr.bg), "achromatic danger contrast >= 4.5:1").toBeGreaterThanOrEqual(4.5);

	// 2. Material Dark prefers-contrast: more
	if (await reportsContrastMore(page)) {
		await page.emulateMedia({ colorScheme: "dark", contrast: "more" });
		await setContent(
			page,
			`<html lang="en" data-theme="dark"><head><style>${css}</style><style>${presets.material}</style></head><body>
				<button id="d" type="button" class="danger">Delete</button>
			</body></html>`,
		);
		const matHc = await readRedness();
		expect(matHc.r - matHc.g, "Material Dark HC danger button stays visibly red (R - G > 40)").toBeGreaterThan(40);
		expect(await paintedContrast(page, matHc.fg, matHc.bg), "Material Dark HC danger contrast >= 7:1").toBeGreaterThanOrEqual(7);
	}
});

// R2 A1-22: RTL select[multiple] option:checked & .skeleton shimmer, horizontal nav wrap on 200% text zoom, textarea 1lh
test("R2 A1-22: RTL select[multiple] & skeleton shimmer, horizontal nav wraps at 200% text zoom, textarea uses 1lh", async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await page.setViewportSize({ width: 1280, height: 720 });
	await setContent(
		page,
		`<html lang="en" dir="rtl"><head><style>${css}</style><style>html { font-size: 200%; }</style></head><body>
			<header class="container"><nav aria-label="Main"><ul>
				<li><a href="#1">Dashboard</a></li><li><a href="#2">Deployments</a></li>
				<li><a href="#3">Environments</a></li><li><a href="#4">Audit History</a></li>
				<li><a href="#5">Integrations</a></li><li><a href="#6">Organization Settings</a></li>
			</ul></nav></header>
			<main class="container">
				<select id="ms" multiple><option id="opt-c" selected>One</option><option>Two</option></select>
				<div id="sk" class="skeleton">Loading placeholder</div>
			</main>
		</body></html>`,
	);
	const m = await page.evaluate(() => ({
		optShadow: getComputedStyle(/** @type {Element} */ (document.getElementById("opt-c"))).boxShadow,
		skDir: getComputedStyle(/** @type {Element} */ (document.getElementById("sk"))).animationDirection,
		navWrap: getComputedStyle(/** @type {Element} */ (document.querySelector("header nav ul"))).flexWrap,
		overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
	}));
	expect(m.optShadow, "RTL select[multiple] option:checked flips inset bar to right").toMatch(/inset -[0-9.]+px|-[0-9.]+px 0px 0px.*inset/);
	expect(m.skDir, "RTL skeleton shimmer reverses animation direction").toBe("reverse");
	expect(m.navWrap, "horizontal nav wraps at desktop width under 200% text zoom").toBe("wrap");
	expect(m.overflow, "no horizontal overflow at 1280px with 200% text zoom").toBeLessThanOrEqual(0);
	// Textarea validation icon height uses 1lh instead of font-size * line-height
	expect(css).toContain("background-size: var(--cirth-font-size-md) calc(1lh +");
	expect(css).not.toContain("var(--cirth-font-size-md) * var(--cirth-line-height)");
});
