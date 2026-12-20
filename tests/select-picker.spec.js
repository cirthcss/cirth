const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { controlHeight } = require("./helpers/density");

// The styled select picker (specs/application-patterns.md, styled select):
// where the engine supports appearance: base-select and the primary pointer
// is fine, a select's picker is one of Cirth's overlays; elsewhere the
// system picker stays, and the closed select looks the same everywhere.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`select-picker.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const builds = [["default", read("cirth.css")], ["classless", read("cirth.classless.css")]];

const markup = `<main><form>
	<label>Environment <select id="s"><option>All environments</option><option selected>Production</option><optgroup label="Staging"><option>staging-eu</option><option disabled id="off">staging-us</option></optgroup></select></label>
	<label>Regions <select id="multiple" multiple><option>eu-west</option><option>us-east</option></select></label>
	<label>Rows <select id="sized" size="3"><option>One</option><option>Two</option><option>Three</option></select></label>
</form></main>`;

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} css
 */
const render = (page, css) => setContent(page, `<html lang="en"><head><title>Select</title><style>${css}</style></head><body>${markup}</body></html>`);

for (const [build, css] of builds) {
	test(`${build}: the closed select keeps the field look; multiple and sized selects keep theirs`, async ({ page }) => {
		await render(page, css);
		const m = await page.evaluate(() => {
			const style = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
			const box = /** @type {Element} */ (document.getElementById("s")).getBoundingClientRect();
			const icon = CSS.supports("selector(::picker-icon)") ? getComputedStyle(/** @type {Element} */ (document.getElementById("s")), "::picker-icon").display : "none";
			return { supported: CSS.supports("appearance", "base-select"), appearance: style("s").appearance, height: box.height, chevron: style("s").backgroundImage.startsWith("url("), icon, multiple: style("multiple").appearance, sized: style("sized").appearance };
		});
		expect(m.appearance).toBe(m.supported ? "base-select" : "none");
		expect(m.height).toBeCloseTo(controlHeight, 0);
		expect(m.chevron, "the chevron is the field's own").toBe(true);
		expect(m.icon, "one chevron only").toBe("none");
		expect(m.multiple).not.toBe("base-select");
		expect(m.sized).not.toBe("base-select");
	});

	test(`${build}: in a filter a short select keeps an 8rem floor; in a narrow form column a select fits the column`, async ({ page }) => {
		await setContent(page, `<html lang="en"><head><title>Select</title><style>${css}</style></head><body><main>
			<search><form><select id="short" aria-label="State"><option>All</option><option>Live</option></select><button type="submit">Filter</button></form></search>
			<form style="display:grid;grid-template-columns:200px 100px"><label for="z">Time zone</label><select id="narrow"><option>Europe/Rome</option></select></form>
		</main></body></html>`);
		const m = await page.evaluate(() => {
			const box = (/** @type {string} */ id) => /** @type {Element} */ (document.getElementById(id)).getBoundingClientRect();
			const form = /** @type {Element} */ (/** @type {Element} */ (document.getElementById("narrow")).closest("form")).getBoundingClientRect();
			return { short: box("short").width, narrow: box("narrow"), formRight: form.right };
		});
		expect(m.short).toBeGreaterThanOrEqual(128 - 0.5);
		expect(m.narrow.width).toBeLessThanOrEqual(100.5);
		expect(m.narrow.right).toBeLessThanOrEqual(m.formRight + 0.5);
	});

	test(`${build}: the closed select's text sits on its centre line at any height and padding`, async ({ page }) => {
		// A select given a height and no block padding, as a toolbar may
		// size one: a native select centres its text, and so must a styled
		// one. The text is the only dark paint in the field's start.
		await setContent(page, `<html lang="en"><head><title>Select</title><style>${css}</style></head><body><main><p>
			<select id="tall" aria-label="Preset" style="block-size: 3rem; padding-block: 0; color: #000; background-color: #fff"><option>Material</option></select></p></main></body></html>`);
		const box = await page.evaluate(() => {
			const r = /** @type {Element} */ (document.getElementById("tall")).getBoundingClientRect();
			return { x: Math.round(r.left) + 4, y: Math.round(r.top) + 4, width: Math.round(r.width / 2), height: Math.round(r.height) - 8, centre: r.height / 2 - 4 };
		});
		const shot = await page.screenshot({ clip: { x: box.x, y: box.y, width: box.width, height: box.height }, scale: "css" });
		const rows = await page.evaluate(async (data) => {
			const image = new Image();
			image.src = `data:image/png;base64,${data}`;
			await image.decode();
			const canvas = document.createElement("canvas");
			canvas.width = image.width;
			canvas.height = image.height;
			const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
			context.drawImage(image, 0, 0);
			const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
			const ink = [];
			for (let y = 0; y < canvas.height; y++) {
				for (let x = 0; x < canvas.width; x++) {
					const i = (y * canvas.width + x) * 4;
					if (pixels[i] + pixels[i + 1] + pixels[i + 2] < 200) {
						ink.push(y);
						break;
					}
				}
			}
			return { first: ink[0], last: ink[ink.length - 1] };
		}, shot.toString("base64"));
		const middle = (rows.first + rows.last + 1) / 2;
		expect(Math.abs(middle - box.centre), JSON.stringify({ rows, centre: box.centre })).toBeLessThanOrEqual(3);
	});

	test(`${build}: where the engine allows it, the picker is an overlay of 32px rows inside a 4px inset`, async ({ page, browserName }) => {
		test.skip(browserName === "firefox", "Firefox 151 has no appearance: base-select: the system picker stays");
		await page.emulateMedia({ reducedMotion: "reduce" });
		await render(page, css);
		await page.locator("#s").click();
		await expect.poll(() => page.evaluate(() => /** @type {Element} */ (document.getElementById("s")).matches(":open"))).toBe(true);
		const m = await page.evaluate(() => {
			const select = /** @type {Element} */ (document.getElementById("s"));
			const rows = [...select.querySelectorAll("option")].map((option) => {
				const style = getComputedStyle(option);
				const r = option.getBoundingClientRect();
				return { left: r.left, width: r.width, height: r.height, weight: style.fontWeight, radius: Number.parseFloat(style.borderTopLeftRadius), checked: /** @type {HTMLOptionElement} */ (option).selected, color: style.color };
			});
			const probe = document.createElement("i");
			probe.style.color = "var(--cirth-disabled-color)";
			document.body.append(probe);
			return { select: select.getBoundingClientRect(), rows, disabled: getComputedStyle(probe).color, off: getComputedStyle(/** @type {Element} */ (document.getElementById("off"))).color };
		});
		// A row against the panel's corner takes the nested radius
		// (specs/nested-radii.md): R the card's radius, d the panel's border
		// and its 4px inset, r the control's radius.
		const radii = await page.evaluate(() => {
			const probe = document.createElement("div");
			document.body.append(probe);
			const read = (/** @type {string} */ value) => { probe.style.borderRadius = value; return Number.parseFloat(getComputedStyle(probe).borderTopLeftRadius); };
			probe.style.borderWidth = "var(--cirth-border-width)";
			probe.style.borderStyle = "solid";
			return { R: read("var(--cirth-card-border-radius)"), r: read("var(--cirth-border-radius)"), edge: Number.parseFloat(getComputedStyle(probe).borderTopWidth) };
		});
		const d = radii.edge + 4;
		const half = radii.R / 2;
		const nested = Math.max(radii.R - d, half + (radii.r - half) * Math.min(1, Math.max(0, (d - half) / half)));
		for (const row of m.rows) {
			expect(row.height).toBeCloseTo(32, 0);
			expect(row.radius).toBeCloseTo(nested, 1);
			// The panel's border and its 4px inset, at least as wide as the field.
			expect(row.left - m.select.left).toBeCloseTo(5, 0);
			expect(row.width + 10).toBeGreaterThanOrEqual(m.select.width - 0.5);
		}
		expect(m.rows.find((row) => row.checked)?.weight).toBe("500");
		expect(m.rows.filter((row) => !row.checked).every((row) => row.weight === "400")).toBe(true);
		expect(m.off).toBe(m.disabled);
	});

	test(`${build}: where the primary pointer is coarse the system picker stays`, async ({ browser, browserName }) => {
		test.skip(browserName !== "chromium", "isMobile emulation is Chromium's");
		const context = await browser.newContext({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 800 } });
		const page = await context.newPage();
		await render(page, css);
		const appearance = await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.getElementById("s"))).appearance);
		expect(appearance).toBe("none");
		await context.close();
	});
}
