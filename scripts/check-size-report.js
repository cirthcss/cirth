const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { brotliSize, gzipSize } = require("./lib/compressed-size");
const { measureBundles } = require("./lib/css-size-report");
const { minifiedCssFiles } = require("./lib/dist-manifest");

// The size report is information: no size fails it, and it fails only when
// it cannot measure (scripts/check-css-size.js).
//
//   node scripts/check-size-report.js
//
// Each check builds a throwaway dist/ in the system temp folder with every
// bundle the manifest expects, so the real dist/ is never read or touched.
// A green log proves nothing about a report, so the checks run the
// command-line script itself and compare its numbers with zlib's.

const reporter = path.join(__dirname, "check-css-size.js");
const bundles = minifiedCssFiles().map((file) => file.replace(/^dist\//, ""));

/** @type {string[]} */
const checks = [];

/**
 * @param {string} label
 * @param {() => void} body
 */
const check = (label, body) => {
	body();
	checks.push(label);
};

/** @param {(dir: string) => void} body */
const withDist = (body) => {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cirth-size-report-"));
	try {
		for (const name of bundles) {
			fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
			fs.writeFileSync(path.join(dir, name), `:root{--size:"${name}"}`);
		}
		body(dir);
	} finally {
		fs.chmodSync(dir, 0o700);
		fs.rmSync(dir, { recursive: true, force: true });
	}
};

/** @param {string} dir */
const run = (dir) =>
	spawnSync(process.execPath, [reporter, `--dist=${dir}`], { encoding: "utf8" });

/** @param {number} value */
const reported = (value) => `${value.toLocaleString("en-US")} B`;

// Rules that do not repeat, so the compressed figures stay large too: about
// 300 KB, several times any number the old budgets held (22,050 B gzip).
const largeCss = () =>
	Array.from(
		{ length: 4_000 },
		(_, index) =>
			`.r${index}{--h:${crypto.createHash("sha256").update(String(index)).digest("hex")}}`,
	).join("");

check("a bundle far past every former budget still exits 0, with zlib's figures", () => {
	withDist((dir) => {
		const name = "cirth.min.css";
		const source = Buffer.from(largeCss());
		fs.writeFileSync(path.join(dir, name), source);

		const result = run(dir);
		assert.equal(result.status, 0, result.stderr);
		const line = result.stdout.split("\n").find((text) => text.startsWith(`dist/${name} `));
		assert.ok(line, `no line for dist/${name} in:\n${result.stdout}`);
		const gzip = gzipSize(source);
		assert.ok(gzip > 100_000, `the fixture compresses to ${gzip} B, too small to test a large bundle`);
		for (const value of [source.length, gzip, brotliSize(source)]) {
			assert.ok(line.includes(reported(value)), `${reported(value)} missing from "${line}"`);
		}
		assert.doesNotMatch(result.stdout + result.stderr, /budget|exceed|✗/i);
	});
});

check("every manifest bundle is reported, a new one with no number of its own", () => {
	withDist((dir) => {
		const result = run(dir);
		assert.equal(result.status, 0, result.stderr);
		for (const name of bundles) {
			assert.match(result.stdout, new RegExp(`^dist/${name.replaceAll(".", "\\.")} `, "m"));
		}
		const unbudgeted = "presets/brand-new.min.css";
		fs.writeFileSync(path.join(dir, unbudgeted), ":root{--brand:new}");
		const rows = measureBundles(dir, { bundles: [...bundles, unbudgeted] });
		assert.equal(rows.at(-1)?.name, unbudgeted);
	});
});

check("a missing bundle is an operational error naming it, exit 1", () => {
	withDist((dir) => {
		const name = bundles.find((bundle) => bundle.startsWith("presets/")) ?? bundles[0];
		fs.rmSync(path.join(dir, name));
		const result = run(dir);
		assert.equal(result.status, 1);
		assert.match(result.stderr, new RegExp(`cannot read dist/${name.replaceAll(".", "\\.")} \\(ENOENT\\)`));
		assert.equal(result.stdout, "", "no partial report is printed");
	});
});

check("an unreadable bundle is an operational error, exit 1", () => {
	if (process.platform === "win32" || process.getuid?.() === 0) {
		return; // permission bits do not stop this reader
	}
	withDist((dir) => {
		const name = bundles[0];
		fs.chmodSync(path.join(dir, name), 0o000);
		const result = run(dir);
		assert.equal(result.status, 1);
		assert.match(result.stderr, new RegExp(`cannot read dist/${name.replaceAll(".", "\\.")} \\(EACCES\\)`));
	});
});

check("a missing dist/ is an operational error, exit 1", () => {
	const result = run(path.join(os.tmpdir(), `cirth-size-report-absent-${process.pid}`));
	assert.equal(result.status, 1);
	assert.match(result.stderr, /not found; run `npm run build` first/);
});

check("a failed or empty compression is an error, never a number", () => {
	withDist((dir) => {
		assert.throws(
			() => measureBundles(dir, { gzip: () => { throw new Error("zlib refused"); } }),
			/gzip compression of dist\/.+ failed: zlib refused/,
		);
		assert.throws(
			() => measureBundles(dir, { brotli: () => 0 }),
			/Brotli compression of dist\/.+ failed: returned 0/,
		);
	});
});

check("--breakdown reports per-module sizes and always exits 0", () => {
	withDist((dir) => {
		const result = spawnSync(process.execPath, [reporter, `--dist=${dir}`, "--breakdown"], {
			encoding: "utf8",
		});
		assert.equal(result.status, 0, result.stderr);
		assert.match(result.stdout, /Module breakdown/);
		assert.match(result.stdout, /forms\/segmented/);
		assert.match(result.stdout, /Information, not a limit/);
	});
});

process.stdout.write(
	checks.map((label) => `  ok  ${label}\n`).join("") +
		`\n[@cirthcss/cirth] Size report verified: ${checks.length} checks passed.\n`,
);
