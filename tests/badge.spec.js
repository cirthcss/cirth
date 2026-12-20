const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// .badge (specs/passive-badges.md): passive metadata. What it promises is
// legible text on the chip it paints, a chip blended into the surface
// beneath it (specs/depth-and-light.md), a secondary quieter than the rest,
// no control behaviour, and a label that wraps between words but never
// inside one.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`badge.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");
const presets = { default: "", plain: read("presets/plain.css"), material: read("presets/material.css"), metro: read("presets/metro.css") };
const variants = ["", "secondary", "success", "warning", "error"];
/** @param {string} context */
const chips = (context) => variants.map((variant) => `<span class="badge ${variant}" data-variant="${variant || "primary"}" data-context="${context}">${variant || "primary"}</span>`).join(" ");

const markup = `
	<p id="line">Deployment RQ-184 ${chips("page")} is due today.</p>
	<p id="plain-line">Deployment RQ-184 is due today.</p>
	<article><header><h3>Billing worker</h3></header><p>${chips("card")}</p></article>
	<div class="notice success"><p>${chips("success-notice")}</p></div>
	<div class="notice error"><p>${chips("error-notice")}</p></div>
	<section class="card"><div class="overflow-auto" tabindex="0" role="region" aria-label="States"><table class="striped">
		<thead><tr><th scope="col">State ${chips("thead")}</th></tr></thead>
		<tbody><tr><td>${chips("row")}</td></tr><tr><td>${chips("row-even")}</td></tr></tbody>
	</table></div></section>`;

/** @param {import("@playwright/test").Page} page @param {string} [preset] @param {string} [body] */
const render = (page, preset = "", body = markup) =>
	setContent(page, `<html lang="en"><head><title>Badges</title><style>${css}</style><style>${preset}</style></head><body><main class="container">${body}</main></body></html>`);

// Canvas-resolved colours and the WCAG ratio; the chips are opaque.
const measure = () => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 1;
	const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));
	/** @param {string} color */
	const rgb = (color) => {
		context.clearRect(0, 0, 1, 1);
		context.fillStyle = "#000";
		context.fillStyle = color;
		context.fillRect(0, 0, 1, 1);
		return [...context.getImageData(0, 0, 1, 1).data];
	};
	/** @param {number[]} channels */
	const luminance = (channels) => {
		const [r, g, b] = channels.slice(0, 3).map((value) => ((value /= 255) <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	/** @param {string} a @param {string} b */
	const ratio = (a, b) => {
		const [high, low] = [luminance(rgb(a)), luminance(rgb(b))].sort((x, y) => y - x);
		return (high + 0.05) / (low + 0.05);
	};
	const probe = document.createElement("i");
	document.body.append(probe);
	probe.style.color = "var(--cirth-canvas)";
	const page = getComputedStyle(probe).color;
	probe.remove();
	return [...document.querySelectorAll(".badge")].map((badge) => {
		const style = getComputedStyle(badge);
		return {
			variant: /** @type {HTMLElement} */ (badge).dataset.variant,
			context: /** @type {HTMLElement} */ (badge).dataset.context,
			fill: style.backgroundColor,
			opaque: rgb(style.backgroundColor)[3] === 255,
			text: ratio(style.color, style.backgroundColor),
			weight: ratio(style.backgroundColor, page),
		};
	});
};

for (const scheme of /** @type {const} */ (["light", "dark"])) {
	for (const [preset, sheet] of Object.entries(presets)) {
		test(`badge (${preset}, ${scheme}): every variant is legible on its own chip, blended into every surface`, async ({ browser }) => {
			const context = await browser.newContext({ colorScheme: scheme });
			const page = await context.newPage();
			await render(page, sheet);
			const badges = await page.evaluate(measure);
			expect(badges.length).toBe(variants.length * 7);
			for (const badge of badges) {
				expect(badge.opaque, `${badge.variant} in ${badge.context} is opaque`).toBe(true);
				expect(badge.text, `${badge.variant} in ${badge.context}`).toBeGreaterThanOrEqual(4.5);
			}
			// A chip blends into the surface beneath it (specs/depth-and-light.md):
			// on a card and in a notice, which records the card's level as its
			// base, it is the same chip.
			for (const variant of ["primary", ...variants.slice(1)]) {
				const fill = (/** @type {string} */ where) => badges.find((badge) => badge.variant === variant && badge.context === where)?.fill;
				expect(fill("success-notice"), `${variant}: a notice's chip is the card's`).toBe(fill("card"));
				expect(fill("error-notice"), `${variant}: a notice's chip is the card's`).toBe(fill("card"));
			}
			// Secondary is the quietest chip against the page.
			const onPage = Object.fromEntries(badges.filter((badge) => badge.context === "page").map((badge) => [badge.variant, badge.weight]));
			for (const variant of ["primary", "success", "warning", "error"]) {
				expect(onPage.secondary, `secondary quieter than ${variant}`).toBeLessThan(onPage[variant]);
			}
			await context.close();
		});
	}
}

test("badge: on a striped row it mixes into the stripe, on a plain row into the card, on a selected row into the untinted level", async ({ page }) => {
	// specs/depth-and-light.md, amended 2026-12-17: the stripe republishes
	// the surface a badge mixes into.
	await render(page, "", `<article class="card"><table class="striped"><tbody>
		<tr><td class="selection"><label><input type="checkbox" aria-label="Select"></label></td><td><span class="badge success" id="on-stripe">Live</span></td></tr>
		<tr><td class="selection"><label><input type="checkbox" aria-label="Select"></label></td><td><span class="badge success" id="on-plain">Live</span></td></tr>
		<tr><td class="selection"><label><input type="checkbox" aria-label="Select" checked></label></td><td><span class="badge success" id="on-selected">Live</span></td></tr>
	</tbody></table></article>`);
	const m = await page.evaluate(() => {
		const fill = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id))).backgroundColor;
		const probe = document.createElement("span");
		probe.className = "badge success";
		const plainCard = /** @type {Element} */ (document.querySelector("article"));
		plainCard.append(probe);
		return { stripe: fill("on-stripe"), plain: fill("on-plain"), selected: fill("on-selected"), card: getComputedStyle(probe).backgroundColor };
	});
	expect(m.plain, "a plain row is the card's surface").toBe(m.card);
	expect(m.stripe, "a stripe moves the base").not.toBe(m.plain);
	expect(m.selected, "a selected striped row keeps the untinted base").toBe(m.card);
});

