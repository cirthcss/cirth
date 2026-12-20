const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// Navigation and links (specs/navigation-and-links.md): the current item of
// a stacked navigation carries several signals and a bar that forced
// colours keep; its items are 2px apart and each gap belongs to the item
// after it; a nested list draws a guide rail; a link that opens a new tab
// shows an arrow that never wraps alone and adds nothing to its name.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`nav-current.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const builds = [["default", read("cirth.css")], ["classless", read("cirth.classless.css")]];

const sidebar = `<aside><nav aria-label="Workspace"><ul>
	<li><a id="first" href="#">Overview</a></li>
	<li><a id="current" href="#" aria-current="page"><svg id="icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect width="16" height="16" fill="currentColor"/></svg>Deployments</a></li>
	<li><a id="third" href="#">Services</a>
		<ul id="nested"><li><a id="nested-first" href="#">Queues</a></li><li><a id="nested-current" href="#" aria-current="page">Workers</a></li></ul>
	</li>
	<li><a id="last" href="#">Settings</a></li>
</ul></nav></aside>`;

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} css
 * @param {string} body
 * @param {string} [dir]
 */
const render = (page, css, body, dir = "ltr") => setContent(page, `<html lang="en" dir="${dir}"><head><title>Nav</title><style>${css}</style></head><body><main>${body}</main></body></html>`);

