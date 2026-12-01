const fs = require("node:fs");
const path = require("node:path");

const { brotliSize, gzipSize } = require("./compressed-size");
const { minifiedCssFiles } = require("./dist-manifest");

// The size of every minified bundle the manifest promises, as information.
//
// Until 2026-11-15 this was a gate: one gzip budget per bundle, and a
// bundle past its number failed CI. The maintainer turned it into a report.
// A budget had started to steer contract decisions by the byte, and the
// fix it asked for was always the same: raise the number in the change
// that needed it. So nothing here compares a size with a limit, and a
// larger bundle, or a new bundle, is reported like any other.
//
// What still fails is an operational error, because a report built on it
// would be a number nobody measured: dist/ missing, a bundle the manifest
// expects missing or unreadable, a compression that throws. Each one is an
// Error naming its file, never a zero or an estimate.

/**
 * @typedef {object} BundleSize
 * @property {string} name    path inside dist/, e.g. "cirth.min.css"
 * @property {number} bytes   minified, uncompressed
 * @property {number} gzip
 * @property {number} brotli
 */

/**
 * @param {string} distDir
 * @param {object} [options]
 * @param {readonly string[]} [options.bundles] paths inside dist/; the manifest's by default
 * @param {(source: Buffer) => number} [options.gzip]
 * @param {(source: Buffer) => number} [options.brotli]
 * @returns {BundleSize[]}
 */
const measureBundles = (
	distDir,
	{
		bundles = minifiedCssFiles().map((file) => file.replace(/^dist\//, "")),
		gzip = gzipSize,
		brotli = brotliSize,
	} = {},
) => {
	if (!fs.existsSync(distDir) || !fs.statSync(distDir).isDirectory()) {
		throw new Error(`${distDir} not found; run \`npm run build\` first.`);
	}
	if (bundles.length === 0) {
		throw new Error("the manifest lists no minified CSS bundle.");
	}

	return bundles.map((name) => {
		const file = path.join(distDir, name);

		/** @type {Buffer} */
		let source;
		try {
			source = fs.readFileSync(file);
		} catch (error) {
			const reason = /** @type {NodeJS.ErrnoException} */ (error).code ?? String(error);
			throw new Error(`cannot read dist/${name} (${reason}); the build did not produce it.`);
		}

		/** @param {string} encoding @param {(source: Buffer) => number} measure */
		const compressed = (encoding, measure) => {
			try {
				const size = measure(source);
				if (!Number.isInteger(size) || size <= 0) {
					throw new Error(`returned ${size}`);
				}
				return size;
			} catch (error) {
				throw new Error(`${encoding} compression of dist/${name} failed: ${/** @type {Error} */ (error).message}`);
			}
		};

		return {
			name,
			bytes: source.length,
			gzip: compressed("gzip", gzip),
			brotli: compressed("Brotli", brotli),
		};
	});
};

module.exports = { measureBundles };
