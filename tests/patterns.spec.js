const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// Application patterns (specs/application-patterns.md): the keycap, the
// loading placeholder, the avatar and the pagination, and the status
// families on popovers. Every size is read from layout; colours as painted.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`patterns.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const builds = { default: read("cirth.css"), classless: read("cirth.classless.css") };
const editorial = read("cirth.editorial.css");

/** @param {string} css @param {string} body @param {{ htmlClass?: string, scheme?: string, head?: string }} [options] */
const doc = (css, body, { htmlClass = "", scheme = "light", head = "" } = {}) =>
	`<html lang="en" data-theme="${scheme}"${htmlClass ? ` class="${htmlClass}"` : ""}><head><title>Patterns</title><style>${css}</style>${htmlClass === "editorial" ? `<style>${editorial}</style>` : ""}${head}</head><body><main class="container">${body}</main></body></html>`;

/** @param {import("@playwright/test").Page} page @param {string} id */
const box = (page, id) => page.evaluate((id) => {
	const r = /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
	return { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
}, id);

/** @param {import("@playwright/test").Page} page @param {string} a @param {string} b */
const contrast = (page, a, b) => page.evaluate(([a, b]) => {
	const context = /** @type {CanvasRenderingContext2D} */ (document.createElement("canvas").getContext("2d", { willReadFrequently: true }));
	/** @param {string} value */
	const rgb = (value) => {
		context.clearRect(0, 0, 1, 1);
		context.fillStyle = value;
		context.fillRect(0, 0, 1, 1);
		return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
	};
	/** @param {number[]} c */
	const lum = (c) => c.map((x) => { const v = x / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
	const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((m, n) => n - m);
	return (x + 0.05) / (y + 0.05);
}, [a, b]);

// --- kbd ---------------------------------------------------------------

for (const [name, css] of Object.entries(builds)) {
	for (const htmlClass of ["", "editorial"]) {
		test(`${name}${htmlClass ? ", editorial" : ""}: a key never grows its line or a table row; one key is square; a combination is one cap per key`, async ({ page }) => {
			await setContent(page, doc(css, `<p id="plain">A line of text.</p><p id="line">Press <kbd id="key">Ctrl</kbd> + <kbd id="one">K</kbd>, or <kbd id="combo"><kbd id="inner">⌘</kbd><kbd>K</kbd></kbd>.</p>
				<table><tbody><tr><td>one</td></tr><tr id="row"><td>Open <kbd>N</kbd></td></tr><tr><td>three</td></tr></tbody></table>
				<table><tbody><tr><td>one</td></tr><tr id="row0"><td>Open</td></tr><tr><td>three</td></tr></tbody></table>`, { htmlClass }));
			const [plain, line, key, one, row, row0] = await Promise.all(["plain", "line", "key", "one", "row", "row0"].map((id) => box(page, id)));
			expect(line.height).toBeCloseTo(plain.height, 1);
			expect(row.height).toBeCloseTo(row0.height, 1);
			// As tall as the line less 2px at 14px text, give or take the text's
			// fraction, and never taller on a looser line.
			expect(key.height).toBeLessThanOrEqual(plain.height - 1.5);
			if (!htmlClass) expect(key.height).toBeGreaterThanOrEqual(plain.height - 2.5);
			expect(one.width).toBeGreaterThanOrEqual(one.height - 0.5);
			const combo = await page.locator("#combo").evaluate((el) => { const s = getComputedStyle(el); return { border: s.borderTopWidth, background: s.backgroundColor }; });
			expect(combo.border).toBe("0px");
			expect(combo.background).toBe("rgba(0, 0, 0, 0)");
			// A key in a combination is the size of a single key.
			const inner = await box(page, "inner");
			expect(inner.height).toBeCloseTo(one.height, 1);
		});
	}
}

for (const scheme of ["light", "dark"]) {
	test(`${scheme}: a key is a raised cap, light in light and dark in dark, its edge at 3:1 on the page and on a card, its text at 4.5:1`, async ({ page }) => {
		await setContent(page, doc(builds.default, `<p>Press <kbd id="key">K</kbd>.</p><section class="card" id="card"><p>Press <kbd id="card-key">K</kbd>.</p></section>`, { scheme }));
		const m = await page.evaluate(() => {
			const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
			const probe = document.createElement("i");
			document.body.append(probe);
			probe.style.color = "var(--cirth-surface-raised)";
			const raised = getComputedStyle(probe).color;
			probe.style.color = "var(--cirth-canvas)";
			const canvas = getComputedStyle(probe).color;
			probe.remove();
			return { fill: s("key").backgroundColor, ink: s("key").color, edge: s("key").borderTopColor, shadow: s("key").boxShadow, card: s("card").backgroundColor, raised, canvas };
		});
		expect(m.fill).toBe(m.raised);
		expect(m.shadow).toContain("inset");
		expect(await contrast(page, m.edge, m.canvas), "edge on the page").toBeGreaterThanOrEqual(3);
		expect(await contrast(page, m.edge, m.card), "edge on a card").toBeGreaterThanOrEqual(3);
		expect(await contrast(page, m.ink, m.fill), "text on the cap").toBeGreaterThanOrEqual(4.5);
		const lightness = await page.evaluate((fill) => {
			const c = /** @type {CanvasRenderingContext2D} */ (document.createElement("canvas").getContext("2d"));
			c.fillStyle = fill;
			c.fillRect(0, 0, 1, 1);
			const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
			return (r + g + b) / 3;
		}, m.fill);
		if (scheme === "light") expect(lightness).toBeGreaterThan(200);
		else expect(lightness).toBeLessThan(80);
	});
}

// --- skeleton ----------------------------------------------------------

const busyTable = `<div class="overflow-auto"><table id="busy" aria-busy="true"><tbody>
	<tr aria-hidden="true"><td><span class="skeleton">Ada Lovelace</span></td><td>x</td></tr>
	<tr aria-hidden="true"><td><span class="skeleton" id="cell">Riccardo Pastori</span></td><td>x</td></tr>
	<tr aria-hidden="true"><td><span class="skeleton">Grace Hopper</span></td><td>x</td></tr></tbody></table></div>
	<div class="overflow-auto"><table><tbody><tr><td>Ada Lovelace</td><td>x</td></tr><tr><td id="real">Riccardo Pastori</td><td>x</td></tr><tr><td>Grace Hopper</td><td>x</td></tr></tbody></table></div>
	<p id="spin" aria-busy="true" aria-label="Loading"></p>
	<p class="skeleton" id="para" aria-hidden="true">A placeholder paragraph long enough to wrap onto a second line inside a narrow column of text.</p>
	<p id="text">A placeholder paragraph long enough to wrap onto a second line inside a narrow column of text.</p>
	<div class="skeleton" id="block" style="block-size: 5rem"></div>`;

test("skeleton: a busy region with placeholders draws no spinner; one without keeps it; a line keeps its height; text is unseen", async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await setContent(page, doc(builds.default, busyTable));
	const m = await page.evaluate(() => {
		const el = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));
		return {
			busy: getComputedStyle(el("busy"), "::before").content,
			spin: getComputedStyle(el("spin"), "::before").content,
			cellColor: getComputedStyle(el("cell")).color,
			mask: getComputedStyle(el("para")).maskImage,
			para: el("para").getBoundingClientRect().height,
			text: el("text").getBoundingClientRect().height,
			cell: el("cell").parentElement?.getBoundingClientRect().height,
			real: el("real").getBoundingClientRect().height,
			block: el("block").getBoundingClientRect().height,
		};
	});
	expect(m.busy).toBe("none");
	expect(m.spin).not.toBe("none");
	expect(m.cellColor).toBe("rgba(0, 0, 0, 0)");
	expect(m.mask).toContain("gradient");
	expect(m.para).toBeCloseTo(m.text, 1);
	expect(m.cell).toBeCloseTo(/** @type {number} */ (m.real), 1);
	expect(m.block).toBeCloseTo(80, 0);
});

