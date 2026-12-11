const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { listPresetNames } = require("../scripts/lib/presets");

// The nested radius of specs/nested-radii.md: a child that Cirth's own
// structure puts against its parent's corner follows the parent's curve
// when it is close, and takes its own radius when it is far:
//   max(R − d, R/2 + (r − R/2) × clamp(0, (d − R/2) / (R/2), 1))
// with R the parent's radius, d the distance between their outer edges
// and r the child's own radius. Measured as computed radii, the expected
// value worked out here from the theme's own tokens, so every preset, and
// a theme whose radii are zero, is held to the same rule.

const read = (/** @type {string} */ file) => fs.readFileSync(path.join(__dirname, "..", "dist", file), "utf8");
const css = read("cirth.css");

/** @type {[string, string, string][]} name, preset sheet, style on main */
const themes = [
	["default", "", ""],
	...listPresetNames().map((name) => /** @type {[string, string, string]} */ ([name, read(`presets/${name}.css`), ""])),
	// R = 0 with a unit, the library's: the rule's own branch for a square
	// parent (Firefox resolves atan2 only for lengths in one unit).
	["square radii", "", "--cirth-border-radius: 0rem"],
	["square containers", "", "--cirth-card-border-radius: 0rem"],
];

/** @param {number} R @param {number} d @param {number} r */
const nested = (R, d, r) => Math.max(R - d, R / 2 + (r - R / 2) * Math.min(1, Math.max(0, R ? (d - R / 2) / (R / 2) : d > 0 ? 1 : 0)));

const markup = (/** @type {string} */ style) => `<main class="container" style="${style}">
	<article id="card"><header id="band"><h2>Deployments</h2></header><p>Body <button id="control" type="button">Save</button></p><footer id="foot">Two selected</footer></article>
	<article><header id="media"><figure><img alt="" width="10" height="10" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'/%3E"></figure></header><p>Caption</p></article>
	<article><table><tbody>
		<tr><td id="corner-start">checkout-api</td><td id="corner-end">Live</td></tr>
		<tr><td id="last-start">billing-worker</td><td id="last-end">Failed</td></tr>
	</tbody></table></article>
	<dialog open><article><header id="dialog-band"><h2>Roll back?</h2></header><p>Nothing is deleted.</p><footer id="dialog-foot"><button type="button">Cancel</button></footer></article></dialog>
	<fieldset class="segmented"><legend>Period</legend><label id="segment"><input type="radio" name="p" checked> Month</label><label id="middle"><input type="radio" name="p"> Quarter</label><label><input type="radio" name="p"> Year</label></fieldset>
	<div class="group"><input id="group-field" aria-label="Search"><button id="group-button" type="button">Go</button></div>
	<details class="dropdown" open><summary>Actions</summary><ul id="panel"><li id="row"><a id="row-link" href="#">Duplicate</a></li><li><label id="row-label"><input type="checkbox"> Notify</label></li></ul></details>
	<nav aria-label="Sections"><ul><li><details class="dropdown" open><summary>More</summary><ul><li><a id="nav-current" href="#" aria-current="page">Overview</a></li></ul></details></li></ul></nav>
</main>`;

/** @param {import("@playwright/test").Page} page */
const measure = (page) => page.evaluate(() => {
	const style = (/** @type {string} */ id, /** @type {string | null} */ pseudo = null) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)), pseudo);
	const px = (/** @type {string} */ value) => Number.parseFloat(value);
	const corners = (/** @type {string} */ id) => {
		const s = style(id);
		return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map(px);
	};
	const panel = getComputedStyle(/** @type {Element} */ (document.getElementById("panel")));
	return {
		card: px(style("card").borderTopLeftRadius),
		edge: px(style("card").borderTopWidth),
		control: px(style("control").borderTopLeftRadius),
		band: corners("band"),
		foot: corners("foot"),
		dialogBand: corners("dialog-band"),
		dialogFoot: corners("dialog-foot"),
		media: corners("media"),
		mediaClip: style("media").overflow,
		cells: { start: corners("corner-start"), end: corners("corner-end"), lastStart: corners("last-start"), lastEnd: corners("last-end") },
		track: px(style("segment").borderTopLeftRadius),
		chosen: ["segment", "middle"].flatMap((id) => [style(id, "::before").borderTopLeftRadius, style(id, "::before").borderBottomRightRadius]).map(px),
		group: [px(style("group-field").borderStartStartRadius), px(style("group-field").borderStartEndRadius), px(style("group-button").borderStartEndRadius)],
		panel: px(panel.borderTopLeftRadius),
		inset: px(panel.paddingTop),
		rows: [...corners("row"), ...corners("row-link"), ...corners("row-label"), ...corners("nav-current")],
	};
});