test("badge: passive, compact, and it does not open the line it sits in", async ({ page }) => {
	await render(page);
	const result = await page.evaluate(() => {
		const badge = /** @type {HTMLElement} */ (document.querySelector("#line .badge"));
		const style = getComputedStyle(badge);
		return {
			height: badge.getBoundingClientRect().height,
			line: /** @type {HTMLElement} */ (document.getElementById("line")).getBoundingClientRect().height,
			plainLine: /** @type {HTMLElement} */ (document.getElementById("plain-line")).getBoundingClientRect().height,
			cursor: style.cursor,
			tabIndex: badge.tabIndex,
			role: badge.getAttribute("role"),
			radius: style.borderTopLeftRadius,
			size: style.fontSize,
		};
	});
	expect(result.height).toBeLessThanOrEqual(24);
	// Within half a pixel: WebKit's baseline alignment of the smaller face
	// adds a fraction.
	expect(result.line, "a badge in a sentence keeps its line height").toBeCloseTo(result.plainLine, 0);
	expect(result.cursor).not.toBe("pointer");
	expect(result.tabIndex).toBe(-1);
	expect(result.role).toBeNull();
	expect(result.radius).toBe("9999px");
	expect(result.size).toBe("12px");
	await page.keyboard.press("Tab");
	expect(await page.evaluate(() => document.activeElement?.classList.contains("badge"))).toBe(false);
});

