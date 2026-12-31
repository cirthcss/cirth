const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const postcss = require("postcss");
const selectorParser = require("postcss-selector-parser");
const {
	EXCLUSION_CLASS,
	auditFinalCss,
	isPseudoElement,
} = require("./lib/component-exclusion");
const {
	layerBuilds,
	layerName,
	presetBuilds,
	rootBuilds,
	scopeClass,
} = require("./lib/dist-manifest");
const { DEFAULT_PREFIX } = require("./lib/prefix");

const projectRoot = path.join(__dirname, "..");
const distDir = path.join(projectRoot, "dist");
const binExtension = process.platform === "win32" ? ".cmd" : "";
const lightningcss = path.join(
	projectRoot,
	"node_modules/.bin",
	`lightningcss${binExtension}`,
);

// Mechanical invariants of the published dist/ surface, run right after
// the build. Each entry names the contract the build variant promises:
// - classless builds must not emit component or utility classes
//   (`.no-cirth` is the public boundary; `.cirth` is the scoped wrapper);
// - scoped builds must not emit any rule outside the `.cirth` subtree;
// - presets must only override custom properties on theme roots;
// - an opt-in layer only reaches inside its class, and on the class itself
//   sets only custom properties, its text size and its leading;
// - every file puts all of its rules in the one `cirth` cascade layer.
//
// Which files exist at all is scripts/lib/dist-manifest.js: the same list
// the npm tarball is checked against, so "the build produced it" and "the
// package ships it" cannot come to mean different sets.
const presets = presetBuilds();

const allFiles = [...rootBuilds, ...layerBuilds, ...presets].flatMap(({ name }) => [
	`${name}.css`,
	`${name}.min.css`,
]);

/** @type {string[]} */
const failures = [];

/**
 * @param {string} file
 * @param {string} message
 */
const fail = (file, message) => {
	failures.push(`dist/${file}: ${message}`);
};

// --- Presence + Lightning CSS re-parse -------------------------------

// Re-parsing with Lightning CSS (no --error-recovery) rejects any output
// the toolchain produced but a strict parser would drop.
for (const file of allFiles) {
	const filePath = path.join(distDir, file);

	if (!fs.existsSync(filePath)) {
		fail(file, "missing; run `npm run build` first.");
		continue;
	}

	if (fs.statSync(filePath).size === 0) {
		fail(file, "is empty.");
		continue;
	}

	const result = spawnSync(lightningcss, ["--minify", filePath], {
		cwd: projectRoot,
		encoding: "utf8",
	});

	if (result.status !== 0) {
		fail(file, `does not re-parse with Lightning CSS:\n${result.stderr.trim()}`);
	} else if (result.stdout.trim().length === 0) {
		fail(file, "re-parses to an empty stylesheet.");
	}
}

// --- Cascade layer (gh#124) -----------------------------------------

// Every file, screen build, print sheet and preset alike, is one top-level
// `@layer cirth { … }` block and nothing else (an @charset aside). That is
// the whole consumer contract: a rule outside a layer beats everything in
// here, so a single rule left outside the block would quietly compete on
// specificity again. No other layer name and no nested layer either: a
// sub-layer would reorder Cirth's own rules (specs/cascade-layer.md). And no
// `!important`: inside a layer an important declaration outranks every
// unlayered important one, so it would invert against the consumer instead
// of merely being loud. Stylelint refuses it in src/; this checks the output.
// Both the expanded and the minified file are parsed, because the minifier
// is the last thing to touch what ships.
for (const file of allFiles) {
	const filePath = path.join(distDir, file);
	if (!fs.existsSync(filePath)) {
		continue; // already reported above
	}
	const root = postcss.parse(fs.readFileSync(filePath, "utf8"), { from: file });

	/** @type {import("postcss").AtRule[]} */
	const blocks = [];
	for (const node of root.nodes) {
		if (node.type === "comment") {
			continue;
		}
		if (node.type === "atrule" && node.name === "charset") {
			continue;
		}
		if (
			node.type === "atrule" &&
			node.name === "layer" &&
			node.params === layerName &&
			node.nodes
		) {
			blocks.push(node);
			continue;
		}
		const label =
			node.type === "atrule"
				? `@${node.name} ${node.params}`
				: node.toString().split("{")[0].trim();
		fail(file, `\`${label}\` is outside \`@layer ${layerName}\`.`);
	}
	if (blocks.length !== 1) {
		fail(
			file,
			`expected one top-level \`@layer ${layerName}\` block, ` +
				`found ${blocks.length}.`,
		);
	}

	root.walkAtRules("layer", (atRule) => {
		if (atRule.parent?.type !== "root") {
			fail(file, `nested \`@layer ${atRule.params}\`: Cirth has no sub-layers.`);
		}
	});

	root.walkDecls((decl) => {
		if (decl.important) {
			fail(file, `\`${decl.prop}\` is \`!important\`.`);
		}
	});
}

// --- Selector/declaration invariants ---------------------------------

// The expanded and minified files come from the same transform, so the
// structural checks parse the expanded file of each variant.
/** @param {string} file */
const parseDist = (file) => {
	const source = fs.readFileSync(path.join(distDir, file), "utf8");
	return postcss.parse(source, { from: file });
};

