// Token pages (Token reference, Foundations): enhancements only. Without
// this script every token, value and category is still in the page and
// reachable from the outline; the filter stays hidden.

// --- Filter the inventory ------------------------------------------------

const filter = document.querySelector("[data-docs-token-filter]");
if (filter instanceof HTMLFormElement) {
	const input = /** @type {HTMLInputElement} */ (filter.querySelector("input[type=search]"));
	const status = /** @type {HTMLElement} */ (filter.querySelector("[data-docs-token-filter-status]"));
	const article = filter.closest("article, main") ?? document;

	// A category is its heading, the sentence that says what it is for and
	// the table; the heading and that sentence count as text of every row,
	// so "radius" finds the radius rows and "round" finds the category.
	/** @type {{ heading: HTMLElement, parts: HTMLElement[], rows: { row: HTMLElement, text: string }[], entries: HTMLElement[] }[]} */
	const categories = [];
	// A category's entries in the page's outline, in the rail and in the
	// compact disclosure: a category the filter empties leaves the outline
	// with it, so no entry leads to a heading that is not shown.
	/** @param {string} id */
	const outlineEntries = (id) =>
		[...document.querySelectorAll(`:is(.docs-toc, .docs-toc-top) a[href="#${CSS.escape(id)}"]`)]
			.map((link) => link.closest("li"))
			.filter((item) => item instanceof HTMLElement);
	let collecting = false;
	for (const node of article.querySelectorAll("h2, h3, p, .docs-table-scroll")) {
		if (node.tagName === "H2") collecting = node.id === "complete-property-inventory";
		if (!collecting || !(node instanceof HTMLElement)) continue;
		if (node.tagName === "H3") {
			categories.push({ heading: node, parts: [], rows: [], entries: outlineEntries(node.id) });
			continue;
		}
		const category = categories.at(-1);
		if (!category) continue;
		category.parts.push(node);
		if (node.matches(".docs-table-scroll")) {
			const context = `${category.heading.textContent} ${category.parts.map((part) => (part.tagName === "P" ? part.textContent : "")).join(" ")}`;
			for (const row of node.querySelectorAll("tbody tr")) {
				if (row instanceof HTMLElement) category.rows.push({ row, text: `${row.textContent} ${context}`.toLowerCase() });
			}
		}
	}
	const total = categories.reduce((sum, category) => sum + category.rows.length, 0);
	// The outline lists that hold those entries: one left with nothing in it
	// goes too, so no disclosure opens onto an empty list.
	const outlineLists = [...new Set(categories.flatMap((category) => category.entries.map((entry) => entry.parentElement)))].filter((list) => list instanceof HTMLElement);

	/** @param {string} query */
	const apply = (query) => {
		const words = query.toLowerCase().replace(/^--cirth-/, "").split(/\s+/).filter(Boolean);
		let shown = 0;
		for (const category of categories) {
			let inCategory = 0;
			for (const { row, text } of category.rows) {
				const match = words.every((word) => text.includes(word));
				row.hidden = !match;
				if (match) inCategory += 1;
			}
			shown += inCategory;
			const empty = inCategory === 0;
			category.heading.hidden = empty;
			for (const part of category.parts) part.hidden = empty;
			for (const entry of category.entries) entry.hidden = empty;
		}
		for (const list of outlineLists) {
			const holder = list.closest("details[data-toc-group]") ?? list;
			holder.hidden = [...list.children].every((item) => item instanceof HTMLElement && item.hidden);
		}
		// The page's scroll-spy measures headings again: a filter can swap
		// categories without changing the content's height.
		document.dispatchEvent(new CustomEvent("docs:content-change"));
		if (words.length === 0) {
			status.textContent = `${total} tokens in ${categories.length} categories.`;
		} else if (shown === 0) {
			status.textContent = `No token matches “${query.trim()}”. Try a component (card), a property (radius) or a goal (link colour), or show all.`;
		} else {
			status.textContent = `${shown} of ${total} tokens match “${query.trim()}”.`;
		}
	};

	// The count is written once typing pauses, so a screen reader hears the
	// result and not every keystroke. The first count is written while the
	// form is still hidden, so loading the page announces nothing.
	let timer = 0;
	input.addEventListener("input", () => {
		clearTimeout(timer);
		timer = window.setTimeout(() => apply(input.value), 250);
	});
	filter.addEventListener("submit", (event) => event.preventDefault());
	filter.addEventListener("reset", () => {
		clearTimeout(timer);
		window.setTimeout(() => apply(""), 0);
		input.focus();
	});

	// A filter in the address (?token=card) is applied on arrival.
	const initial = new URLSearchParams(location.search).get("token");
	if (initial) input.value = initial;
	apply(input.value);
	filter.hidden = false;
}

