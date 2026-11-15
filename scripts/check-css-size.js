const fs = require("node:fs");
const path = require("node:path");

const {
	BROTLI_QUALITY,
	GZIP_LEVEL,
	brotliSize,
	gzipSize,
} = require("./lib/compressed-size");
const { minifiedCssFiles } = require("./lib/dist-manifest");

const projectRoot = path.join(__dirname, "..");
const distDir = path.join(projectRoot, "dist");

// Gzipped ceiling, per bundle.
//
// This used to be one number (14 * 1024) applied to every file in dist/.
// It was doing two jobs badly.
//
// As a *guard* it only ever watched one bundle. The print sheets of the
// time were around 900 B, so a shared 14 KB ceiling let them grow to sixteen
// times their size without a word; the classless builds had two kilobytes of silent room.
// Only the scoped build was ever close enough to the line for the line to
// mean anything, and by the end it was 305 B away, which is not headroom,
// it is a tripwire in front of the next legitimate default.
//
// As a *promise* it was worse. "Under 14 KB" is a number a reader can hold
// the project to, and holding a stylesheet under a round number is not a
// design goal: it is a reason to leave <dl> with the user agent's indent
// and a disclosure marker four pixels off its own line, which is exactly
// what it had started to buy. Cirth is small because its model is small:
// element selectors and custom properties, no component catalogue and no
// runtime, not because it rations correctness by the byte.
//
// So: one budget per bundle, each set a few hundred bytes above what that
// bundle actually measures. Every file is now genuinely watched, including
// the presets, which had no budget at all. Crossing a line here means "look
// at this", not "revert this": raise the number in the same change that
// needs it, and say why in the commit.
//
// The figures below are gzip level 9, which is what the numbers in
// CHANGELOG.md and the documentation are quoted at, and what the delivery
// paths Cirth documents actually send. Brotli quality 11 is printed beside
// each one as information ; see scripts/lib/compressed-size.js for why it
// is not the budgeted number.
/** @type {Record<string, number>} */
const budgets = {
	// The filled icon family adds nine compact vector drawings. The four
	// bundles grow by 1,228 to 1,266 B gzip against 66c30160e; keep a few
	// hundred bytes of useful headroom after that deliberate default.
	// Every main build then takes the print pass, about 690 B gzip once it
	// compresses with the rest (specs/print-in-main-build.md).
	// Media in a card's header and dialog footers of actions add about 100 B
	// to every build (specs/component-rhythm-and-card-composition.md,
	// specs/dialog-footer-actions.md); size does not steer those decisions.
	// The active text role's luminance caps, the status inputs and the
	// table headings' hierarchy (specs/accent-text-contrast.md,
	// specs/default-palette.md, specs/framed-data-tables.md, revisions of
	// 2026-11-12) add about 100 B here. The editorial table base (terminal
	// rules, the table card and its corners, specs/table-presentation.md)
	// adds about 360 B. The native control cells, card footers of commands,
	// wrapping navs in card bands and table-card corners that follow the
	// rows a table shows, of 2026-11-14
	// (specs/native-defaults-and-api-reduction.md), add about 325 B. The
	// build of 2026-11-15 measures 16,321 B and 16,524 B, past that estimate
	// by about 20 B: the budgets gain 100 B each.
	"cirth.classless.min.css": 16_400,
	"cirth.classless.scoped.min.css": 16_600,
	// The Elena-informed refresh adds one public press role and transform
	// states for buttons and overlays. The filled icon family then adds the
	// vector paths described above, and the print pass its 690 B. Card
	// collections and the page introduction (specs/card-collections-and-page-intro.md)
	// add about 130 B to these two class builds; the budget keeps a few
	// hundred bytes above them again, and the maintainer does not want size
	// to steer a layout decision. Natural-width actions, page notices,
	// segmented groups in one row or one column and code cells in scrolling
	// tables add about 750 B more (specs/natural-width-actions.md,
	// specs/page-notices.md, specs/segmented-row-or-column.md,
	// specs/table-code-cells.md), most of it the segmented group's container
	// queries and the two new flow blocks. Passive badges, the framed data
	// table, the shared breadcrumb rule and `.card` beside `article` add
	// about 720 B more (specs/passive-badges.md, specs/framed-data-tables.md,
	// specs/localizable-breadcrumbs.md, specs/neutral-card-container.md);
	// the classless builds grow by about 60 B, the breadcrumb and card
	// selectors they share. The revisions of 2026-11-12 (the active text
	// role, the status inputs, the notice's optional icon and the framed
	// table's toolbar bands, heading hierarchy and row-head width) add about 590 B.
	// The table system of 2026-11-13 (editorial base and table card, the
	// toolbar, compact density, sortable headings, selected rows and sticky
	// heads; specs/table-presentation.md and the five specs it coordinates)
	// adds about 1,530 B: most of it the sort marks, the card's corner
	// selectors and the sticky clearance. The API reduction of 2026-11-14
	// (specs/native-defaults-and-api-reduction.md) takes about 650 B of it
	// back: the frame, the table gates, the toolbar's form rules and the
	// sticky rules go. The budgets were not changed for it.
	"cirth.min.css": 21_750,
	"cirth.scoped.min.css": 22_050,
	"presets/plain.min.css": 400,
	"presets/material.min.css": 1_000,
	"presets/metro.min.css": 1_000,
};

const warnOnly = process.argv.includes("--warn-only");

if (!fs.existsSync(distDir)) {
	console.error("check-css-size: dist/ not found; run `npm run build` first.");
	process.exit(1);
}

const bundles = minifiedCssFiles().map((file) => file.replace(/^dist\//, ""));

if (bundles.length === 0) {
	console.error("check-css-size: no expected minified CSS bundles found.");
	process.exit(1);
}

let failed = false;

// A bundle with no budget is a build mode nobody chose a number for. Fail on
// it rather than let a new entrypoint ship unwatched, which is the failure
// mode the single shared ceiling had.
const unbudgeted = bundles.filter((name) => !(name in budgets));
if (unbudgeted.length > 0) {
	console.error(
		`check-css-size: no budget set for ${unbudgeted.join(", ")}. ` +
			"Add one to scripts/check-css-size.js.",
	);
	process.exit(1);
}

for (const name of bundles) {
	const source = fs.readFileSync(path.join(distDir, name));
	const gzippedBytes = gzipSize(source);
	const budget = budgets[name];
	const overBudget = gzippedBytes >= budget;
	const headroom = budget - gzippedBytes;

	const mark = overBudget ? (warnOnly ? "⚠" : "✗") : "✓";
	console.log(
		`${mark} dist/${name} — ${gzippedBytes} B gzip -${GZIP_LEVEL}` +
			` (budget ${budget} B, ${headroom} B left)` +
			` · ${brotliSize(source)} B Brotli q${BROTLI_QUALITY} if precompressed`,
	);

	if (overBudget) {
		failed = true;
	}
}

if (failed) {
	const message =
		"\ncheck-css-size: a bundle exceeds its gzipped size budget. This is a " +
		"regression guard, not a ceiling to design against: if the growth is " +
		"deliberate, raise that bundle's number in scripts/check-css-size.js " +
		"in the same change and say why in the commit.";

	if (warnOnly) {
		console.warn(message);
	} else {
		console.error(message);
		process.exit(1);
	}
}