/** @param {import("postcss").Rule} rule */
const isInsideKeyframes = (rule) => {
	/** @type {import("postcss").Container | import("postcss").Document | undefined} */
	let node = rule.parent;
	for (; node; node = node.parent) {
		if (
			node.type === "atrule" &&
			/keyframes$/i.test(/** @type {import("postcss").AtRule} */ (node).name)
		) {
			return true;
		}
	}
	return false;
};

/**
 * @param {import("postcss").Root} root
 * @param {(rule: import("postcss").Rule) => void} callback
 */
const walkStyleRules = (root, callback) => {
	root.walkRules((rule) => {
		if (!isInsideKeyframes(rule)) {
			callback(rule);
		}
	});
};

/** @param {string} selector */
const listClasses = (selector) => {
	/** @type {string[]} */
	const classes = [];
	selectorParser((nodes) => {
		nodes.walkClasses((node) => {
			classes.push(node.value);
		});
	}).processSync(selector);
	return classes;
};

// A selector counts as scoped when its subject can only match the
// wrapper element or a descendant of it. Walking compounds left to
// right we track what the match so far is guaranteed to be: AT the
// wrapper (compound contains `.cirth` directly, or via `:is()`/
// `:where()` whose every branch is scoped) or strictly INSIDE it
// (after a descendant/child combinator). A sibling combinator keeps
// INSIDE (siblings of an inner element share its parent) but voids AT
// (`.cirth ~ p` escapes). `.cirth` inside `:not()`/`:has()` grants no
// scope. So `[dir="rtl"] .cirth input ~ label` passes; `.cirth ~ p`
// fails.
const STATE_NONE = 0;
const STATE_AT = 1;
const STATE_INSIDE = 2;

/** @param {import("postcss-selector-parser").Node} node */
const compoundScopeState = (node) => {
	if (node.type === "class" && node.value === scopeClass) {
		return STATE_AT;
	}
	if (node.type === "pseudo" && [":is", ":where"].includes(node.value)) {
		if (node.nodes.length === 0) {
			return STATE_NONE;
		}
		const states = node.nodes.map(selectorScopeState);
		if (states.includes(STATE_NONE)) {
			return STATE_NONE;
		}
		return states.includes(STATE_AT) ? STATE_AT : STATE_INSIDE;
	}
	return STATE_NONE;
};

/** @param {import("postcss-selector-parser").Selector} selectorNode */
const selectorScopeState = (selectorNode) => {
	let state = STATE_NONE;
	for (const node of selectorNode.nodes) {
		if (node.type === "combinator") {
			if (node.value.trim() === "" || node.value === ">") {
				if (state !== STATE_NONE) {
					state = STATE_INSIDE;
				}
			} else if (state === STATE_AT) {
				state = STATE_NONE;
			}
		} else {
			state = Math.max(state, compoundScopeState(node));
		}
	}
	return state;
};

/** @param {string} selector */
const isScopedSelector = (selector) => {
	let scoped = false;
	selectorParser((nodes) => {
		scoped = nodes.nodes.every(
			(selectorNode) => selectorScopeState(selectorNode) !== STATE_NONE,
		);
	}).processSync(selector);
	return scoped;
};

for (const { name, classless, scoped } of rootBuilds) {
	const file = `${name}.css`;
	if (!fs.existsSync(path.join(distDir, file))) {
		continue; // already reported above
	}
	const root = parseDist(file);
	const guardedBranches = auditFinalCss(
		fs.readFileSync(path.join(distDir, file), "utf8"),
		file,
	);
	if (name.includes("print")) {
		if (guardedBranches !== 0) {
			fail(file, "print build contains component exclusion guards");
		}
	} else if (guardedBranches === 0) {
		fail(file, "screen build contains no component exclusion guards");
	}

	if (classless) {
		walkStyleRules(root, (rule) => {
			const offending = listClasses(rule.selector).filter(
				(value) =>
					value !== EXCLUSION_CLASS && !(scoped && value === scopeClass),
			);
			if (offending.length > 0) {
				fail(
					file,
					`classless build emits class selector(s) ` +
						`${offending.map((value) => `.${value}`).join(", ")} ` +
						`in \`${rule.selector}\``,
				);
			}
		});
	}

	if (scoped) {
		walkStyleRules(root, (rule) => {
			// Verify nested rules inside an already-scoped parent stay inside
			// the `.cirth` subtree (must start with `&` and never use sibling
			// combinators on a bare `.cirth` parent).
			let ancestorScoped = false;
			/** @type {import("postcss").Container | import("postcss").Document | undefined} */
			let p = rule.parent;
			for (; p; p = p.parent) {
				if (
					p.type === "rule" &&
					/** @type {import("postcss").Rule} */ (p).selectors.every(
						isScopedSelector,
					)
				) {
					ancestorScoped = true;
					break;
				}
			}
			if (ancestorScoped) {
				// Walk every enclosing rule up to and including the scoped
				// ancestor: if any enclosing selector already stepped inside
				// `.cirth` via a descendant/child combinator, sibling
				// combinators on this nested rule stay inside `.cirth`.
				let steppedInside = false;
				/** @type {import("postcss").Container | import("postcss").Document | undefined} */
				let cur = rule.parent;
				for (; cur; cur = cur.parent) {
					if (cur.type === "rule") {
						const r = /** @type {import("postcss").Rule} */ (cur);
						const allStepInside = r.selectors.every((ps) => {
							let hasDesc = false;
							selectorParser((nodes) => {
								nodes.walkCombinators((c) => {
									const v = c.value.trim();
									if (v === "" || v === ">") hasDesc = true;
								});
							}).processSync(ps);
							return hasDesc;
						});
						if (allStepInside) {
							steppedInside = true;
							break;
						}
					}
					if (cur === p) break;
				}
				const parentAtScopeRoot = !steppedInside;
				for (const selector of rule.selectors) {
					let ok = true;
					selectorParser((nodes) => {
						for (const sel of nodes.nodes) {
							const [first] = sel.nodes;
							if (!first || first.type !== "nesting") {
								ok = false;
								continue;
							}
							if (parentAtScopeRoot) {
								const firstComb = sel.nodes.find((n) => n.type === "combinator");
								if (firstComb && ["+", "~"].includes(firstComb.value.trim())) {
									ok = false;
								}
							}
						}
					}).processSync(selector);
					if (!ok) {
						fail(file, `nested rule escapes .${scopeClass} scope: \`${selector}\``);
					}
				}
				return;
			}
			for (const selector of rule.selectors) {
				if (!isScopedSelector(selector)) {
					fail(file, `rule outside .${scopeClass} scope: \`${selector}\``);
				}
			}
		});
	}
}