for (const [build, css] of builds) {
	test(`${build}: the current item of a stacked navigation is in the accent at semibold, with its icon and a bar, on the list's own surface`, async ({ page }) => {
		await render(page, css, sidebar);
		const m = await page.evaluate(() => {
			const probe = document.createElement("i");
			document.body.append(probe);
			const role = (/** @type {string} */ value) => { probe.style.color = value; return getComputedStyle(probe).color; };
			const style = (/** @type {string} */ id, /** @type {string | null} */ pseudo = null) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)), pseudo);
			const current = style("current");
			const bar = style("current", "::after");
			const other = style("first", "::after");
			return {
				background: current.backgroundColor, shadow: current.boxShadow,
				color: current.color, weight: current.fontWeight, restWeight: style("first").fontWeight,
				radius: current.borderTopLeftRadius, otherRadius: style("first").borderTopLeftRadius,
				icon: style("icon").color, accent: role("var(--cirth-primary-text)"),
				bar: { content: bar.content, width: bar.borderInlineStartWidth, color: bar.borderInlineStartColor, top: bar.top, bottom: bar.bottom },
				other: other.content, otherEdge: style("first").borderInlineStartWidth,
			};
		});
		// No raised surface and no shadow: the label, the weight and the bar
		// carry the state (amended 2026-12-17).
		expect(m.background).toBe("rgba(0, 0, 0, 0)");
		expect(m.shadow).toBe("none");
		expect(m.color).toBe(m.accent);
		expect(m.weight).toBe("600");
		expect(m.restWeight, "an entry at rest keeps the regular weight").toBe("400");
		expect(m.radius, "the entries' radius, for the hover wash").toBe(m.otherRadius);
		expect(Number.parseFloat(m.radius)).toBeGreaterThan(0);
		expect(m.icon).toBe(m.accent);
		expect(m.bar.content).not.toBe("none");
		expect(m.bar.width).toBe("3px");
		expect(m.bar.color).toBe(m.accent);
		expect([m.bar.top, m.bar.bottom]).toEqual(["6px", "6px"]);
		expect(m.other, "no bar on another item").toBe("none");
		expect(m.otherEdge, "no edge of its own on another item").toBe("0px");
	});

	test(`${build}: aria-selected does not make a link current`, async ({ page }) => {
		await render(page, css, `<aside><nav aria-label="Pages"><ul><li><a id="selected" href="#" aria-selected="true">Selected</a></li><li><a id="plain" href="#">Plain</a></li></ul></nav></aside>
			<nav aria-label="Bar"><ul><li><a id="bar-selected" href="#" aria-selected="true">Selected</a></li><li><a id="bar-plain" href="#">Plain</a></li></ul></nav>`);
		const m = await page.evaluate(() => {
			const read = (/** @type {string} */ id) => {
				const element = /** @type {Element} */ (document.getElementById(id));
				const style = getComputedStyle(element);
				return [style.color, style.fontWeight, style.borderBottomColor, getComputedStyle(element, "::after").content];
			};
			return { selected: read("selected"), plain: read("plain"), barSelected: read("bar-selected"), barPlain: read("bar-plain") };
		});
		expect(m.selected).toEqual(m.plain);
		expect(m.barSelected).toEqual(m.barPlain);
	});

	test(`${build}: stacked items are 2px apart, and a press in a gap opens the item below`, async ({ page }) => {
		await render(page, css, sidebar);
		const m = await page.evaluate(() => {
			const box = (/** @type {string} */ id) => /** @type {Element} */ (document.getElementById(id)).getBoundingClientRect();
			const a = box("first"), b = box("current");
			const x = a.left + a.width / 2;
			const y = (a.bottom + b.top) / 2;
			return { gap: b.top - a.bottom, hit: document.elementFromPoint(x, y)?.closest("a")?.id ?? "" };
		});
		expect(m.gap).toBeCloseTo(2, 0);
		expect(m.hit).toBe("current");
	});

	test(`${build}: a hovered or focused entry takes the wash, keeps its ink and is never underlined`, async ({ page }) => {
		await render(page, css, sidebar);
		const read = (/** @type {string} */ id) => page.evaluate(async (target) => {
			const element = /** @type {Element} */ (document.getElementById(target));
			await Promise.all(element.getAnimations().map((animation) => animation.finished));
			const style = getComputedStyle(element);
			return { color: style.color, line: style.textDecorationLine, background: style.backgroundColor };
		}, id);
		const rest = await read("first");
		const current = await read("current");
		await page.hover("#first");
		const hovered = await read("first");
		expect(hovered.line).toBe("none");
		expect(hovered.color, "the label keeps its ink").toBe(rest.color);
		expect(hovered.background, "the wash").not.toBe(rest.background);
		await page.hover("#current");
		const hoveredCurrent = await read("current");
		expect(hoveredCurrent.line).toBe("none");
		expect(hoveredCurrent.color).toBe(current.color);
		await page.mouse.move(0, 0);
		await page.locator("#last").focus();
		const focused = await read("last");
		expect(focused.line).toBe("none");
		expect(focused.color).toBe(rest.color);
	});

	test(`${build}: a nested list draws a guide rail, and its current item's bar lies over it`, async ({ page }) => {
		await render(page, css, sidebar);
		const m = await page.evaluate(() => {
			const nested = /** @type {Element} */ (document.getElementById("nested"));
			const style = getComputedStyle(nested);
			const probe = document.createElement("i");
			document.body.append(probe);
			probe.style.color = "var(--cirth-muted-border-color)";
			const link = /** @type {Element} */ (document.getElementById("nested-current"));
			const bar = getComputedStyle(link, "::after");
			const railLeft = nested.getBoundingClientRect().left;
			const barLeft = link.getBoundingClientRect().left + Number.parseFloat(bar.left);
			return { width: style.borderInlineStartWidth, color: style.borderInlineStartColor, separator: getComputedStyle(probe).color, railLeft, barLeft };
		});
		expect(m.width).toBe("1px");
		expect(m.color).toBe(m.separator);
		expect(m.barLeft).toBeCloseTo(m.railLeft, 0);
	});

	test(`${build}: a focused current item shows its ring apart from its bar`, async ({ page }) => {
		await render(page, css, sidebar);
		await page.locator("#first").focus();
		await page.keyboard.press("Tab");
		const m = await page.evaluate(() => {
			const element = /** @type {Element} */ (document.activeElement);
			const style = getComputedStyle(element);
			const bar = getComputedStyle(element, "::after");
			return { id: element.id, offset: Number.parseFloat(style.outlineOffset), width: Number.parseFloat(style.outlineWidth), barStart: Number.parseFloat(bar.left), barWidth: Number.parseFloat(bar.borderInlineStartWidth) };
		});
		test.skip(m.id !== "current", "this engine does not move focus to links with Tab");
		// The ring lies inside the item, past the bar's inner edge.
		expect(-m.offset - m.width).toBeGreaterThanOrEqual(m.barStart + m.barWidth);
	});

	test(`${build}: in forced colours only the current item has a bar, and a navbar's current item keeps a mark`, async ({ browser, browserName }) => {
		test.skip(browserName !== "chromium", "forced colours are emulated in Chromium");
		const context = await browser.newContext({ forcedColors: "active" });
		const page = await context.newPage();
		await render(page, css, `<header><nav aria-label="Main"><ul><li><a id="bar-current" href="#" aria-current="page">Home</a></li><li><a id="bar-other" href="#">Docs</a></li></ul></nav></header>${sidebar}`);
		const m = await page.evaluate(() => {
			const style = (/** @type {string} */ id, /** @type {string | null} */ pseudo = null) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)), pseudo);
			const probe = document.createElement("i");
			document.body.append(probe);
			probe.style.color = "GrayText";
			return {
				bar: [style("current", "::after").content, style("current", "::after").borderInlineStartWidth],
				others: ["first", "third", "last"].map((id) => [style(id, "::after").content, style(id).borderInlineStartWidth]),
				navbar: style("bar-current").textDecorationLine, navbarOther: style("bar-other").textDecorationLine,
				rail: style("nested").borderInlineStartColor, gray: getComputedStyle(probe).color,
				nestedBar: style("nested-current", "::after").borderInlineStartColor,
			};
		});
		expect(m.bar[0]).not.toBe("none");
		expect(m.bar[1]).toBe("3px");
		for (const [content, edge] of m.others) {
			expect(content).toBe("none");
			expect(edge).toBe("0px");
		}
		expect(m.rail, "the rail steps back").toBe(m.gray);
		expect(m.nestedBar, "the bar is the full-contrast line").not.toBe(m.gray);
		expect(m.navbar, "a mark that is neither colour nor weight").toContain("underline");
		expect(m.navbarOther).not.toContain("underline");
		await context.close();
	});
}

