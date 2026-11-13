const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const postcss = require("postcss");
const selectorParser = require("postcss-selector-parser");
const {
	EXCLUSION_CLASS,
	auditFinalCss,
} = require("./lib/component-exclusion");
const {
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
// - every file puts all of its rules in the one `cirth` cascade layer.
//
// Which files exist at all is scripts/lib/dist-manifest.js: the same list
// the npm tarball is checked against, so "the build produced it" and "the
// package ships it" cannot come to mean different sets.
const presets = presetBuilds();

const allFiles = [...rootBuilds, ...presets].flatMap(({ name }) => [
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
		`classless builds only expose .${EXCLUSION_CLASS}, scoped builds stay ` +
		`inside .${scopeClass}, presets only touch custom properties; no ` +
		`:is(), :where(), :not() or :has() is empty; every custom property ` +
		`is under ${DEFAULT_PREFIX}.`,
);