// Presets are single-knob token overlays: only custom-property
// declarations, only on theme roots (:root/:host/[data-theme]/.cirth),
// only inside plain @media blocks. A descendant combinator is allowed
// between two of them: `.cirth [data-theme]` is where the scoped build
// applies a forced scheme, and a preset that restates derived tokens has to
// reach it (helpers/_selectors.scss, scheme-roots).
/** @param {import("postcss-selector-parser").Node} node */
const isPresetSelectorNode = (node) => {
	switch (node.type) {
		case "selector":
			return node.nodes.every(isPresetSelectorNode);
		case "pseudo":
			// :where() is how the theme keeps its scheme roots at the weight
			// of a plain :root (gh#92); the presets mirror those selectors.
			return (
				[":root", ":host", ":not", ":where"].includes(node.value) &&
				node.nodes.every(isPresetSelectorNode)
			);
		case "attribute":
			return node.attribute === "data-theme";
		case "combinator":
			return node.value === " ";
		case "class":
			return node.value === scopeClass;
		default:
			return false;
	}
};

for (const { name } of presets) {
	const file = `${name}.css`;
	if (!fs.existsSync(path.join(distDir, file))) {
		continue;
	}
	const root = parseDist(file);

	root.walkAtRules((atRule) => {
		// The layer block itself is held to its shape above.
		if (atRule.name === "layer" && atRule.parent?.type === "root") {
			return;
		}
		if (atRule.name !== "media") {
			fail(file, `preset contains @${atRule.name}: only @media is allowed.`);
		}
	});

	walkStyleRules(root, (rule) => {
		let allowed = true;
		selectorParser((nodes) => {
			allowed = nodes.nodes.every(isPresetSelectorNode);
		}).processSync(rule.selector);
		if (!allowed) {
			fail(file, `preset selector is not a theme root: \`${rule.selector}\``);
		}
	});

	root.walkDecls((decl) => {
		if (!decl.prop.startsWith("--")) {
			fail(
				file,
				`preset declares \`${decl.prop}\`: presets may only set ` +
					`custom properties.`,
			);
		}
	});
}

// An opt-in layer (the editorial one) is a region: every selector starts
// at its class (or at the class at zero weight, `:where(.class)`, for what
// a component's own rule must still outweigh) and reaches only inside it (a descendant or a child, never
// a sibling), so loading the file changes nothing until an element takes
// the class. On the class itself it sets custom properties, and the size
// and leading the region's text takes from them; inside, custom properties
// only, so the layer moves tokens and never restyles a component. No
// pseudo-element: it would draw something.
/**
 * @param {import("postcss").Root} root
 * @param {string} className
 * @returns {string[]}
 */
const layerViolations = (root, className) => {
	/** @type {string[]} */
	const found = [];
	root.walkAtRules((atRule) => {
		if (atRule.name === "layer" && atRule.parent?.type === "root") return;
		if (atRule.name !== "media") found.push(`layer contains @${atRule.name}: only @media is allowed.`);
	});
	root.walkRules((rule) => {
		if (isInsideKeyframes(rule)) return;
		// Check whether a nested rule inherits `.className` from enclosing
		// parent rules (native CSS Nesting), and whether any enclosing rule
		// already stepped inside `.className` via a combinator.
		let inheritedAtClass = false;
		let ancestorHasCombinator = false;
		/** @type {import("postcss").Container | import("postcss").Document | undefined} */
		let anc = rule.parent;
		for (; anc; anc = anc.parent) {
			if (anc.type === "rule") {
				selectorParser((parentSelectors) => {
					for (const ps of parentSelectors.nodes) {
						if (ps.nodes.some((n) => n.type === "combinator")) {
							ancestorHasCombinator = true;
						}
					}
					if (!inheritedAtClass) {
						inheritedAtClass = parentSelectors.nodes.every((ps) => {
							const [pf] = ps.nodes;
							return (
								(pf?.type === "class" && pf.value === className) ||
								(pf?.type === "pseudo" &&
									pf.value === ":where" &&
									pf.nodes.length === 1 &&
									pf.toString().replace(/\s/g, "") === `:where(.${className})`)
							);
						});
					}
				}).processSync(/** @type {import("postcss").Rule} */ (anc).selector);
			}
		}
		selectorParser((selectors) => {
			for (const selector of selectors.nodes) {
				const text = selector.toString().trim();
				const [first] = selector.nodes;
				const atClass =
					(first?.type === "class" && first.value === className) ||
					(first?.type === "pseudo" &&
						first.value === ":where" &&
						first.nodes.length === 1 &&
						first.toString().replace(/\s/g, "") === `:where(.${className})`) ||
					(inheritedAtClass && first?.type === "nesting");
				if (!atClass) {
					found.push(`selector does not start at .${className}: \`${text}\``);
					continue;
				}
				const combinators = selector.nodes.filter((node) => node.type === "combinator");
				if (combinators.some((node) => ![" ", ">"].includes(node.value.trim() || " "))) {
					found.push(`\`${text}\` reaches outside .${className}: only a descendant or a child.`);
					continue;
				}
				let pseudoElement = false;
				selector.walkPseudos((pseudo) => {
					if (isPseudoElement(pseudo)) pseudoElement = true;
				});
				if (pseudoElement) {
					found.push(`\`${text}\` styles a pseudo-element.`);
					continue;
				}
				const onClass = combinators.length === 0 && !ancestorHasCombinator;
				rule.each((node) => {
					if (node.type !== "decl" || node.prop.startsWith("--")) return;
					if (
						!onClass ||
						!["font-size", "line-height", "text-rendering"].includes(node.prop)
					) {
						found.push(`\`${text}\` declares \`${node.prop}\`: a layer sets custom properties, and on .${className} its font-size, line-height and text-rendering.`);
					}
				});
			}
		}).processSync(rule.selector);
	});
	return found;
};