test("badge: at 320px a label wraps between words, never inside one, and the page does not widen", async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 320, height: 700 } });
	const page = await context.newPage();
	const labels = ["Live", "Rolled back", "Canary", "Overdue", "In attesa di approvazione del responsabile"];
	const body = `
		<p>${labels.map((label) => `<span class="badge warning">${label}</span>`).join(" ")}</p>
		<section class="card"><div class="overflow-auto" tabindex="0" role="region" aria-label="Deployments"><table>
			<thead><tr><th scope="col">Service</th><th scope="col">Region</th><th scope="col">Version</th><th scope="col">State</th><th scope="col" class="numeric">Errors</th></tr></thead>
			<tbody>${labels.map((label) => `<tr><th scope="row">billing-worker-eu</th><td>eu-central</td><td>4.18.2</td><td><span class="badge error">${label}</span></td><td class="numeric">1,284</td></tr>`).join("")}</tbody>
		</table></div></section>
		<div class="overflow-auto" tabindex="0" role="region" aria-label="Plain"><table><tbody>${labels.map((label) => `<tr><th scope="row">billing-worker-eu</th><td>eu-central</td><td>4.18.2</td><td><span class="badge">${label}</span></td></tr>`).join("")}</tbody></table></div>`;
	await render(page, "", body);
	const result = await page.evaluate(() => {
		/** @type {string[]} */
		const broken = [];
		for (const badge of document.querySelectorAll(".badge")) {
			const text = /** @type {Text} */ (badge.firstChild);
			// A word is whole when all of its letters sit on one line.
			let offset = 0;
			for (const word of (text.textContent ?? "").split(" ")) {
				const range = document.createRange();
				range.setStart(text, offset);
				range.setEnd(text, offset + word.length);
				const tops = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top)));
				if (tops.size > 1) broken.push(word);
				offset += word.length + 1;
			}
		}
		return { broken, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
	});
	expect(result.broken).toEqual([]);
	expect(result.overflow).toBe(0);
	// In a scrolling table a badge keeps one line and the table scrolls.
	const lines = await page.evaluate(() =>
		[...document.querySelectorAll(".overflow-auto .badge")].map((badge) => {
			const range = document.createRange();
			range.selectNodeContents(badge);
			return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
		}),
	);
	expect(new Set(lines)).toEqual(new Set([1]));
	await context.close();
});

test("badge: prints as an outlined label in the print ink, from either scheme", async ({ browser }) => {
	const context = await browser.newContext({ colorScheme: "dark" });
	const page = await context.newPage();
	await render(page);
	await page.emulateMedia({ media: "print", colorScheme: "dark" });
	const printed = await page.evaluate(() => {
		const probe = document.createElement("i");
		document.body.append(probe);
		probe.style.color = "var(--cirth-print-color)";
		const ink = getComputedStyle(probe).color;
		probe.remove();
		return [...document.querySelectorAll("#line .badge")].map((badge) => {
			const style = getComputedStyle(badge);
			return { ink: style.color === ink, unfilled: style.backgroundColor === "rgba(0, 0, 0, 0)" };
		});
	});
	for (const badge of printed) expect(badge).toEqual({ ink: true, unfilled: true });
	await context.close();
});

test("badge: the scoped build draws the same chip inside .cirth, and nothing outside it", async ({ page }) => {
	const scoped = read("cirth.scoped.css");
	await setContent(page, `<html lang="en"><head><title>Scoped</title><style>${css}</style></head><body><p><span class="badge success" id="unscoped">Done</span></p></body></html>`);
	const reference = await page.locator("#unscoped").evaluate((badge) => { const style = getComputedStyle(badge); return [style.backgroundColor, style.color, style.borderTopColor, style.borderTopLeftRadius, style.fontSize]; });
	await setContent(page, `<html lang="en"><head><title>Scoped</title><style>${scoped}</style></head><body><div class="cirth"><p><span class="badge success" id="inside">Done</span></p></div><p><span class="badge success" id="outside">Done</span></p></body></html>`);
	const inside = await page.locator("#inside").evaluate((badge) => { const style = getComputedStyle(badge); return [style.backgroundColor, style.color, style.borderTopColor, style.borderTopLeftRadius, style.fontSize]; });
	expect(inside).toEqual(reference);
	expect(await page.locator("#outside").evaluate((badge) => getComputedStyle(badge).borderTopLeftRadius)).toBe("0px");
});

test("badge is a class, so the classless builds have none", () => {
	expect(read("cirth.classless.css")).not.toContain(".badge");
	expect(read("cirth.classless.scoped.css")).not.toContain(".badge");
});
