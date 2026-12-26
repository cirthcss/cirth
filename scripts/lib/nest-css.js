const postcss = require("postcss");
const selectorParser = require("postcss-selector-parser");
const { EXCLUSION_GUARD } = require("./component-exclusion");

const COMPACT_GUARD = EXCLUSION_GUARD.replace(/\s+/g, "");
const SKIP_NEST_RE =
  /^(?::root|:host|:where\(\[data-theme|html\b|body\b)|\[hidden\]:not\(\[hidden=|\[hidden="?until-found"?i?\]/i;

/** @param {string} selector */
const isProtectedSelector = (selector) => SKIP_NEST_RE.test(selector.trim());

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

/** @param {import("postcss-selector-parser").Node} node */
const isGuardNode = (node) =>
  node.type === "pseudo" &&
  node.value === ":where" &&
  node.toString().replace(/\s+/g, "") === COMPACT_GUARD;

/** @param {import("postcss-selector-parser").Node} node */
const isPseudoElement = (node) =>
  node.type === "pseudo" &&
  (node.value.startsWith("::") ||
    node.value === ":before" ||
    node.value === ":after");

/**
 * Splits a single parsed selector into a list of candidate nesting prefixes
 * paired with their corresponding relative suffix (starting with `&`).
 *
 * Safety invariants:
 * - Never splits across a comma (only single complex selectors become nesting
 *   parents, so CSS Nesting's implicit `:is()` never alters specificity).
 * - Never puts a sibling combinator (`+`, `~`) directly under a guarded parent
 *   (because the guard on the left sibling could suppress an unguarded right
 *   sibling).
 * - Never splits before a pseudo-element on the parent if the child also has a
 *   combinator (pseudo-elements cannot be ancestors).
 * - Deduplicates a trailing `.no-cirth` guard on same-subject refinements when
 *   the parent already carries the guard on that exact subject.
 *
 * @param {string} rawSelector
 * @returns {{ prefix: string, suffix: string }[]}
 */
const candidateSplits = (rawSelector) => {
  /** @type {{ prefix: string, suffix: string }[]} */
  const splits = [];
  selectorParser((root) => {
    if (root.nodes.length !== 1) return;
    const sel = root.nodes[0];
    const nodes = sel.nodes;
    if (nodes.length < 2) return;

    // Collect every compound boundary and combinator boundary.
    for (let i = 1; i < nodes.length; i += 1) {
      const prev = nodes[i - 1];
      const curr = nodes[i];

      // Cut right before a combinator (descendant or child only; never +/~
      // under a guarded parent, and never when the prefix ends in a
      // pseudo-element).
      if (curr.type === "combinator") {
        const prefixNodes = nodes.slice(0, i);
        const suffixNodes = nodes.slice(i);
        if (prefixNodes.some(isPseudoElement)) continue;
        const prefixText = prefixNodes.map((n) => n.toString()).join("").trim();
        if (prefixText.length < 3) continue;
        const suffixText = suffixNodes.map((n) => n.toString()).join("").trim();
        const comb = curr.value.trim();
        if (comb === "+" || comb === "~") {
          // Only allow sibling combinator if prefix does NOT end with the
          // exclusion guard.
          if (prefixNodes.some(isGuardNode)) continue;
        }
        const rel = comb === "" ? `& ${suffixText}` : `& ${suffixText}`;
        splits.push({ prefix: prefixText, suffix: rel });
        continue;
      }

      // Cut within the rightmost (or any) compound right before a refinement
      // pseudo/attribute/class, as long as the prefix does not contain a
      // pseudo-element and is a valid standalone selector.
      if (
        prev.type !== "combinator" &&
        (curr.type === "pseudo" ||
          curr.type === "attribute" ||
          curr.type === "class")
      ) {
        if (isGuardNode(curr)) continue;
        const prefixNodes = nodes.slice(0, i);
        const suffixNodes = nodes.slice(i);
        if (prefixNodes.some(isPseudoElement)) continue;

        // If this cut is inside the final compound (no combinator in suffix)
        // and suffix ends with the guard, move the guard onto the prefix if
        // the suffix is purely a same-subject refinement.
        const suffixHasCombinator = suffixNodes.some(
          (n) => n.type === "combinator",
        );
        const prefixText = prefixNodes.map((n) => n.toString()).join("").trim();
        if (prefixText.length < 3) continue;
        const suffixText = suffixNodes.map((n) => n.toString()).join("").trim();

        // Standard split without moving the guard.
        splits.push({ prefix: prefixText, suffix: `&${suffixText}` });

        // Guarded-parent split: if prefix has no guard and suffix is a
        // same-subject refinement carrying a single guard, also offer
        // `PREFIX + GUARD` as parent with unguarded `&SUFFIX`.
        if (!suffixHasCombinator && !prefixNodes.some(isGuardNode)) {
          const guardIdx = suffixNodes.findIndex(isGuardNode);
          if (guardIdx !== -1) {
            const withoutGuard = suffixNodes
              .filter((_, idx) => idx !== guardIdx)
              .map((n) => n.toString())
              .join("")
              .trim();
            if (withoutGuard) {
              splits.push({
                prefix: `${prefixText}${EXCLUSION_GUARD}`,
                suffix: `&${withoutGuard}`,
              });
            }
          }
        }
      }
    }
  }).processSync(rawSelector);
  return splits;
};

/**
 * For a rule (which may have a selector list), compute the map from every
 * shared prefix (valid across ALL branches of the rule) to the joined relative
 * suffix selector.
 *
 * @param {import("postcss").Rule} rule
 * @returns {Map<string, string>}
 */
const rulePrefixMap = (rule) => {
  const branches = rule.selectors;
  if (branches.length === 0) return new Map();

  // Single-selector rule can also act as an exact parent for later rules.
  /** @type {Map<string, string[]>} */
  const acc = new Map();

  for (let b = 0; b < branches.length; b += 1) {
    const branch = branches[b].trim();
    if (isProtectedSelector(branch)) return new Map();
    const branchSplits = candidateSplits(branch);
    /** @type {Map<string, string>} */
    const branchMap = new Map();
    // Exact match: if this rule IS the parent itself (only for single-branch rules)
    if (branches.length === 1 && branch.length >= 3) {
      branchMap.set(branch, "&");
    }
    for (const { prefix, suffix } of branchSplits) {
      if (!branchMap.has(prefix)) branchMap.set(prefix, suffix);
    }

    if (b === 0) {
      for (const [k, v] of branchMap) acc.set(k, [v]);
    } else {
      for (const key of [...acc.keys()]) {
        if (branchMap.has(key)) {
          /** @type {string[]} */ (acc.get(key)).push(
            /** @type {string} */ (branchMap.get(key)),
          );
        } else {
          acc.delete(key);
        }
      }
    }
    if (acc.size === 0) break;
  }

  /** @type {Map<string, string>} */
  const result = new Map();
  for (const [prefix, suffixes] of acc) {
    result.set(prefix, suffixes.join(", "));
  }
  return result;
};

/**
 * Recursively compact contiguous sibling rules inside a PostCSS container
 * using native CSS Nesting when doing so strictly reduces byte length without
 * changing cascade order or selector specificity.
 *
 * Comments between sibling rules do not affect CSS cascade order, so runs
 * span across comments while keeping non-comment at-rules as boundaries.
 * Adjacent identical `@media` / `@supports` blocks (separated only by
 * comments) are merged first so rules from consecutive partials can nest.
 *
 * @param {import("postcss").Container} container
 */
const compactContainer = (container) => {
  // Merge adjacent identical @media / @supports blocks (ignoring comments).
  const initialNodes = [...(container.nodes ?? [])];
  /** @type {import("postcss").AtRule | null} */
  let prevMergeable = null;
  for (const child of initialNodes) {
    if (child.type === "comment") continue;
    if (
      child.type === "atrule" &&
      (child.name === "media" || child.name === "supports") &&
      child.nodes
    ) {
      if (
        prevMergeable &&
        prevMergeable.name === child.name &&
        prevMergeable.params.replace(/\s+/g, " ").trim() ===
          child.params.replace(/\s+/g, " ").trim()
      ) {
        for (const inner of [...child.nodes]) {
          prevMergeable.append(inner);
        }
        child.remove();
        continue;
      }
      prevMergeable = child;
    } else {
      prevMergeable = null;
    }
  }

  // Recurse into nested at-rules (@media, @supports, @container, @layer).
  for (const child of [...(container.nodes ?? [])]) {
    if (
      child.type === "atrule" &&
      child.nodes &&
      !/keyframes$/i.test(child.name)
    ) {
      compactContainer(child);
    }
  }

  const nodes = [...(container.nodes ?? [])];
  if (nodes.length < 2) return;

  // Greedily merge contiguous runs of style rules (ignoring comments between
  // them) sharing a profitable prefix.
  let i = 0;
  while (i < nodes.length) {
    const startNode = nodes[i];
    if (startNode.type !== "rule" || isInsideKeyframes(startNode)) {
      i += 1;
      continue;
    }

    /** @type {import("postcss").Rule[]} */
    const run = [];
    let runEnd = i;
    while (runEnd < nodes.length) {
      const n = nodes[runEnd];
      if (n.type === "comment") {
        runEnd += 1;
        continue;
      }
      if (n.type === "rule" && !isInsideKeyframes(n)) {
        run.push(n);
        runEnd += 1;
        continue;
      }
      break;
    }

    if (run.length >= 2) {
      compactRuleRun(run);
    }

    i = runEnd;
  }
};

/**
 * Within a contiguous run of rules, repeatedly pick the longest contiguous
 * sub-run sharing a single prefix that saves the most bytes, nest it, and
 * recurse on the nested children.
 *
 * @param {import("postcss").Rule[]} run
 */
const compactRuleRun = (run) => {
  if (run.length < 2) return;
  const maps = run.map(rulePrefixMap);

  let bestSaving = 8; // minimum byte saving to justify nesting overhead
  /** @type {{ start: number, end: number, prefix: string } | null} */
  let best = null;

  for (let start = 0; start < run.length; start += 1) {
    for (const [prefix] of maps[start]) {
      let end = start + 1;
      while (end < run.length && maps[end].has(prefix)) {
        end += 1;
      }
      if (end - start < 2) continue;

      let beforeBytes = 0;
      let afterBytes = prefix.length + 2; // `PREFIX{...}`
      let hasExact = false;
      for (let k = start; k < end; k += 1) {
        const origSel = run[k].selector;
        const suffix = /** @type {string} */ (maps[k].get(prefix));
        beforeBytes += origSel.length + 2;
        if (suffix === "&") {
          hasExact = true;
          // Direct declarations merged into parent: no inner wrapper needed.
        } else {
          afterBytes += suffix.length + 2;
        }
      }
      // If an exact rule sits AFTER a non-exact rule in the run, merging its
      // direct declarations into the parent would move them before earlier
      // nested rules (changing cascade order!). Disallow merging exact rules
      // unless the exact rule is only at index `start`.
      let exactOrderSafe = true;
      for (let k = start + 1; k < end; k += 1) {
        if (maps[k].get(prefix) === "&") {
          exactOrderSafe = false;
          break;
        }
      }
      if (!exactOrderSafe) {
        // Trim end right before the later exact match.
        end = start + 1;
        while (
          end < run.length &&
          maps[end].has(prefix) &&
          maps[end].get(prefix) !== "&"
        ) {
          end += 1;
        }
        if (end - start < 2) continue;
        beforeBytes = 0;
        afterBytes = prefix.length + 2;
        for (let k = start; k < end; k += 1) {
          beforeBytes += run[k].selector.length + 2;
          const suffix = /** @type {string} */ (maps[k].get(prefix));
          if (suffix !== "&") afterBytes += suffix.length + 2;
        }
      }

      const saving = beforeBytes - afterBytes;
      if (saving > bestSaving) {
        bestSaving = saving;
        best = { start, end, prefix };
      }
    }
  }

  if (!best) return;

  const { start, end, prefix } = best;
  const group = run.slice(start, end);
  const first = group[0];
  const parentRule = postcss.rule({ selector: prefix });
  first.before(parentRule);

  /** @type {import("postcss").Rule[]} */
  const nestedChildren = [];
  for (let k = 0; k < group.length; k += 1) {
    const rule = group[k];
    const suffix = /** @type {string} */ (maps[start + k].get(prefix));
    if (suffix === "&") {
      for (const declOrRule of [...(rule.nodes ?? [])]) {
        parentRule.append(declOrRule);
      }
      rule.remove();
    } else {
      rule.selector = suffix;
      parentRule.append(rule);
      nestedChildren.push(rule);
    }
  }

  // Recurse on nested children and on the collapsed outer run so multi-level
  // nesting (e.g. parent -> child -> state) can fold cleanly.
  if (nestedChildren.length >= 2) {
    compactRuleRun(nestedChildren);
  }
  const nextRun = [...run.slice(0, start), parentRule, ...run.slice(end)];
  if (nextRun.length >= 2) {
    compactRuleRun(nextRun);
  }
};

/**
 * Compact a compiled CSS string with native CSS Nesting.
 *
 * @param {string} css
 * @param {string} [filename]
 * @returns {string}
 */
const nestCss = (css, filename = "<css>") => {
  const root = postcss.parse(css, { from: filename });
  let beforeDecls = 0;
  root.walkDecls(() => {
    beforeDecls += 1;
  });
  compactContainer(root);
  let afterDecls = 0;
  root.walkDecls(() => {
    afterDecls += 1;
  });
  if (beforeDecls !== afterDecls) {
    throw new Error(
      `${filename}: nestCss declaration count mismatch (${beforeDecls} -> ${afterDecls})`,
    );
  }
  return root.toString();
};

module.exports = {
  nestCss,
};