// The check refuses its negative cases (a sibling, an adjacent sibling, a
// zero-weight list that names more than the class, a selector outside the
// class, a pseudo-element on the class, a property
// inside the region, a property other than size and leading on the class,
// an @supports) and accepts its positive ones.
{
	const negative = postcss.parse([
		".region ~ p { --cirth-a: 1px; }",
		":where(.region, p) { --cirth-a: 1px; }",
		".region + section { --cirth-a: 1px; }",
		"p .region { --cirth-a: 1px; }",
		".region::before { font-size: 1px; }",
		".region p { color: red; }",
		".region p { text-rendering: optimizeLegibility; }",
		".region { margin: 0; }",
		"@supports (display: grid) { .region { --cirth-a: 1px; } }",
	].join("\n"));
	const positive = postcss.parse([
		".region { --cirth-a: 1px; font-size: 1rem; line-height: 1.5; text-rendering: optimizeLegibility; }",
		".region:not(:root) { font-size: 1rem; }",
		".region h1, .region > p { --cirth-a: 1px; }",
		":where(.region) { --cirth-a: 1px; }",
		"@media (any-pointer: coarse) { .region { --cirth-a: 2px; } }",
	].join("\n"));
	const refused = layerViolations(negative, "region");
	const accepted = layerViolations(positive, "region");
	if (refused.length !== 9) fail("(layer check)", `refuses ${refused.length} of its 9 negative cases:\n${refused.join("\n")}`);
	if (accepted.length !== 0) fail("(layer check)", `refuses a positive case:\n${accepted.join("\n")}`);
}

for (const { name, className } of layerBuilds) {
	for (const file of [`${name}.css`, `${name}.min.css`]) {
		if (!fs.existsSync(path.join(distDir, file))) continue;
		for (const message of layerViolations(parseDist(file), className)) fail(file, message);
	}
}

// --- No empty functional pseudo-class --------------------------------

// `:is()`, `:where()`, `:not()` and `:has()` with nothing inside are what a
// minifier leaves when every argument was invalid where it was written, as
// `[aria-current]` was after `::file-selector-button`. Browsers accept the
// empty list and match nothing, so the rule is silently dead, and stricter
// pipelines (esbuild, in Phoenix) warn about it on every build. Checked in
// every file, expanded and minified, since each is what someone ships.
const emptyFunctional = new Set([":is", ":where", ":not", ":has"]);
for (const file of allFiles) {
	const filePath = path.join(distDir, file);
	if (!fs.existsSync(filePath)) continue;
	const root = postcss.parse(fs.readFileSync(filePath, "utf8"), { from: file });
	root.walkRules((rule) => {
		if (isInsideKeyframes(rule)) return;
		selectorParser((selectors) => {
			selectors.walkPseudos((pseudo) => {
				if (!emptyFunctional.has(pseudo.value.toLowerCase())) return;
				const empty =
					pseudo.nodes.length === 0 ||
					pseudo.nodes.every((selector) =>
						selector.nodes.every((node) => node.type === "comment"),
					);
				if (empty) {
					fail(file, `empty ${pseudo.value}() in \`${rule.selector.slice(0, 160)}\``);
				}
			});
		}).processSync(rule.selector);
	});
}

// --- One namespace for custom properties ----------------------------