for (const [theme, sheet, style] of themes) for (const colorScheme of /** @type {const} */ (["light", "dark"])) {
	test(`${theme}, ${colorScheme}: a child against its parent's corner takes the nested radius`, async ({ browser }) => {
		const context = await browser.newContext({ colorScheme, reducedMotion: "reduce" });
		try {
			const page = await context.newPage();
			await setContent(page, `<style>${css}${sheet}</style>${markup(style)}`);
			const m = await measure(page);
			const R = m.card;
			const r = m.control;
			const close = (/** @type {number} */ actual, /** @type {number} */ expected, /** @type {string} */ what) => expect(actual, what).toBeCloseTo(expected, 1);
			const band = nested(R, m.edge, 0);

			// Card and dialog bands, a flush figure and a table card's corner
			// cells: one edge inside the card's corner, no radius of their own;
			// the corners they do not touch stay square.
			for (const value of [m.band[0], m.band[1], m.dialogBand[0], m.dialogBand[1], m.media[0], m.media[1]]) close(value, band, "a top band or a flush figure");
			for (const value of [m.foot[2], m.foot[3], m.dialogFoot[2], m.dialogFoot[3]]) close(value, band, "a bottom band");
			close(m.cells.start[0], band, "the first cell of the first row");
			close(m.cells.end[1], band, "the last cell of the first row");
			close(m.cells.lastEnd[2], band, "the last cell of the last row");
			close(m.cells.lastStart[3], band, "the first cell of the last row");
			for (const value of [m.band[2], m.band[3], m.foot[0], m.foot[1], m.cells.start[3], m.cells.lastStart[0]]) close(value, 0, "a corner away from the card's");
			expect(m.mediaClip, "a flush figure is clipped to the band's corners").toBe("clip");

			// The segmented choice: two edges inside the track's corner, the
			// same on every corner and every segment.
			for (const value of m.chosen) close(value, nested(m.track, m.edge * 2, r), "the chosen surface");

			// The dropdown: the card's radius, 4px of padding, every row by
			// the rule, a label row and a nav's current row included.
			close(m.panel, R, "the dropdown panel");
			expect(m.inset, "the panel's inner padding").toBe(4);
			for (const value of m.rows) close(value, nested(R, m.inset + m.edge, r), "a dropdown row");

			// Not against a corner: a control in a card's padding keeps its own
			// radius, and a group's outer corners are the group's.
			close(m.group[0], r, "the group's outer start corner");
			close(m.group[1], 0, "the joined corner");
			close(m.group[2], r, "the group's outer end corner");
		} finally {
			await context.close();
		}
	});
}

// Right to left, and in the other builds: the bands, the corner cells and
// the dialog follow the same rule; the classless builds have no segmented
// choice, group or dropdown.
const builds = {
	"right to left": { sheet: css, scoped: false, dir: "rtl" },
	scoped: { sheet: read("cirth.scoped.css"), scoped: true, dir: "ltr" },
	classless: { sheet: read("cirth.classless.css"), scoped: false, dir: "ltr" },
	"classless scoped": { sheet: read("cirth.classless.scoped.css"), scoped: true, dir: "ltr" },
};

for (const [name, build] of Object.entries(builds)) {
	test(`${name}: the bands, the corner cells and the dialog take the nested radius`, async ({ page }) => {
		const body = markup("").replace(/<fieldset class="segmented">[\s\S]*<\/nav>/, "");
		await setContent(page, `<html dir="${build.dir}"><head><title>Radii</title><style>${build.sheet}</style></head><body>${build.scoped ? '<div class="cirth">' : ""}${body}${build.scoped ? "</div>" : ""}</body></html>`);
		const m = await page.evaluate(() => {
			const corners = (/** @type {string} */ id) => {
				const s = getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
				return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map(Number.parseFloat);
			};
			const card = getComputedStyle(/** @type {Element} */ (document.getElementById("card")));
			return { R: Number.parseFloat(card.borderTopLeftRadius), edge: Number.parseFloat(card.borderTopWidth), band: corners("band"), foot: corners("foot"), dialog: corners("dialog-band"), start: corners("corner-start"), end: corners("corner-end"), lastStart: corners("last-start"), lastEnd: corners("last-end") };
		});
		const expected = nested(m.R, m.edge, 0);
		expect(m.R, "the card is rounded").toBeGreaterThan(0);
		for (const value of [m.band[0], m.band[1], m.foot[2], m.foot[3], m.dialog[0], m.dialog[1]]) expect(value).toBeCloseTo(expected, 1);
		// Corners as top left, top right, bottom right, bottom left. In a
		// right-to-left table the first cell is on the right, so its corner
		// is the card's top right.
		const cells = build.dir === "rtl"
			? [m.start[1], m.end[0], m.lastEnd[3], m.lastStart[2]]
			: [m.start[0], m.end[1], m.lastEnd[2], m.lastStart[3]];
		for (const value of cells) expect(value, "a corner cell").toBeCloseTo(expected, 1);
	});
}
