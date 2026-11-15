const fs = require("node:fs");
const path = require("node:path");
const { checkBuiltLinks } = require("./lib/check-built-links");
const { docsPathPrefix } = require("./lib/docs-site");

const projectRoot = path.join(__dirname, "..");

// Directories that hold generated, cached, or vendored content, never hand
// authored, so link rot there isn't a documentation bug.
const excludedDirnames = new Set([
	"node_modules",
	".git",
	"dist",
	"cache",
	".temp",
	".astro",
	".agent-harness",
	".claude",
]);

const trackedFileExtensions = new Set([".md", ".mdx", ".njk", ".ts", ".mts"]);

/** @param {string} folder @returns {string[]} */
const getTrackedFiles = (folder) =>
	fs
		.readdirSync(folder, { withFileTypes: true })
		.flatMap((entry) => {
			if (entry.isDirectory()) {
				return excludedDirnames.has(entry.name)
					? []
					: getTrackedFiles(path.join(folder, entry.name));
			}

			return trackedFileExtensions.has(path.extname(entry.name))
				? [path.join(folder, entry.name)]
				: [];
		})
		.sort();

/**
 * @param {string} source
 * @param {number} index
 */
const lineAt = (source, index) => source.slice(0, index).split("\n").length;

/** @type {string[]} */
const violations = [];

// Check A — every github.com/cirthcss/cirth/(blob|tree)/<ref> link must
// point at "master" or a real release tag (vX.Y.Z), never a branch like the
// long-gone "develop". A stale ref silently serves outdated file contents.
const repoRefPattern =
	/github\.com\/cirthcss\/cirth\/(?:blob|tree)\/([^/\s"')]+)/g;
const semverTagPattern = /^v\d+\.\d+\.\d+$/;

// Check B — every relative markdown link ([text](target)) in a hand-written
// .md/.mdx file must resolve to a real file. Two conventions coexist:
// - README.md, CHANGELOG.md, and .github/**/*.md use plain repo-relative
//   file paths (docs/colors.md, ../LICENSE.md, .github/CONTRIBUTING.md).
// - docs/src/pages/**/*.md use root-relative page routes (/colors,
//   /forms/, no extension), resolved against docs/src/pages/ instead.
const markdownLinkPattern = /(?<!!)\[[^\]]*\]\(([^)]+)\)/g;

// A recipe's page is paginated from docs/src/_data/recipes.js by one
// template: its route resolves when a ready recipe has that slug.
const readyRecipes = new Set(
	/** @type {{ ready: { slug: string }[] }} */ (require("../docs/src/_data/recipes.js")).ready.map(({ slug }) => slug),
);

/** @param {string} targetPath */
const resolveDocRoute = (targetPath) => {
	const withoutFragment = targetPath.split("#")[0].split("?")[0];
	const pagesRoot = path.join(projectRoot, "docs/src/pages");

	const recipe = /^\/recipes\/([\w-]+)\/?$/.exec(withoutFragment);
	if (recipe) {
		return readyRecipes.has(recipe[1])
			? path.join(pagesRoot, "recipes/recipe.njk")
			: path.join(pagesRoot, `recipes/${recipe[1]}.njk`);
	}

	// A route can be written in Markdown or as a Nunjucks template (the
	// examples showcase is one), and both build to the same URL.
	const stems =
		withoutFragment === "" || withoutFragment === "/"
			? ["index"]
			: withoutFragment.endsWith("/")
				? [`${withoutFragment}index`]
				: [withoutFragment];
	const candidates = stems.flatMap((stem) => [`${stem}.md`, `${stem}.njk`]);

	const resolved = candidates.map((candidate) => path.join(pagesRoot, candidate));
	return resolved.find((candidate) => fs.existsSync(candidate)) ?? resolved[0];
};

/**
 * @param {string} fromFile
 * @param {string} targetPath
 */
const resolveRelativeFile = (fromFile, targetPath) => {
	const withoutFragment = targetPath.split("#")[0].split("?")[0];
	return path.resolve(path.dirname(fromFile), withoutFragment);
};

getTrackedFiles(projectRoot).forEach((filename) => {
	const relativeFilename = path.relative(projectRoot, filename);
	const source = fs.readFileSync(filename, "utf8");

	for (const match of source.matchAll(repoRefPattern)) {
		const ref = match[1];

		if (ref !== "master" && !semverTagPattern.test(ref)) {
			const line = lineAt(source, match.index);
			violations.push(
				`${relativeFilename}:${line} Link points at branch/ref "${ref}": use "master" (or a real vX.Y.Z tag for historical release notes)`,
			);
		}
	}

	if (![".md", ".mdx"].includes(path.extname(filename))) {
		return;
	}

	const isDocsPage = relativeFilename.startsWith(`docs${path.sep}src${path.sep}pages${path.sep}`);

	for (const match of source.matchAll(markdownLinkPattern)) {
		const target = match[1].trim();

		if (
			target === "" ||
			target.startsWith("#") ||
			/^[a-z][a-z0-9+.-]*:/i.test(target) // any URL scheme (http:, mailto:, ...)
		) {
			continue;
		}

		const resolved =
			isDocsPage && target.startsWith("/")
				? resolveDocRoute(target)
				: resolveRelativeFile(filename, target);

		if (!fs.existsSync(resolved)) {
			const line = lineAt(source, match.index);
			violations.push(
				`${relativeFilename}:${line} Link target "${target}" does not resolve to ${path.relative(projectRoot, resolved)}`,
			);
		}
	}
});

// Check C — the built site, which is the only place most of this site's
// links exist at all. See scripts/lib/check-built-links.js: it is a
// separate module so tests/doc-links.spec.js can run it against a fixture
// with links deliberately broken in each of the four ways.
const built = checkBuiltLinks({
	root: path.join(projectRoot, "docs/dist"),
	reportRoot: projectRoot,
	// The same prefix the build stamped into every absolute href.
	pathPrefix: docsPathPrefix(),
});
violations.push(...built.violations);

if (violations.length > 0) {
	console.error("[@cirthcss/cirth] Broken documentation references:\n");
	violations.forEach((violation) => {
		console.error(`- ${violation}`);
	});

	if (violations.some((violation) => violation.startsWith(`docs${path.sep}dist`))) {
		// docs/dist is gitignored and is not rebuilt by `npm run lint`, so a
		// finding there can be a stale build rather than a broken link.
		console.error(
			"\nFindings under docs/dist are read from the last build, which this\n" +
				"check does not run. Two ways that build can disagree with what is\n" +
				"being checked:\n" +
				"  - it is older than your changes;\n" +
				`  - it was built for a different path prefix. This run assumed ` +
				`\`${docsPathPrefix()}\`, and a site built with GITHUB_PAGES=true is\n` +
				"    served from /cirth/ instead, so every absolute link in it reads\n" +
				"    as missing.\n" +
				"Either way: run `npm run docs:build` and check again.",
		);
	}

	process.exit(1);
}

console.log(
	built.checked === 0
		? "[@cirthcss/cirth] Documentation links check passed (sources only: docs/dist is not built)"
		: `[@cirthcss/cirth] Documentation links check passed (sources, and ${built.checked} built pages)`,
);