for (const motion of /** @type {const} */ (["no-preference", "reduce"])) {
	test(`skeleton: the shimmer runs only without a reduced-motion preference (${motion})`, async ({ browser }) => {
		const context = await browser.newContext({ reducedMotion: motion });
		const page = await context.newPage();
		await setContent(page, doc(builds.default, busyTable));
		const name = await page.locator("#block").evaluate((el) => getComputedStyle(el).animationName);
		expect(name).toBe(motion === "reduce" ? "none" : "cirth-skeleton-shimmer");
		await context.close();
	});
}

test("skeleton: in forced colours each placeholder is one still GrayText box with its text unseen", async ({ browser, browserName }) => {
	test.skip(browserName !== "chromium", "forced colours are emulated in Chromium");
	const context = await browser.newContext({ forcedColors: "active", reducedMotion: "no-preference" });
	const page = await context.newPage();
	await setContent(page, doc(builds.default, busyTable));
	const m = await page.locator("#para").evaluate((el) => { const s = getComputedStyle(el); return { color: s.color, outline: s.outlineStyle, mask: s.maskImage, image: s.backgroundImage, animation: s.animationName }; });
	expect(m.color).toBe("rgba(0, 0, 0, 0)");
	expect(m.outline).toBe("solid");
	expect(m.mask).toBe("none");
	expect(m.image).toBe("none");
	expect(m.animation).toBe("none");
	await context.close();
});

