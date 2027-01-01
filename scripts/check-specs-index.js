const fs = require("node:fs");
const path = require("node:path");

// G-05: Ensures every spec file in specs/ is indexed in specs/README.md and
// active documentation pages (excluding upgrading.md and docs/versions/) do
// not reintroduce removed classes, ARIA hooks, editorial residues or tokens.

const projectRoot = path.join(__dirname, "..");
const specsDir = path.join(projectRoot, "specs");
const specsReadmePath = path.join(specsDir, "README.md");
const docsPagesDir = path.join(projectRoot, "docs", "src", "pages");

/** @type {string[]} */
const violations = [];

// 1. Every specs/*.md (except README.md and TEMPLATE.md) must be linked in specs/README.md.
const specsReadme = fs.readFileSync(specsReadmePath, "utf8");
const specFiles = fs
	.readdirSync(specsDir)
	.filter((file) => file.endsWith(".md") && file !== "README.md" && file !== "TEMPLATE.md")
	.sort();

for (const file of specFiles) {
	if (!specsReadme.includes(`(${file})`)) {
		violations.push(`specs/README.md: missing index entry for specs/${file}`);
	}
}

// 2. Active docs pages (excluding upgrading.md and docs/versions/) must not
// reference removed classes, ARIA hooks, square bullets or removed tokens.
/** @param {string} dir @returns {string[]} */
const collectDocsPages = (dir) =>
	fs
		.readdirSync(dir, { withFileTypes: true })
		.flatMap((entry) => {
			const full = path.join(dir, entry.name);
			if (entry.isDirectory()) return collectDocsPages(full);
			return /\.(md|njk)$/.test(entry.name) ? [full] : [];
		})
		.sort();

/** @type {{ label: string, pattern: RegExp }[]} */
const forbiddenPatterns = [
	{
		label: "removed `.outline` button class",
		pattern: /`\.outline`|class="[^"]*\boutline\b[^"]*"|\bbutton\.outline\b/,
	},
	{
		label: "removed `--cirth-button-outline-border-color` token",
		pattern: /--cirth-button-outline-border-color\b/,
	},
	{
		label: 'removed `summary[role="button"]` pattern',
		pattern: /summary\[role=["']button["']\]|<summary\s+[^>]*role=["']button["']/,
	},
	{
		label: "removed `list-style: square` / square bullet default",
		pattern: /list-style(?:-type)?:\s*square\b|square bullets?\b/i,
	},
	{
		label: "removed `label[aria-disabled=\"true\"]` or invalid `button[rel=\"prev\"]` hook",
		pattern: /label\[aria-disabled=["']true["']\]|<label\s+[^>]*aria-disabled=["']true["']|button\[rel=["']prev["']\]|<button\s+[^>]*rel=["']prev["']/,
	},
	{
		label: "removed legacy token",
		pattern:
			/--cirth-(?:blockquote-border-color|blockquote-footer-color|elevation-2|typography-spacing-vertical|secondary-border(?:-active)?|table-sticky-inset|error-active|success-active|warning-active|border-width-0|duration-normal|ease-out|group-box-shadow|font-family-serif|space-0|space-20|space-24|font-size-[567]xl|line-height-none|line-height-loose|accordion-(?:close|open)-summary-color|table-row-stripped-background-color)\b/,
	},
];

for (const file of collectDocsPages(docsPagesDir)) {
	const rel = path.relative(projectRoot, file);
	if (rel === path.join("docs", "src", "pages", "upgrading.md")) continue;
	const source = fs.readFileSync(file, "utf8");
	const lines = source.split("\n");
	lines.forEach((line, index) => {
		for (const { label, pattern } of forbiddenPatterns) {
			if (pattern.test(line)) {
				violations.push(`${rel}:${index + 1} references ${label}`);
			}
		}
	});
}

if (violations.length > 0) {
	console.error("[@cirthcss/cirth] Spec index / active docs drift violations:\n");
	for (const v of violations) {
		console.error(`- ${v}`);
	}
	process.exit(1);
}

console.log(
	`[@cirthcss/cirth] Checked ${specFiles.length} specs in specs/README.md and active docs pages (0 drift violations)`,
);