// Every custom property a build declares or reads is public: a consumer can
// read or set it, so the Token reference lists each one and
// tests/surface-derivation.spec.js holds the list to the builds. That test
// matches the prefix, so a property under any other name would be public
// without the reference knowing: a component's private `--badge-fill` is
// exactly that. Checked on the default build's prefix; a prefixed build is
// proved by check:prefix to differ by the prefix alone.
for (const file of allFiles) {
	const filePath = path.join(distDir, file);
	if (!fs.existsSync(filePath)) continue;
	const root = postcss.parse(fs.readFileSync(filePath, "utf8"), { from: file });
	/** @type {Set<string>} */
	const outside = new Set();
	root.walkDecls((decl) => {
		if (decl.prop.startsWith("--") && !decl.prop.startsWith(DEFAULT_PREFIX)) outside.add(decl.prop);
		for (const match of decl.value.matchAll(/var\(\s*(--[A-Za-z0-9_-]+)/g)) {
			if (!match[1].startsWith(DEFAULT_PREFIX)) outside.add(match[1]);
		}
	});
	for (const name of outside) {
		fail(file, `custom property \`${name}\` is outside the \`${DEFAULT_PREFIX}\` namespace.`);
	}
}

// --- The hidden state wins over every display Cirth sets ---------------

// specs/native-hidden-state.md. One rule enforces the hidden attribute in
// each build, after every component (later utilities weigh less): every
// rule that sets a display
// on an element (not on a pseudo-element, which goes with its element) has
// to lose to it inside the layer, by weighing less, or as much and coming
// before it. A component that sets a display at a higher weight would show
// a hidden element again, and this is where that is caught, in all four
// builds, @media and @container rules included.

/** @typedef {[number, number, number]} Specificity */
/** @param {Specificity} a @param {Specificity} b */
const compareSpecificity = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/**
 * Selectors Level 4 specificity of one complex selector.
 *
 * @param {import("postcss-selector-parser").Selector} selector
 * @returns {Specificity}
 */
const specificityOf = (selector) => {
	/** @type {Specificity} */
	const total = [0, 0, 0];
	/** @param {Specificity} value */
	const add = (value) => {
		total[0] += value[0];
		total[1] += value[1];
		total[2] += value[2];
	};
	/** @param {import("postcss-selector-parser").Pseudo} pseudo */
	const mostSpecific = (pseudo) =>
		pseudo.nodes
			.map((inner) => specificityOf(/** @type {import("postcss-selector-parser").Selector} */ (inner)))
			.reduce((best, value) => (compareSpecificity(value, best) > 0 ? value : best), /** @type {Specificity} */ ([0, 0, 0]));
	for (const node of selector.nodes) {
		if (node.type === "id") add([1, 0, 0]);
		else if (node.type === "class" || node.type === "attribute") add([0, 1, 0]);
		else if (node.type === "tag") add([0, 0, 1]);
		else if (node.type === "pseudo") {
			const name = node.value.toLowerCase();
			if (name === ":where") continue;
			if (name === ":is" || name === ":not" || name === ":has") add(mostSpecific(node));
			else if ((name === ":nth-child" || name === ":nth-last-child") && node.nodes.length > 0) {
				// An `of S` list sits in the pseudo's first selector after the
				// An+B, which postcss-selector-parser reads as nodes of it.
				add([0, 1, 0]);
				const text = node.toString();
				const of = text.match(/\bof\s+(.+)\)$/s);
				if (!of && /\sof\s/.test(text)) {
					throw new Error(`check-dist: cannot read the \`of\` list of \`${text}\``);
				}
				if (of) {
					selectorParser((list) => {
						add(
							list.nodes
								.map((inner) => specificityOf(inner))
								.reduce((best, value) => (compareSpecificity(value, best) > 0 ? value : best), /** @type {Specificity} */ ([0, 0, 0])),
						);
					}).processSync(of[1]);
				}
			} else if (isPseudoElement(node)) add([0, 0, 1]);
			else add([0, 1, 0]);
		}
	}
	return total;
};

/** @param {import("postcss-selector-parser").Selector} selector */
const subjectIsPseudoElement = (selector) => {
	const nodes = selector.nodes;
	let index = nodes.length - 1;
	while (index >= 0 && nodes[index].type !== "combinator") {
		if (isPseudoElement(nodes[index])) return true;
		index -= 1;
	}
	return false;
};

/** @param {import("postcss-selector-parser").Selector} selector */
const isHiddenRule = (selector) => {
	const text = selector.toString().replace(/\s+/g, "").trim();
	return /\[hidden\]:not\(\[hidden="?until-found"?i\],embed\)$/.test(text);
};

// The expanded and the minified file of each build: the CDN serves the
// second, and a minifier is free to merge or reorder rules.
const rootFiles = rootBuilds.flatMap(({ name }) => [`${name}.css`, `${name}.min.css`]);

/**
 * Effective Selectors Level 4 specificity of a selector inside a (possibly
 * nested) PostCSS rule, adding the specificity of any nesting ancestor rule
 * wherever `&` appears.
 *
 * @param {import("postcss").Rule} rule
 * @param {import("postcss-selector-parser").Selector} selector
 * @returns {Specificity}
 */
const effectiveSpecificityOf = (rule, selector) => {
	const own = specificityOf(selector);
	/** @type {Specificity} */
	const total = [...own];
	/** @type {import("postcss").Container | import("postcss").Document | undefined} */
	let parent = rule.parent;
	for (; parent; parent = parent.parent) {
		if (parent.type !== "rule") continue;
		const parentRule = /** @type {import("postcss").Rule} */ (parent);
		/** @type {Specificity} */
		let maxParent = [0, 0, 0];
		selectorParser((list) => {
			for (const s of list.nodes) {
				const sp = specificityOf(s);
				if (compareSpecificity(sp, maxParent) > 0) maxParent = sp;
			}
		}).processSync(parentRule.selector);
		total[0] += maxParent[0];
		total[1] += maxParent[1];
		total[2] += maxParent[2];
	}
	return total;
};

