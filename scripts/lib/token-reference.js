const fs = require("node:fs");
const path = require("node:path");

// What the Token reference and the Foundations pages print beside a token:
// its default value in each scheme and the parts of the library that read
// it.
//
// Values come from dist/tokens/{light,dark}.tokens.json, which `npm run
// build` writes from dist/cirth.css and `check:tokens` holds to what three
// engines compute. A value the export cannot type (a `calc()`, an `em`
// length) is printed as the CSS it is written in, from the export's own
// list of unrepresented values; a token the theme root does not declare is
// a slot an element sets for itself, so it has no value to print. Nothing
// here guesses a value.
//
// Readers come from src/: every partial that writes `var(--cirth-name`,
// outside the theme and the build helpers. That is where a token takes
// effect, which is what someone looking for "the token behind the card's
// edge" needs, and it cannot drift from the source.

/** @param {number} value */
const trim = (value) => String(Math.round(value * 10000) / 10000);

/**
 * A DTCG value as a short string a reader can compare with what DevTools
 * shows. Aliases are resolved by the caller.
 *
 * @param {string} type
 * @param {any} value
 * @param {Record<string, any>} [document]
 * @returns {string | null}
 */
const format = (type, value, document) => {
	if (value === null || value === undefined) return null;
	/** @param {any} part @param {string} fallbackType @returns {string | null} */
	const resolvePart = (part, fallbackType) => {
		if (typeof part === "string" && /^\{[a-z0-9-]+\}$/.test(part) && document) {
			const target = document[part.slice(1, -1)];
			if (target) return format(target.$type, target.$value, document);
		}
		return format(fallbackType, part, document);
	};
	switch (type) {
		case "color": {
			const alpha = value.alpha ?? 1;
			return alpha < 1 ? `${value.hex} / ${Math.round(alpha * 100)}%` : value.hex;
		}
		case "dimension":
			return `${trim(value.value)}${value.unit}`;
		case "duration":
			return `${trim(value.value)}${value.unit}`;
		case "fontWeight":
		case "number":
			return String(value);
		case "fontFamily":
			return Array.isArray(value) ? value[0] + (value.length > 1 ? ", …" : "") : String(value);
		case "cubicBezier":
			return `cubic-bezier(${value.join(", ")})`;
		case "transition": {
			const dur = resolvePart(value.duration, "duration");
			const ease = resolvePart(value.timingFunction, "cubicBezier");
			const delay = value.delay && value.delay.value ? ` ${resolvePart(value.delay, "duration")}` : "";
			return `${dur} ${ease}${delay}`;
		}
		case "shadow": {
			const layers = Array.isArray(value) ? value : [value];
			const visible = layers.filter((layer) => (layer.color?.alpha ?? 1) > 0);
			return visible.length === 0 ? "none" : `${visible.length} layer${visible.length === 1 ? "" : "s"}`;
		}
		default:
			return typeof value === "string" ? value : JSON.stringify(value);
	}
};

/**
 * @param {string} root
 * @param {"light" | "dark"} scheme
 */
const readScheme = (root, scheme) => {
	const file = path.join(root, "dist", "tokens", `${scheme}.tokens.json`);
	if (!fs.existsSync(file)) return null;
	/** @type {Record<string, any>} */
	const document = JSON.parse(fs.readFileSync(file, "utf8"));
	/** @type {Record<string, { css: string }>} */
	const unrepresented = document.$extensions?.["com.github.cirthcss"]?.unrepresented ?? {};
	// A size derived from the base (specs/base-size.md) inside an expression
	// the export cannot type, a clamp() or a min(), is printed as the length
	// it is at the default base, so the expression reads in rem: the
	// three-stretch clamp() of an object or a measure, then a share of the
	// base.
	/** @type {{ value: number, unit: string } | undefined} */
	const base = document["base-size"]?.$value;
	const number = "(\\d*\\.?\\d+)";
	const share = `var\\(--[a-z0-9-]*base-size\\) \\* ${number} \\/ ${number}`;
	const stretches = new RegExp(`clamp\\(${share}, ${number}rem, ${share}\\)`, "g");
	const shareInCalc = new RegExp(`calc\\(${share}\\)`, "g");
	/** @param {string} css */
	const shares = (css) => {
		if (!base) return css;
		/** @param {string} times @param {string} over */
		const of = (times, over) => (base.value * Number(times)) / Number(over);
		return css
			.replace(stretches, (_, a, b, middle, c, d) => `${trim(Math.max(of(a, b), Math.min(Number(middle), of(c, d))))}${base.unit}`)
			.replace(shareInCalc, (_, a, b) => `${trim(of(a, b))}${base.unit}`);
	};

	/** @param {string} name @returns {{ value: string | null, alias: string | null, css: string | null }} */
	const describe = (name) => {
		const token = document[name];
		if (!token) {
			const css = unrepresented[name]?.css ?? null;
			return { value: null, alias: null, css: css && shares(css) };
		}
		let current = token;
		let alias = null;
		for (let depth = 0; depth < 12; depth += 1) {
			const raw = current.$value;
			if (typeof raw === "string" && /^\{[a-z0-9-]+\}$/.test(raw)) {
				alias ??= raw.slice(1, -1);
				current = document[raw.slice(1, -1)];
				if (!current) return { value: null, alias, css: null };
				continue;
			}
			return { value: format(current.$type, raw, document), alias, css: token.$extensions?.["com.github.cirthcss"]?.css ?? null };
		}
		return { value: null, alias, css: null };
	};

	return { describe, has: (/** @type {string} */ name) => name in document || name in unrepresented };
};