test("skeleton: what a placeholder holds is hidden and out of the tab order; an avatar placeholder keeps its circle", async ({ page }) => {
	await setContent(page, doc(builds.default, `<div class="skeleton" aria-hidden="true"><h3 id="child-h">Title</h3><p>By <a id="child-a" href="#">someone</a></p></div><p><span class="avatar skeleton" id="avatar-skeleton" aria-hidden="true"></span> Loading</p>`));
	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		return { h: s("child-h").visibility, a: s("child-a").visibility, radius: s("avatar-skeleton").borderTopLeftRadius, display: s("avatar-skeleton").display };
	});
	expect(m.h).toBe("hidden");
	expect(m.a).toBe("hidden");
	await page.keyboard.press("Tab");
	expect(await page.evaluate(() => document.activeElement?.id ?? "")).not.toBe("child-a");
	expect(m.radius).toBe("50%");
	expect(m.display).toBe("inline-flex");
});

test("skeleton: the classless builds have no placeholder", async ({ page }) => {
	await setContent(page, doc(builds.classless, busyTable));
	expect(await page.locator("#cell").evaluate((el) => getComputedStyle(el).color)).not.toBe("rgba(0, 0, 0, 0)");
});

// --- avatar ------------------------------------------------------------

const avatars = `<p id="plain">A line of text.</p><p id="line"><span class="avatar" id="initials" aria-hidden="true">AL</span> Ada Lovelace joined.</p>
	<table><tbody><tr><td>one</td></tr><tr id="row"><td><img class="avatar" id="img" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E"> Ada</td></tr><tr><td>three</td></tr></tbody></table>
	<table><tbody><tr><td>one</td></tr><tr id="row0"><td>Ada</td></tr><tr><td>three</td></tr></tbody></table>
	<p><img class="avatar" id="big" alt="" width="40" height="40" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E"></p>`;