for (const file of rootFiles) {
	if (!fs.existsSync(path.join(distDir, file))) continue;
	const root = parseDist(file);
	/** @type {{ specificity: Specificity, order: number, selector: string, display: string }[]} */
	const displays = [];
	/** @type {{ specificity: Specificity, order: number }[]} */
	const hidden = [];
	// content-visibility on an element: the until-found rule Cirth repeats
	// from the HTML rendering rules, and any other rule that could undo it.
	/** @type {{ specificity: Specificity, order: number, selector: string, value: string, untilFound: boolean }[]} */
	const visibility = [];
	let order = 0;
	walkStyleRules(root, (rule) => {
		order += 1;
		const visibilityDecl = /** @type {import("postcss").Declaration[]} */ (rule.nodes.filter((node) => node.type === "decl" && node.prop === "content-visibility")).at(-1);
		if (visibilityDecl) {
			selectorParser((selectors) => {
				for (const selector of selectors.nodes) {
					if (subjectIsPseudoElement(selector)) continue;
					const text = selector.toString().replace(/\s+/g, "");
					visibility.push({ specificity: effectiveSpecificityOf(rule, selector), order, selector: selector.toString().trim(), value: visibilityDecl.value, untilFound: visibilityDecl.value === "hidden" && /\[hidden="?until-found"?i\]:not\(embed\)$/.test(text) });
				}
			}).processSync(rule.selector);
		}
		// Every display the rule declares: a later one in the same block wins.
		// !important cannot appear (the layer check above refuses it).
		const decls = /** @type {import("postcss").Declaration[]} */ (rule.nodes.filter((node) => node.type === "decl" && node.prop === "display"));
		const decl = decls.at(-1);
		if (!decl) return;
		selectorParser((selectors) => {
			for (const selector of selectors.nodes) {
				if (subjectIsPseudoElement(selector)) continue;
				const entry = { specificity: effectiveSpecificityOf(rule, selector), order, selector: selector.toString().trim() };
				if (decl.value === "none" && isHiddenRule(selector)) hidden.push(entry);
				else if (decl.value !== "none") displays.push({ ...entry, display: decl.value });
			}
		}).processSync(rule.selector);
	});
	if (hidden.length !== 1) {
		fail(file, `expected one rule enforcing [hidden], found ${hidden.length}.`);
		continue;
	}
	const [enforced] = hidden;
	const untilFound = visibility.filter((entry) => entry.untilFound);
	if (untilFound.length !== 1) {
		fail(file, `expected one rule repeating content-visibility for hidden="until-found", found ${untilFound.length}.`);
	} else {
		for (const entry of visibility.filter((item) => !item.untilFound)) {
			const weight = compareSpecificity(entry.specificity, untilFound[0].specificity);
			if (weight > 0 || (weight === 0 && entry.order > untilFound[0].order)) {
				fail(file, `\`content-visibility: ${entry.value}\` on \`${entry.selector.slice(0, 160)}\` (${entry.specificity}) can undo hidden="until-found" (${untilFound[0].specificity}).`);
			}
		}
	}
	for (const entry of displays) {
		const weight = compareSpecificity(entry.specificity, enforced.specificity);
		if (weight > 0 || (weight === 0 && entry.order > enforced.order)) {
			fail(
				file,
				`\`display: ${entry.display}\` on \`${entry.selector.slice(0, 160)}\` (${entry.specificity}) wins over the hidden state (${enforced.specificity}).`,
			);
		}
	}
}

// --- Motion that a preference can stop --------------------------------

