const path = require("node:path");

const { BROTLI_QUALITY, GZIP_LEVEL } = require("./lib/compressed-size");
const { measureBundles } = require("./lib/css-size-report");

// Reports the minified, gzip and Brotli size of every bundle in the dist
// manifest (scripts/lib/dist-manifest.js). A report, not a gate: no size
// fails it, however large, and a new bundle needs no number of its own.
// It exits 1 only when it cannot measure: dist/ or an expected bundle is
// missing or unreadable, or a compression fails (scripts/lib/css-size-report.js).
//
// `--dist=<folder>` measures another folder with the same manifest, which is
// how scripts/check-size-report.js tests this file.

const projectRoot = path.join(__dirname, "..");
const distArgument = process.argv.find((argument) => argument.startsWith("--dist="));
const distDir = distArgument
	? path.resolve(distArgument.slice("--dist=".length))
	: path.join(projectRoot, "dist");

/** @type {import("./lib/css-size-report").BundleSize[]} */
let rows;
try {
	rows = measureBundles(distDir);
} catch (error) {
	console.error(`check-css-size: ${/** @type {Error} */ (error).message}`);
	process.exit(1);
}

const nameWidth = Math.max(...rows.map(({ name }) => name.length)) + "dist/".length;
/** @param {number} value */
const bytes = (value) => `${value.toLocaleString("en-US")} B`.padStart(11);

console.log(
	`${"Bundle".padEnd(nameWidth)}  ${"Minified".padStart(11)}  ` +
		`${`gzip -${GZIP_LEVEL}`.padStart(11)}  ${`Brotli q${BROTLI_QUALITY}`.padStart(11)}`,
);
for (const { name, bytes: minified, gzip, brotli } of rows) {
	console.log(
		`${`dist/${name}`.padEnd(nameWidth)}  ${bytes(minified)}  ${bytes(gzip)}  ${bytes(brotli)}`,
	);
}
console.log(
	"\nInformation, not a limit: a size never fails this report.",
);