for (const htmlClass of ["", "editorial"]) {
	test(`avatar${htmlClass ? ", editorial" : ""}: 24px and round by default, never growing a line or a row; initials at 10.8px; an img's width keeps its size`, async ({ page }) => {
		await setContent(page, doc(builds.default, avatars, { htmlClass }));
		const [plain, line, initials, img, row, row0, big] = await Promise.all(["plain", "line", "initials", "img", "row", "row0", "big"].map((id) => box(page, id)));
		expect(initials.width).toBeCloseTo(24, 1);
		expect(initials.height).toBeCloseTo(24, 1);
		expect(img.width).toBeCloseTo(24, 1);
		expect(line.height).toBeCloseTo(plain.height, 1);
		expect(row.height).toBeCloseTo(row0.height, 1);
		expect(big.width).toBe(40);
		const s = await page.locator("#initials").evaluate((el) => { const c = getComputedStyle(el); return { size: Number.parseFloat(c.fontSize), radius: c.borderTopLeftRadius }; });
		// Bound to the 24px circle's base geometry: 10.8px stays 45% of the circle
		// in editorial too (A1-31).
		expect(s.size).toBeCloseTo(10.8, 1);
		expect(s.radius).toBe("50%");
	});
}

test("avatar: with width and height attributes it keeps a line; a larger one keeps its own height; in a flex row it is centred, not stretched or compressed", async ({ page }) => {
	const src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";
	await setContent(page, doc(builds.default, `<p id="plain">A line of text.</p>
		<p id="attr"><img class="avatar" alt="" width="24" height="24" src="${src}"> Ada</p>
		<p id="large-line"><span class="avatar" id="large" style="inline-size: 40px" aria-hidden="true">AL</span> Ada</p>
		<div id="cell" style="display: flex; gap: 8px"><img class="avatar" id="flex" alt="" src="${src}"><div>Ada Lovelace<br>ada@example.com</div></div>
		<div id="narrow" style="display: flex; gap: 8px; inline-size: 160px"><span class="avatar" id="narrow-initials" aria-hidden="true">AL</span><img class="avatar" id="narrow-img" alt="" src="${src}"><div>A long label that would squeeze a flexible sibling inside a narrow row.</div></div>`));
	const [plain, attr, largeLine, large, cell, flex, narrowInitials, narrowImg] = await Promise.all(["plain", "attr", "large-line", "large", "cell", "flex", "narrow-initials", "narrow-img"].map((id) => box(page, id)));
	expect(attr.height).toBeCloseTo(plain.height, 1);
	expect(large.height).toBeCloseTo(40, 1);
	expect(largeLine.height).toBeGreaterThanOrEqual(large.height - 4.5);
	expect(flex.height).toBeCloseTo(24, 1);
	expect(flex.width).toBeCloseTo(24, 1);
	expect(flex.top + flex.height / 2).toBeCloseTo(cell.top + cell.height / 2, 0);
	expect(narrowInitials.width).toBeCloseTo(24, 1);
	expect(narrowInitials.height).toBeCloseTo(24, 1);
	expect(narrowImg.width).toBeCloseTo(24, 1);
	expect(narrowImg.height).toBeCloseTo(24, 1);
});

test("avatar: in forced colours an initials avatar keeps a circular edge and an avatar placeholder keeps its outline", async ({ browser, browserName }) => {
	test.skip(browserName !== "chromium", "forced colours are emulated in Chromium");
	const context = await browser.newContext({ forcedColors: "active" });
	const page = await context.newPage();
	await setContent(page, doc(builds.default, `<p><span class="avatar" id="initials" aria-hidden="true">AL</span> <span class="avatar skeleton" id="ph" aria-hidden="true"></span></p>`));
	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		return {
			initialsBorder: s("initials").borderTopStyle,
			initialsWidth: Number.parseFloat(s("initials").borderTopWidth),
			initialsRadius: s("initials").borderTopLeftRadius,
			phBorder: s("ph").borderTopStyle,
			phOutline: s("ph").outlineStyle,
		};
	});
	expect(m.initialsBorder).toBe("solid");
	expect(m.initialsWidth).toBeGreaterThanOrEqual(1);
	expect(m.initialsRadius).toBe("50%");
	expect(m.phBorder).toBe("none");
	expect(m.phOutline).toBe("solid");
	await context.close();
});

// --- pagination --------------------------------------------------------