// --- Live values -----------------------------------------------------------

// [data-token-live="--cirth-name"] shows the value the browser computes
// now, in the scheme and preset chosen in the header. A probe element
// resolves it through a property of the right type, so a colour mix comes
// back as a colour and a calc() as a length.
const live = [...document.querySelectorAll("[data-token-live]")];
if (live.length) {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 1;
	const context = canvas.getContext("2d", { willReadFrequently: true });
	/** @param {string} css */
	const hex = (css) => {
		if (!context) return css;
		context.clearRect(0, 0, 1, 1);
		context.fillStyle = "#000";
		context.fillStyle = css;
		context.fillRect(0, 0, 1, 1);
		const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
		const code = `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
		return a < 255 ? `${code} / ${Math.round((a / 255) * 100)}%` : code;
	};
	/** @type {Record<string, [string, (value: string) => string]>} */
	const probes = {
		color: ["color", hex],
		length: ["inline-size", (value) => value],
		shadow: ["box-shadow", (value) => (value === "none" ? "none" : value.split(/,(?![^(]*\))/).length + " layers")],
		duration: ["transition-duration", (value) => value],
		easing: ["transition-timing-function", (value) => value],
		font: ["font-family", (value) => value.split(",")[0]],
		weight: ["font-weight", (value) => value],
		// flex-grow takes any non-negative number and computes to it.
		number: ["flex-grow", (value) => value],
		transition: ["transition", (value) => value.replace(/^all /, "").replace(/ 0s$/, "")],
	};
	const update = () => {
		for (const element of live) {
			if (!(element instanceof HTMLElement)) continue;
			const token = element.dataset.tokenLive ?? "";
			const [property, format] = probes[element.dataset.tokenType ?? "color"] ?? probes.color;
			const probe = document.createElement("span");
			probe.style.position = "absolute";
			probe.style.setProperty(property, `var(${token})`);
			(element.parentElement ?? document.body).append(probe);
			const value = getComputedStyle(probe).getPropertyValue(property).trim();
			probe.remove();
			element.textContent = value ? format(value) : "not set here";
			const now = element.closest(".docs-token-now");
			if (now instanceof HTMLElement) now.hidden = false;
		}
	};
	update();
	// The header's scheme toggle sets data-theme on the root, and the preset
	// switch swaps a stylesheet; both repaint the tokens.
	new MutationObserver(update).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
	document.getElementById("cirth-preset-stylesheet")?.addEventListener("load", update);
	new MutationObserver(update).observe(document.head, { subtree: true, attributes: true, attributeFilter: ["href", "disabled"] });
	matchMedia("(prefers-color-scheme: dark)").addEventListener("change", update);
}

// --- Copy a token name -----------------------------------------------------

const copyStatus = document.querySelector("[data-copy-status]");
for (const code of document.querySelectorAll("[data-token-copy]")) {
	const button = document.createElement("button");
	button.type = "button";
	button.className = "copy docs-token-copy";
	button.setAttribute("aria-label", `Copy ${code.textContent}`);
	code.after(button);
	button.addEventListener("click", async () => {
		let message = `${code.textContent} copied.`;
		try {
			await navigator.clipboard.writeText(code.textContent ?? "");
			button.classList.add("copied");
			setTimeout(() => button.classList.remove("copied"), 2000);
		} catch {
			message = `${code.textContent} could not be copied.`;
		}
		if (copyStatus) {
			copyStatus.textContent = "";
			requestAnimationFrame(() => (copyStatus.textContent = message));
		}
	});
}