// --- What else a stacked entry can be -------------------------------------

for (const [build, css] of builds) {
	const button = build === "default" ? 'class="button"' : 'role="button"';
	const extras = `<aside><nav aria-label="More"><ul>
		<li><a id="first" href="#">Overview</a></li>
		<li><a id="ext-current" href="https://example.com" target="_blank" rel="noopener" aria-current="page">Status</a></li>
		<li><a id="busy" href="#" aria-busy="true">Loading</a></li>
		<li><a id="nav-button" ${button} href="#">New</a></li>
	</ul></nav></aside>
	<p><a id="ref-button" ${button} href="#">New</a></p>`;

	test(`${build}: a current entry that opens a new tab keeps its bar, and a busy entry its spinner`, async ({ page }) => {
		await render(page, css, extras);
		const m = await page.evaluate(() => {
			const bar = getComputedStyle(/** @type {Element} */ (document.getElementById("ext-current")), "::after");
			const spinner = getComputedStyle(/** @type {Element} */ (document.getElementById("busy")), "::before");
			return {
				bar: { content: bar.content, mask: bar.maskImage || bar.webkitMaskImage, width: bar.borderInlineStartWidth, padding: bar.paddingInlineStart, background: bar.backgroundColor },
				spinner: { position: spinner.position, mask: spinner.maskImage || spinner.webkitMaskImage },
			};
		});
		expect(m.bar.content).not.toBe("none");
		expect(m.bar.mask, "the bar replaces the arrow").toBe("none");
		expect(m.bar.width).toBe("3px");
		expect(m.bar.padding).toBe("0px");
		expect(m.bar.background).toBe("rgba(0, 0, 0, 0)");
		expect(m.spinner.mask, "the spinner is drawn").toMatch(/url\(/);
		expect(m.spinner.position, "and stays in the line").toBe("static");
	});

	test(`${build}: a link drawn as a button in a stacked nav keeps a button's look on hover`, async ({ page }) => {
		await render(page, css, extras);
		const read = (/** @type {string} */ id) => page.evaluate(async (target) => {
			const element = /** @type {Element} */ (document.getElementById(target));
			await Promise.all(element.getAnimations().map((animation) => animation.finished));
			const style = getComputedStyle(element);
			return { background: style.backgroundColor, color: style.color, line: style.textDecorationLine };
		}, id);
		await page.hover("#ref-button");
		const reference = await read("ref-button");
		await page.hover("#nav-button");
		expect(await read("nav-button")).toEqual(reference);
	});
}

// --- The new-tab arrow ------------------------------------------------------

const links = `<p id="para" style="inline-size: 12ch">Read the <a id="ext" href="https://example.com" target="_blank" rel="noopener">deployment guide</a> today.</p>
	<p style="inline-size: 12ch">Read the <a id="spaced" href="https://example.com" target="_blank" rel="noopener">deployment guide </a>today.</p>
	<p><a id="plain" href="#">Same tab</a> <a id="btn" class="button" href="https://example.com" target="_blank">Open</a>
	<a id="pic" href="https://example.com" target="_blank"><img alt="Logo" width="16" height="16" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></a></p>`;

for (const [build, css] of builds) {
	test(`${build}: a link that opens a new tab shows an arrow, never alone on a line, outside its name`, async ({ page }) => {
		await render(page, css, links);
		const m = await page.evaluate(() => {
			const ext = /** @type {Element} */ (document.getElementById("ext"));
			const after = getComputedStyle(ext, "::after");
			// The arrow ends the link's last fragment (Chromium returns it as a
			// fragment of its own, Firefox and WebKit within the word's): it
			// shares the last word's line when their tops agree.
			const sameLine = (/** @type {string} */ id) => {
				const link = /** @type {Element} */ (document.getElementById(id));
				const words = document.createRange();
				words.selectNodeContents(link);
				const text = [...words.getClientRects()].filter((r) => r.width > 0);
				const arrow = [...link.getClientRects()].at(-1);
				const lastWord = text.at(-1);
				return Boolean(arrow && lastWord && Math.abs(arrow.top - lastWord.top) < 1);
			};
			return {
				content: after.content, mask: after.maskImage || after.webkitMaskImage,
				lines: new Set([...ext.getClientRects()].map((r) => Math.round(r.top))).size,
				sameLine: sameLine("ext"), spacedSameLine: sameLine("spaced"),
				plain: getComputedStyle(/** @type {Element} */ (document.getElementById("plain")), "::after").content,
				pic: getComputedStyle(/** @type {Element} */ (document.getElementById("pic")), "::after").content,
			};
		});
		expect(m.content).toContain("⁠");
		expect(m.mask).toMatch(/url\(/);
		expect(m.lines, "the narrow paragraph wraps the link").toBeGreaterThan(1);
		expect(m.sameLine, "the arrow keeps the last word with it").toBe(true);
		expect(m.spacedSameLine, "even after a trailing space").toBe(true);
		expect(m.plain).toBe("none");
		expect(m.pic, "no arrow beside a picture").toBe("none");
		const name = await page.locator("#ext").ariaSnapshot();
		expect(name).toContain("deployment guide");
		expect(name).not.toMatch(/⁠|arrow|↗/);
		if (build === "default") {
			const button = await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.getElementById("btn")), "::after").content);
			expect(button, "no arrow on a link drawn as a button").not.toContain("⁠");
		}
	});

	test(`${build}: a link around a card shows no arrow, and on paper the address replaces the arrow`, async ({ page }) => {
		await render(page, css, `${links}<a id="card" href="https://example.com" target="_blank" rel="noopener"><article><h2>Card</h2><p>Body</p></article></a>`);
		expect(await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.getElementById("card")), "::after").content)).toBe("none");
		await page.emulateMedia({ media: "print" });
		const m = await page.evaluate(() => {
			const after = getComputedStyle(/** @type {Element} */ (document.getElementById("ext")), "::after");
			return { content: after.content, mask: after.maskImage || after.webkitMaskImage, padding: after.paddingInlineStart, background: after.backgroundColor };
		});
		expect(m.content).toMatch(/attr\(href\)|example\.com/);
		expect(m.mask).toBe("none");
		expect(m.padding).toBe("0px");
		expect(m.background).toBe("rgba(0, 0, 0, 0)");
	});

	test(`${build}: the arrow keeps the same gap from the word in either direction`, async ({ page }) => {
		/** @type {Record<string, number>} */
		const gaps = {};
		for (const dir of ["ltr", "rtl"]) {
			// The word's glyphs and underline are hidden, so the arrow is the
			// only paint on the line.
			await render(page, css, `<p id="line" style="font-size: 32px; padding-inline: 2rem"><a id="ext" href="https://example.com" target="_blank" rel="noopener" style="-webkit-text-fill-color: transparent; text-decoration: none">guide</a></p>`, dir);
			const box = await page.evaluate(() => {
				const link = /** @type {Element} */ (document.getElementById("ext"));
				const words = document.createRange();
				words.selectNodeContents(/** @type {Node} */ (link.firstChild));
				const text = words.getBoundingClientRect();
				const line = /** @type {Element} */ (document.getElementById("line")).getBoundingClientRect();
				return { textLeft: text.left, textRight: text.right, x: Math.round(line.left), y: Math.round(line.top), width: Math.round(line.width), height: Math.round(line.height) };
			});
			const shot = await page.screenshot({ clip: { x: box.x, y: box.y, width: box.width, height: box.height }, scale: "css" });
			const painted = await page.evaluate(async (data) => {
				const image = new Image();
				image.src = `data:image/png;base64,${data}`;
				await image.decode();
				const canvas = document.createElement("canvas");
				canvas.width = image.width;
				canvas.height = image.height;
				const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
				context.drawImage(image, 0, 0);
				const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
				const columns = [];
				for (let x = 0; x < canvas.width; x++) {
					for (let y = 0; y < canvas.height; y++) {
						const i = (y * canvas.width + x) * 4;
						if (Math.abs(pixels[i] - pixels[0]) + Math.abs(pixels[i + 1] - pixels[1]) + Math.abs(pixels[i + 2] - pixels[2]) > 90) {
							columns.push(x);
							break;
						}
					}
				}
				return { first: columns[0], last: columns[columns.length - 1] };
			}, shot.toString("base64"));
			gaps[dir] = dir === "ltr" ? box.x + painted.first - box.textRight : box.textLeft - (box.x + painted.last + 1);
		}
		expect(gaps.ltr).toBeGreaterThanOrEqual(2);
		expect(Math.abs(gaps.ltr - gaps.rtl), JSON.stringify(gaps)).toBeLessThanOrEqual(1.5);
	});

	test(`${build}: in forced colours the arrow is painted in the link's system colour`, async ({ browser, browserName }) => {
		test.skip(browserName !== "chromium", "forced colours are emulated in Chromium");
		const context = await browser.newContext({ forcedColors: "active" });
		const page = await context.newPage();
		await render(page, css, links);
		const m = await page.evaluate(() => {
			const after = getComputedStyle(/** @type {Element} */ (document.getElementById("ext")), "::after");
			const probe = document.createElement("i");
			document.body.append(probe);
			probe.style.color = "LinkText";
			return { adjust: after.forcedColorAdjust, background: after.backgroundColor, link: getComputedStyle(probe).color };
		});
		expect(m.adjust).toBe("none");
		expect(m.background).toBe(m.link);
		await context.close();
	});
}