// specs/choice-presentation-and-motion.md and specs/motion-system.md. A
// transition built on --cirth-transition stops under reduced motion
// wherever it is declared, because utilities/_reduce-motion.scss sets that
// token to 0ms. One that names a duration directly does not, whatever its
// weight (the switch's thumb did, and moved under reduced motion), so it
// has to sit in @media (prefers-reduced-motion: no-preference). A duration
// is a --cirth-duration-* token other than the instant, a --cirth-motion-*
// token, or a literal time other than zero; what a url() carries (an SVG's
// own animation) is not Cirth's. The same holds for a custom property that
// carries one into a transition: --cirth-transition is the one that may,
// because the utility redefines it, and the definitions of the duration and
// motion tokens themselves are exempt, on a theme root only (where a
// preset may set them too); the same names set on any other selector are
// held to the rule. Inside @media (prefers-reduced-motion: reduce) two
// things may name a duration: an overlay's fade, a transition of opacity,
// display and overlay no longer than --cirth-motion-state; and the
// utility's stop, an animation's duration or delay of at most 1ms. A unit
// matches in any case, as CSS reads it. A negative time is not a duration:
// as a delay it only starts a transition part-way (the segmented option's
// fade does), never lengthens it.
/** @param {string} value */
const namedDurations = (value) => {
	const bare = value.replace(/url\((["'])(?:(?!\1)[\s\S])*\1\)|url\([^)"']*\)/g, "");
	return [
		...[...bare.matchAll(/--cirth-duration-([a-z]+)/g)].map((match) => match[1]).filter((name) => name !== "instant"),
		...[...bare.matchAll(/--cirth-motion-[a-z-]+/g)].map((match) => match[0]),
		...[...bare.matchAll(/(?<![\w-])(\d*\.?\d+)m?s\b/gi)].filter((match) => Number(match[1]) !== 0).map((match) => match[0]),
	];
};
/** @param {import("postcss").Declaration} decl */
const isTokenDefinition = (decl) => {
	if (!/^--cirth-(transition$|duration-|motion-)/.test(decl.prop)) return false;
	const rule = /** @type {import("postcss").Rule} */ (decl.parent);
	if (rule.type !== "rule") return false;
	let root = false;
	selectorParser((nodes) => {
		root = nodes.nodes.every(isPresetSelectorNode);
	}).processSync(rule.selector);
	return root;
};
/** @param {import("postcss").Node | undefined} node @param {RegExp} params */
const insideMedia = (node, params) => {
	for (let current = node; current; current = current.parent) {
		if (current.type === "atrule" && /** @type {import("postcss").AtRule} */ (current).name === "media" && params.test(/** @type {import("postcss").AtRule} */ (current).params.trim())) return true;
	}
	return false;
};
/** @param {import("postcss").Declaration} decl */
const isReducedStop = (decl) =>
	/^animation-(duration|delay)$/.test(decl.prop) && namedDurations(decl.value).every((time) => /^-?(0?\.\d+|1)ms$/.test(time));
/** @param {import("postcss").Declaration} decl */
const isReducedFade = (decl) => {
	if (decl.prop !== "transition") return false;
	const layers = decl.value.split(/,(?![^(]*\))/).map((layer) => layer.trim());
	return layers.every((layer) => /^(opacity|display|overlay)\b/.test(layer) && namedDurations(layer).every((name) => name === "--cirth-motion-state"));
};
/** @param {import("postcss").Root} root @returns {string[]} */
const motionViolations = (root) => {
	/** @type {string[]} */
	const found = [];
	root.walkDecls(/^(transition|transition-duration|transition-delay|animation|animation-duration|animation-delay|--.*)$/, (decl) => {
		if (namedDurations(decl.value).length === 0 || isTokenDefinition(decl)) return;
		if (insideMedia(decl.parent, /^\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)$/)) return;
		if (insideMedia(decl.parent, /^\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)$/) && (isReducedFade(decl) || isReducedStop(decl))) return;
		const rule = /** @type {import("postcss").Rule} */ (decl.parent);
		found.push(`\`${decl.prop}: ${decl.value.slice(0, 120)}\` on \`${String(rule.selector).slice(0, 120)}\` names a duration outside @media (prefers-reduced-motion: no-preference).`);
	});
	return found;
};

// The check must refuse its negative cases (movement on a motion token
// outside the block, a reduced fade that moves, a motion token redefined
// on a component, a duration in capitals) and accept its positive ones (a
// token defined on a theme root, a negative delay).
const negative = postcss.parse([
	".a { transition: transform var(--cirth-motion-travel) var(--cirth-ease-spring); }",
	"@media (prefers-reduced-motion: reduce) { .b { transition: transform var(--cirth-motion-state); } }",
	".c { --cirth-transition: var(--cirth-motion-travel) ease; }",
	".d { --cirth-motion-state: 400ms; }",
	".e { transition: opacity 0.2S; }",
	":root, :host { --cirth-motion-state: 167ms; }",
	".f { transition-delay: -32ms; }",
].join("\n"));
if (motionViolations(negative).length !== 5) {
	fail("check-dist.js", `the motion check does not hold its own cases: ${motionViolations(negative).length} of 5 refused.`);
}

for (const file of rootFiles) {
	if (!fs.existsSync(path.join(distDir, file))) continue;
	for (const violation of motionViolations(parseDist(file))) fail(file, violation);
}

// --- G-01: Classless token isolation ----------------------------------

// Every custom property declared on root/scheme-scope in a classless build
// must either be read via var() in the same file or belong to this explicit
// allowlist of documented public scale and palette primitives. Class-only
// component tokens (badge, segmented, grid) must stay behind @if $enable-classes.
const CLASSLESS_PUBLIC_SCALE_ALLOWLIST = new Set([
	"--cirth-border-width-0",
	"--cirth-contrast-border",
	"--cirth-contrast-border-active",
	"--cirth-contrast-focus",
	"--cirth-contrast-on-surface",
	"--cirth-contrast-underline",
	"--cirth-contrast-underline-active",
	"--cirth-display-font-size",
	"--cirth-display-font-weight",
	"--cirth-duration-normal",
	"--cirth-error-surface",
	"--cirth-font-family-serif",
	"--cirth-font-size-2xl",
	"--cirth-font-size-3xl",
	"--cirth-font-size-4xl",
	"--cirth-font-size-5xl",
	"--cirth-font-size-6xl",
	"--cirth-font-size-7xl",
	"--cirth-font-size-lg",
	"--cirth-font-size-sm",
	"--cirth-font-size-xl",
	"--cirth-font-weight-bold",
	"--cirth-font-weight-light",
	"--cirth-line-height-loose",
	"--cirth-line-height-none",
	"--cirth-line-height-relaxed",
	"--cirth-line-height-tight",
	"--cirth-motion-glide",
	"--cirth-radius-2xl",
	"--cirth-radius-lg",
	"--cirth-radius-none",
	"--cirth-radius-xl",
	"--cirth-radius-xs",
	"--cirth-secondary-underline",
	"--cirth-secondary-underline-active",
	"--cirth-space-0",
	"--cirth-space-10",
	"--cirth-space-12",
	"--cirth-space-16",
	"--cirth-space-20",
	"--cirth-space-24",
	"--cirth-space-5",
	"--cirth-space-6",
	"--cirth-space-8",
	"--cirth-success-surface",
	"--cirth-table-row-stripped-background-color",
	"--cirth-warning-border",
	"--cirth-warning-surface",
	"--cirth-warning-text",
	"--cirth-z-index-fixed",
]);

for (const { name, classless } of rootBuilds) {
	if (!classless) continue;
	const file = `${name}.css`;
	if (!fs.existsSync(path.join(distDir, file))) continue;
	const root = parseDist(file);
	/** @type {Set<string>} */
	const rootDeclared = new Set();
	/** @type {Set<string>} */
	const readTokens = new Set();
	walkStyleRules(root, (rule) => {
		const isTopLevelRule = rule.parent?.type !== "rule";
		let onThemeRoot = false;
		if (isTopLevelRule) {
			selectorParser((nodes) => {
				onThemeRoot = nodes.nodes.some(isPresetSelectorNode);
			}).processSync(rule.selector);
		}
		rule.each((node) => {
			if (node.type !== "decl") return;
			if (onThemeRoot && node.prop.startsWith(DEFAULT_PREFIX)) {
				rootDeclared.add(node.prop);
			}
			for (const match of node.value.matchAll(/var\(\s*(--cirth-[a-z0-9-]+)/g)) {
				readTokens.add(match[1]);
			}
		});
	});
	for (const token of rootDeclared) {
		if (!readTokens.has(token) && !CLASSLESS_PUBLIC_SCALE_ALLOWLIST.has(token)) {
			fail(
				file,
				`classless build declares unread root token \`${token}\` (guard with @if $enable-classes or document in allowlist).`,
			);
		}
	}
}

// --- G-02: Prefixed @keyframes ----------------------------------------

for (const file of allFiles) {
	const filePath = path.join(distDir, file);
	if (!fs.existsSync(filePath)) continue;
	const root = parseDist(file);
	root.walkAtRules(/keyframes$/i, (atRule) => {
		const animName = atRule.params.trim();
		if (!animName.startsWith("cirth-")) {
			fail(file, `@${atRule.name} \`${animName}\` must start with \`cirth-\`.`);
		}
	});
}

// --- G-03: No `initial` on public root/preset tokens ------------------

// Setting a public token to `initial` on a root or preset rule leaves it
// invalid at computed-value time (IACVT) for any consumer reading it without
// a fallback. Component-scoped slots (such as --cirth-surface-base on cards)
// sit on component rules, not theme roots, and remain allowed.
for (const file of allFiles) {
	const filePath = path.join(distDir, file);
	if (!fs.existsSync(filePath)) continue;
	const root = parseDist(file);
	walkStyleRules(root, (rule) => {
		if (rule.parent?.type === "rule") return;
		let onThemeRoot = false;
		selectorParser((nodes) => {
			onThemeRoot = nodes.nodes.some(isPresetSelectorNode);
		}).processSync(rule.selector);
		if (!onThemeRoot) return;
		rule.each((node) => {
			if (node.type !== "decl") return;
			if (
				node.prop.startsWith(DEFAULT_PREFIX) &&
				node.value.trim().toLowerCase() === "initial"
			) {
				fail(
					file,
					`public root/preset token \`${node.prop}: initial\` on \`${rule.selector}\` causes IACVT for consumers.`,
				);
			}
		});
	});
}

// --- G-04: Preset scheme-roots specificity inside .cirth <= (0,1,0) ---

for (const { name } of presets) {
	const file = `${name}.css`;
	if (!fs.existsSync(path.join(distDir, file))) continue;
	const root = parseDist(file);
	walkStyleRules(root, (rule) => {
		selectorParser((nodes) => {
			for (const selector of nodes.nodes) {
				const combIndex = selector.nodes.findIndex((n) => n.type === "combinator");
				if (combIndex === -1) continue;
				const beforeComb = selector.nodes.slice(0, combIndex);
				const startsWithScope = beforeComb.some(
					(n) => n.type === "class" && n.value === scopeClass,
				);
				if (!startsWithScope) continue;
				const spec = specificityOf(selector);
				if (compareSpecificity(spec, [0, 1, 0]) > 0) {
					fail(
						file,
						`preset selector \`${selector.toString().trim()}\` inside .${scopeClass} weighs (${spec.join(",")}), exceeding (0,1,0).`,
					);
				}
			}
		}).processSync(rule.selector);
	});
}

// --- Report ----------------------------------------------------------

if (failures.length > 0) {
	for (const failure of failures) {
		console.error(`✗ ${failure}`);
	}
	console.error(
		`\ncheck-dist: ${failures.length} invariant violation(s) in dist/.`,
	);
	process.exit(1);
}

console.log(
	`✓ check-dist: ${allFiles.length} files parse and are non-empty; ` +
		`every rule is in @layer ${layerName}, with no !important; ` +
		`classless builds only expose .${EXCLUSION_CLASS} and isolate class-only tokens, scoped builds stay ` +
		`inside .${scopeClass}, presets only touch custom properties (no initial, <= (0,1,0) inside .${scopeClass}), ` +
		`opt-in layers stay inside their class; every @keyframes is cirth-prefixed; no ` +
		`:is(), :where(), :not() or :has() is empty; every custom property ` +
		`is under ${DEFAULT_PREFIX}; the hidden state outweighs every display; ` +
		`a named duration only moves under prefers-reduced-motion: no-preference, and the motion check holds its own cases.`,
);
