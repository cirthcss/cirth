const postcss = require("postcss");
const selectorParser = require("postcss-selector-parser");

// The documentation's local preview appearance (docs/demo-explorer-design.md).
//
// The site loads one global build and, on demand, one global preset; a live
// example in it inherits both. To show an example in another preset or
// scheme without an iframe, each preview restates the theme on its own box:
// the declarations a stylesheet makes on the document root, and on the
// elements that force a scheme, are copied from the compiled stylesheet with
// only their selectors moved onto the preview. Declarations are never
// written here, so the default and every preset come from src/ and nothing
// else: a token added to the theme reaches the previews with the next build.
//
// The moved selectors keep the original's specificity plus the weight of
// one class, so among themselves they win and lose as in the library, and
// on a preview they outweigh the site's own root and scheme rules, which
// are at zero specificity there. The body's own rules (its print pass
// declares the paper's inks on it) land on the preview's one child,
// .docs-demo-body, which stands for the body: a token the root derives is
// then computed before the body's inks replace its inputs, as in a page.
// Rules for anything else (components, layouts, the page's landmarks) are
// left out: they already apply inside the preview, or belong to the page.

const previewClass = "docs-demo-preview";
const bodyClass = "docs-demo-body";
const presetAttribute = "data-preview-preset";

/**
 * The preview the moved selectors land on.
 * @param {string | null} preset  null: every local preset (the restated
 *   default); a name: that preset only
 * @param {boolean} weighted  whether the original carried :root's weight
 */
const previewCompound = (preset, weighted) => {
	const attribute = preset === null ? `[${presetAttribute}]` : `[${presetAttribute}="${preset}"]`;
	return `.${previewClass}${weighted ? attribute : `:where(${attribute})`}`;
};

// The preview's child that stands for the body.
/** @param {string | null} preset */
const bodySelector = (preset) => `${previewCompound(preset, false)} > .${bodyClass}`;

/** @param {selectorParser.Node} node */
const isPseudo = (node, /** @type {string} */ value) => node.type === "pseudo" && node.value.toLowerCase() === value;

/**
 * The single simple selector inside `:where(x)`, or null.
 * @param {selectorParser.Node} node
 */
const whereArgument = (node) => {
	if (!isPseudo(node, ":where")) return null;
	const pseudo = /** @type {selectorParser.Pseudo} */ (node);
	if (pseudo.nodes.length !== 1 || pseudo.nodes[0].nodes.length !== 1) return null;
	return pseudo.nodes[0].nodes[0];
};

/** @param {selectorParser.Node | null} node */
const isSchemeAttribute = (node) => node?.type === "attribute" && /** @type {selectorParser.Attribute} */ (node).attribute === "data-theme";

/**
 * Moves one selector onto the preview, or returns [] when it does not
 * address the root or a scheme.
 *
 *   :root, :where(:root), html     the preview
 *   body                           the preview's .docs-demo-body
 *   :root:where(<scheme test>)     the preview without a scheme of its own,
 *                                  while the root passes the test
 *   :where([data-theme=x])         the preview or an element inside it that
 *                                  forces x, and the preview without a
 *                                  scheme of its own under a root forcing x
 *
 * A selector that only applies in a shadow tree (:host) or under the scoped
 * wrapper (.cirth) has no counterpart in a light-DOM preview, and one that
 * goes past the body (body > main) or conditions the root on its content
 * (html:has(dialog:modal)) is the page's.
 *
 * @param {string} selector
 * @param {string | null} preset
 * @returns {string[]}
 */
const moveSelector = (selector, preset) => {
	/** @type {string[]} */
	let moved = [];
	selectorParser((root) => {
		const complex = root.first;
		let shadow = false;
		complex.walkPseudos((pseudo) => {
			if (pseudo.value.toLowerCase().startsWith(":host")) shadow = true;
		});
		if (shadow) return;
		const split = complex.nodes.findIndex((node) => node.type === "combinator");
		const head = split === -1 ? complex.nodes : complex.nodes.slice(0, split);
		const rest = split === -1 ? "" : complex.nodes.slice(split).map(String).join("");
		if (head.some((node) => node.type === "class" && node.value === "cirth")) return;

		// The document's own elements. With a combinator after them (body >
		// main) or a condition (html:has(dialog:modal)) a rule lays out or
		// locks the page, which the site's page already does.
		const tags = head.filter((node) => node.type === "tag").map((node) => node.value.toLowerCase());
		if (tags.some((tag) => tag === "html" || tag === "body")) {
			if (head.length !== 1 || rest) return;
			moved = [tags[0] === "html" ? previewCompound(preset, false) : bodySelector(preset)];
			return;
		}

		const rootAt = head.findIndex((node) => isPseudo(node, ":root"));
		if (rootAt !== -1) {
			const conditions = head.filter((_, index) => index !== rootAt).map((node) => String(node).trim());
			if (conditions.some((condition) => !/^:where\(.*data-theme.*\)$/.test(condition))) {
				throw new Error(`[preview-scope] a root selector with a condition other than a scheme: ${selector}`);
			}
			moved = conditions.length === 0
				? [`${previewCompound(preset, true)}${rest}`]
				: [`:where(:root${conditions.join("")}) ${previewCompound(preset, true)}:where(:not([data-theme]))${rest}`];
			return;
		}
		const argument = head.length === 1 ? whereArgument(head[0]) : null;
		if (argument && isPseudo(argument, ":root")) {
			moved = [`${previewCompound(preset, false)}${rest}`];
			return;
		}
		if (isSchemeAttribute(argument)) {
			const test = String(argument).trim();
			moved = [
				`${previewCompound(preset, false)}:where(${test})${rest}`,
				`${previewCompound(preset, false)} :where(${test})${rest}`,
				`:where(:root${test}) ${previewCompound(preset, false)}:where(:not([data-theme]))${rest}`,
			];
			return;
		}
		if (/:root|data-theme/.test(String(complex))) {
			throw new Error(`[preview-scope] a root or scheme selector this cannot move: ${selector}`);
		}
	}).processSync(selector);
	return moved;
};

/**
 * The root and scheme rules of a compiled stylesheet, moved onto the
 * preview. At-rules that hold them (the cascade layer, media queries) are
 * kept around them; everything else is dropped.
 *
 * @param {string} css  a compiled stylesheet: the docs build or a preset
 * @param {{ preset: string | null }} options
 * @returns {string}
 */
const scopeToPreview = (css, { preset }) => {
	const root = postcss.parse(css);
	root.walkComments((comment) => {
		comment.remove();
	});
	root.walk((node) => {
		if (node.type === "atrule" && /keyframes$|^font-face$|^property$|^import$|^charset$/i.test(node.name)) {
			node.remove();
			return;
		}
		if (node.type !== "rule") return;
		const rule = /** @type {import("postcss").Rule} */ (node);
		const selectors = rule.selectors.flatMap((selector) => moveSelector(selector, preset));
		if (selectors.length === 0) {
			rule.remove();
			return;
		}
		rule.selectors = selectors;
	});
	// Containers left empty by the removals.
	let removed = true;
	while (removed) {
		removed = false;
		root.walkAtRules((atRule) => {
			if (atRule.nodes && atRule.nodes.length === 0) {
				atRule.remove();
				removed = true;
			}
		});
	}
	return `${root.toString().replace(/\n{3,}/g, "\n\n").trim()}\n`;
};

module.exports = { scopeToPreview };