const pages = `<section class="card"><nav class="pagination" aria-label="Pages"><ul>
	<li><a id="prev"><span aria-hidden="true">‹</span><span class="sr-only">Previous page</span></a></li><li><a id="p1" href="#1">1</a></li><li><a id="p2" href="#2" aria-current="page">2</a></li><li><a id="p3" href="#3">3</a></li><li><span id="gap">…</span></li><li><a id="p12" href="#12">12</a></li><li><a id="next" href="#3"><span aria-hidden="true">›</span><span class="sr-only">Next page</span></a></li>
	</ul></nav></section>`;

for (const scheme of ["light", "dark"]) {
	test(`pagination, ${scheme}: 32px squares 4px apart, each gap the next link's, a current page with an edge at 3:1`, async ({ page }) => {
		await setContent(page, doc(builds.default, pages, { scheme }));
		const [p1, p2, p3, gap] = await Promise.all(["p1", "p2", "p3", "gap"].map((id) => box(page, id)));
		for (const b of [p1, p2, p3, gap]) {
			expect(b.height).toBeCloseTo(32, 0);
			expect(b.width).toBeGreaterThanOrEqual(31.5);
		}
		expect(p2.left - p1.right).toBeCloseTo(4, 0);
		// A press in the gap before a link opens that link.
		const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("a")?.id ?? null, [p1.right + 2, p1.top + p1.height / 2]);
		expect(hit).toBe("p2");
		const current = await page.locator("#p2").evaluate((el) => {
			const s = getComputedStyle(el);
			const card = /** @type {Element} */ (el.closest(".card"));
			return { edge: s.borderTopColor, card: getComputedStyle(card).backgroundColor, weight: s.fontWeight };
		});
		expect(await contrast(page, current.edge, current.card)).toBeGreaterThanOrEqual(3);
		expect(Number(current.weight)).toBeGreaterThanOrEqual(600);
		expect(await page.locator("#prev").evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
		// The current page keeps the corner; the ellipsis is muted; a page under
		// the pointer or focused keeps its ink.
		const states = await page.evaluate(() => {
			const probe = document.createElement("i");
			document.body.append(probe);
			probe.style.color = "var(--cirth-muted-color)";
			const muted = getComputedStyle(probe).color;
			probe.style.color = "var(--cirth-ink)";
			const ink = getComputedStyle(probe).color;
			probe.remove();
			const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
			return { radius: s("p2").borderTopLeftRadius, p1radius: s("p1").borderTopLeftRadius, gap: s("gap").color, muted, ink };
		});
		expect(states.radius).toBe(states.p1radius);
		expect(states.gap).toBe(states.muted);
		await page.hover("#p1");
		expect(await page.locator("#p1").evaluate((el) => getComputedStyle(el).color)).toBe(states.ink);
		await page.focus("#p3");
		expect(await page.locator("#p3").evaluate((el) => getComputedStyle(el).color)).toBe(states.ink);
	});
}

for (const [where, wrap] of /** @type {const} */ ([
	["a side column", (/** @type {string} */ nav) => `<aside>${nav}</aside>`],
	["a disclosure", (/** @type {string} */ nav) => `<details open><summary>History</summary>${nav}</details>`],
	["a banner header", (/** @type {string} */ nav) => `<header>${nav}</header>`],
])) {
	test(`pagination in ${where}: one row of pages, no navigation bar on the current page, each gap the next link's`, async ({ page }) => {
		const nav = pages.replace('<section class="card">', "").replace("</section>", "");
		await setContent(page, `<html lang="en"><head><title>Patterns</title><style>${builds.default}</style></head><body>${wrap(nav)}<main><p>Body.</p></main></body></html>`);
		const [p1, p2, p3] = await Promise.all(["p1", "p2", "p3"].map((id) => box(page, id)));
		expect(p2.top).toBeCloseTo(p1.top, 0);
		expect(p3.top).toBeCloseTo(p1.top, 0);
		expect(p2.left - p1.right).toBeCloseTo(4, 0);
		const after = await page.locator("#p2").evaluate((el) => getComputedStyle(el, "::after").content);
		expect(after).toBe("none");
		const gap = await page.locator("#p3").evaluate((el) => Number.parseFloat(getComputedStyle(el, "::before").blockSize) || el.getBoundingClientRect().height);
		expect(gap).toBeGreaterThanOrEqual(p3.height - 0.5);
	});
}