// A partial's reader label, and the page that documents it when one exists.
/** @type {Record<string, [string, string | null]>} */
const LABELS = {
	"content/_flow.scss": ["Flow", "/layout/section"],
	"content/_misc.scss": ["Misc", "/content/misc"],
	"content/_embedded.scss": ["Embedded content", "/content/embedded"],
	"forms/_basics.scss": ["Forms", "/forms/"],
	"forms/_checkbox-radio-switch.scss": ["Checkbox, radio and switch", "/forms/checkbox-radio-switch"],
	"forms/_input-color.scss": ["Color input", "/forms/input-color"],
	"forms/_input-date.scss": ["Date input", "/forms/input-date"],
	"forms/_input-file.scss": ["File input", "/forms/input-file"],
	"forms/_input-range.scss": ["Range", "/forms/input-range"],
	"forms/_input-search.scss": ["Search input", "/forms/input-search"],
	"forms/_segmented.scss": ["Segmented", "/forms/checkbox-radio-switch"],
	"layout/_document.scss": ["Document", "/layout/document"],
	"layout/_landmarks.scss": ["Landmarks", "/layout/landmarks"],
	"layout/_overflow-auto.scss": ["Overflow auto", "/layout/overflow-auto"],
	"utilities/_accessibility.scss": ["Accessibility", "/guides/accessibility"],
	"utilities/_reduce-motion.scss": ["Reduced motion", "/guides/accessibility"],
	"utilities/_print.scss": ["Print", "/utilities/print"],
	"utilities/_print-visibility.scss": ["Print", "/utilities/print"],
	"utilities/_sr-only.scss": ["Screen-reader only", "/utilities/sr-only"],
	"utilities/_truncate.scss": ["Truncate", "/utilities/truncate"],
};

/**
 * @param {string} srcRoot
 * @param {string} pagesRoot
 * @returns {Map<string, { label: string, link: string | null }[]>}
 */
const readReaders = (srcRoot, pagesRoot) => {
	/** @type {Map<string, Map<string, { label: string, link: string | null }>>} */
	const found = new Map();
	/** @param {string} folder */
	const walk = (folder) => {
		for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
			const full = path.join(folder, entry.name);
			if (entry.isDirectory()) walk(full);
			else if (entry.name.endsWith(".scss")) {
				const relative = path.relative(srcRoot, full).split(path.sep).join("/");
				if (/^(theme|helpers|presets)\//.test(relative) || !relative.includes("/")) continue;
				const [label, link] = LABELS[relative] ?? (() => {
					const [folderName, file] = relative.split("/");
					const slug = file.replace(/^_/, "").replace(/\.scss$/, "");
					const name = slug.replace(/-/g, " ");
					const page = path.join(pagesRoot, folderName, `${slug}.md`);
					return [name[0].toUpperCase() + name.slice(1), fs.existsSync(page) ? `/${folderName}/${slug}` : null];
				})();
				const source = fs.readFileSync(full, "utf8").replace(/^\s*\/\/.*$/gm, "");
				for (const match of source.matchAll(/var\(\s*--cirth-([a-z0-9-]+)\s*[,)]/g)) {
					const readers = found.get(match[1]) ?? new Map();
					readers.set(label, { label, link });
					found.set(match[1], readers);
				}
			}
		}
	};
	walk(srcRoot);
	return new Map([...found].map(([name, readers]) => [name, [...readers.values()].sort((a, b) => a.label.localeCompare(b.label))]));
};

/**
 * Everything the reference prints per token, keyed by the name without the
 * prefix. Values are null when dist/ has not been built: the pages then
 * print the names and kinds alone.
 *
 * @param {string} root the repository root
 */
const tokenReference = (root) => {
	const light = readScheme(root, "light");
	const dark = readScheme(root, "dark");
	const readers = readReaders(path.join(root, "src"), path.join(root, "docs/src/pages"));

	/** @param {string} token with or without the `--cirth-` prefix */
	const lookup = (token) => {
		const name = token.replace(/^--cirth-/, "");
		const values = light && dark ? { light: light.describe(name), dark: dark.describe(name) } : null;
		return {
			name,
			measured: Boolean(values),
			declared: Boolean(light?.has(name)),
			light: values?.light ?? null,
			dark: values?.dark ?? null,
			readers: readers.get(name) ?? [],
		};
	};
	return { measured: Boolean(light && dark), lookup };
};

module.exports = { tokenReference };