test("pagination: 44px wherever any coarse pointer exists, and it wraps at 320px without scrolling the page", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 320, height: 700 }, hasTouch: true });
	const page = await context.newPage();
	await setContent(page, doc(builds.default, pages.replace("<li><span", "<li><a href='#4'>4</a></li><li><a href='#5'>5</a></li><li><a href='#6'>6</a></li><li><span")));
	if (await page.evaluate(() => matchMedia("(any-pointer: coarse)").matches)) expect((await box(page, "p1")).height).toBeCloseTo(44, 0);
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
	await context.close();
});

// --- popover families --------------------------------------------------

const popovers = `<div popover id="neutral"><p>Neutral.</p></div>
	<div popover class="success" id="success"><p><strong>Saved.</strong> <a href="#" id="success-link">Undo</a></p></div>
	<div popover="hint" class="warning" id="warning"><p><strong>Queued.</strong> <a href="#" id="warning-link">Details</a></p></div>
	<div popover="manual" class="error" id="error"><p><strong>Failed.</strong> <a href="#" id="error-link">Logs</a></p></div>
	<div popover="manual" id="bare"><p>Unstyled.</p></div>`;

for (const scheme of ["light", "dark"]) {
	test(`popover families, ${scheme}: success on auto, warning on hint, error on manual take an opaque tint and their links hold 4.5:1; a bare manual popover stays unstyled`, async ({ page }) => {
		await setContent(page, doc(builds.default, popovers, { scheme }));
		for (const id of ["success", "warning", "error"]) {
			await page.evaluate((id) => { for (const el of document.querySelectorAll("[popover]")) if (el.matches(":popover-open")) /** @type {HTMLElement} */ (el).hidePopover(); /** @type {HTMLElement} */ (document.getElementById(id)).showPopover(); }, id);
			const m = await page.locator(`#${id}`).evaluate((el) => {
				const s = getComputedStyle(el);
				const n = getComputedStyle(/** @type {Element} */ (document.getElementById("neutral")));
				const link = getComputedStyle(/** @type {Element} */ (document.getElementById(`${el.id}-link`)));
				const text = getComputedStyle(/** @type {Element} */ (el.querySelector("p")));
				const strong = getComputedStyle(/** @type {Element} */ (el.querySelector("strong")));
				return { background: s.backgroundColor, border: s.borderTopColor, padding: s.paddingTop, filter: s.backdropFilter, neutral: n.backgroundColor, link: link.color, text: text.color, strong: strong.color };
			});
			expect(m.background, id).not.toMatch(/\/ 0\.|, 0\.\d+\)$/);
			expect(m.border, id).not.toBe("rgba(0, 0, 0, 0)");
			expect(m.padding, id).toBe("8px");
			expect(m.filter, id).toBe("none");
			expect(await contrast(page, m.link, m.background), `${id} link`).toBeGreaterThanOrEqual(4.5);
			expect(await contrast(page, m.text, m.background), `${id} text`).toBeGreaterThanOrEqual(4.5);
			expect(await contrast(page, m.strong, m.background), `${id} title`).toBeGreaterThanOrEqual(4.5);
		}
		await page.evaluate(() => /** @type {HTMLElement} */ (document.getElementById("bare")).showPopover());
		expect(await page.locator("#bare").evaluate((el) => getComputedStyle(el).paddingTop)).not.toBe("8px");
	});
}

test("popover families: the classless builds leave a manual popover with a family class unstyled", async ({ page }) => {
	await setContent(page, doc(builds.classless, popovers));
	await page.evaluate(() => /** @type {HTMLElement} */ (document.getElementById("error")).showPopover());
	expect(await page.locator("#error").evaluate((el) => getComputedStyle(el).paddingTop)).not.toBe("8px");
});
