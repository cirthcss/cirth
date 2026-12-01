// Demo explorer (docs/demo-explorer-design.md): enhancements only. The
// view switch is radios that style.css follows with :has(), so a reader
// without this script still sees the example and its code. This adds the
// copy button and the example's own colour scheme and preset, through
// delegated listeners; nothing of it reaches Cirth, which ships CSS only.
//
// Each preview starts in the default theme (generated/preview/default.css
// restores it on every preview) and in the site's scheme. From then on it is
// independent: its controls change only that preview, never the root, the
// site's own controls, other examples or storage, and changing the site's
// appearance no longer reaches it.

const root = document.documentElement;
const base = (root.getAttribute("data-base") || "/").replace(/\/$/, "");
const copyStatus = document.querySelector("[data-copy-status]");

/** @param {string} message */
const announce = (message) => {
	if (!copyStatus) return;
	copyStatus.textContent = "";
	requestAnimationFrame(() => {
		copyStatus.textContent = message;
	});
};

/** @param {Element} figure */
const partsOf = (figure) => ({
	preview: figure.querySelector(":scope > .docs-demo-preview"),
	preset: figure.querySelector("[data-explorer-preset]"),
	scheme: figure.querySelector("[data-explorer-scheme]"),
	requirements: figure.querySelector("[data-explorer-requirements]"),
	code: figure.querySelector("[data-explorer-view] input[value='code']"),
});

// A preset's preview sheet (generated/preview/<name>.css) is fetched once,
// the first time any example asks for it, and shared by every example.
/** @type {Map<string, Promise<void>>} */
const sheets = new Map();
/** @param {string} name */
const loadPreset = (name) => {
	if (name === "default") return Promise.resolve();
	let pending = sheets.get(name);
	if (!pending) {
		pending = new Promise((resolve, reject) => {
			const link = document.createElement("link");
			link.rel = "stylesheet";
			link.href = `${base}/styles/generated/preview/${name}.css`;
			link.setAttribute("data-explorer-sheet", name);
			link.addEventListener("load", () => resolve(), { once: true });
			link.addEventListener(
				"error",
				() => {
					// Forgotten, so a later choice tries again.
					link.remove();
					sheets.delete(name);
					reject(new Error(name));
				},
				{ once: true },
			);
			document.head.append(link);
		});
		sheets.set(name, pending);
	}
	return pending;
};

/**
 * What each example shows and what it started from. `request` numbers the
 * preset choices, so an answer that arrives after a later choice is dropped.
 * @type {WeakMap<Element, { preset: string, request: number, siteDark: boolean }>}
 */
const states = new WeakMap();

/** @param {HTMLSelectElement} select @param {string} value */
const labelOf = (select, value) => [...select.options].find((option) => option.value === value)?.textContent ?? value;

// The copied code never changes with the preview. What a page needs to
// look like the preview, when that is more than the code, is said beside
// the tools instead.
/** @param {Element} figure */
const explain = (figure) => {
	const { preset, scheme, requirements } = partsOf(figure);
	const state = states.get(figure);
	if (!(requirements instanceof HTMLElement) || !(preset instanceof HTMLSelectElement) || !(scheme instanceof HTMLInputElement) || !state) return;
	const dark = scheme.checked;
	const schemeNote = dark !== state.siteDark;
	requirements.replaceChildren();
	if (state.preset === "default" && !schemeNote) {
		requirements.hidden = true;
		return;
	}
	/** @param {string} text */
	const code = (text) => {
		const element = document.createElement("code");
		element.textContent = text;
		return element;
	};
	const name = dark ? "dark" : "light";
	requirements.append("To match this preview, ");
	if (state.preset !== "default") requirements.append("load ", code(`presets/${state.preset}.min.css`), " after Cirth");
	if (state.preset !== "default" && schemeNote) requirements.append(" and ");
	if (schemeNote) requirements.append("give the page the ", name, " scheme (", code(`<html data-theme="${name}">`), ", or a reader who prefers ", name, ")");
	requirements.append(". The copied code is the same in every preset and scheme.");
	if (state.preset !== "default") {
		const link = document.createElement("a");
		link.href = `${base}/presets/`;
		link.textContent = `About the ${labelOf(preset, state.preset)} preset`;
		requirements.append(" ", link);
	}
	requirements.hidden = false;
};

/** @param {Element} figure */
const applyScheme = (figure) => {
	const { preview, scheme } = partsOf(figure);
	if (!(preview instanceof HTMLElement) || !(scheme instanceof HTMLInputElement)) return;
	preview.setAttribute("data-theme", scheme.checked ? "dark" : "light");
	explain(figure);
};

/** @param {Element} figure */
const choosePreset = async (figure) => {
	const { preview, preset } = partsOf(figure);
	const state = states.get(figure);
	if (!(preview instanceof HTMLElement) || !(preset instanceof HTMLSelectElement) || !state) return;
	const name = preset.value;
	state.request += 1;
	const request = state.request;
	try {
		await loadPreset(name);
	} catch {
		if (request !== state.request) return;
		// The example keeps what it showed, and the select says so again.
		preset.value = state.preset;
		announce(`The ${labelOf(preset, name)} preset could not be loaded. The example still shows ${labelOf(preset, state.preset)}.`);
		return;
	}
	if (request !== state.request) return;
	state.preset = name;
	preview.setAttribute("data-preview-preset", name);
	explain(figure);
};

// The appearance acts on the preview, so it waits in place, disabled, while
// the code is shown.
/** @param {Element} figure */
const syncView = (figure) => {
	const { preset, scheme, code } = partsOf(figure);
	const coded = code instanceof HTMLInputElement && code.checked;
	if (preset instanceof HTMLSelectElement) preset.disabled = coded;
	if (scheme instanceof HTMLInputElement) scheme.disabled = coded;
};

const siteIsDark = () =>
	root.getAttribute("data-theme") === "dark" ||
	(!root.hasAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches);

/** @param {Element} figure */
const initialise = (figure) => {
	const { preview, preset, scheme } = partsOf(figure);
	if (!(preview instanceof HTMLElement) || !(preset instanceof HTMLSelectElement) || !(scheme instanceof HTMLInputElement)) return;
	const siteDark = siteIsDark();
	states.set(figure, { preset: "default", request: 0, siteDark });
	preset.value = "default";
	preview.setAttribute("data-preview-preset", "default");
	scheme.checked = siteDark;
	applyScheme(figure);
	syncView(figure);
};

// The controls are drawn hidden, with no transition, until they show what
// the preview shows. Their style is computed once, before any is ready, so
// the state just set is where they start, not a change to animate
// (style.css).
const figures = [...document.querySelectorAll("[data-explorer]")];
for (const figure of figures) initialise(figure);
document.documentElement.getBoundingClientRect();
for (const figure of figures) if (states.has(figure)) figure.setAttribute("data-explorer-ready", "");

document.addEventListener("change", (event) => {
	const target = event.target;
	if (!(target instanceof Element)) return;
	const figure = target.closest("[data-explorer]");
	if (!figure || !states.has(figure)) return;
	if (target.matches("[data-explorer-scheme]")) applyScheme(figure);
	else if (target.matches("[data-explorer-preset]")) void choosePreset(figure);
	else if (target.matches("[data-explorer-view] input")) syncView(figure);
});

// A page taken back from the history cache keeps its controls and its
// previews as they were left; whatever a browser restored, the preview is
// made to agree with the controls again.
window.addEventListener("pageshow", (event) => {
	if (!event.persisted) return;
	for (const figure of document.querySelectorAll("[data-explorer]")) {
		const state = states.get(figure);
		const { preset } = partsOf(figure);
		if (!state || !(preset instanceof HTMLSelectElement)) continue;
		applyScheme(figure);
		if (preset.value !== state.preset) void choosePreset(figure);
		syncView(figure);
	}
});

// The scheme switch shows its name above its icons while it is hovered or
// has keyboard focus (style.css). Escape hides the name without moving the
// pointer or the focus (WCAG 1.4.13); the next hover or focus that comes
// from outside the switch shows it again. Hiding the name can itself move
// the pointer out from over it, so leaving is not what brings it back.
const hintHost = ".docs-explorer-scheme";
const dismissed = "data-explorer-hint-dismissed";
document.addEventListener("keydown", (event) => {
	if (event.key !== "Escape") return;
	for (const host of document.querySelectorAll(`${hintHost}:is(:hover, :focus-within)`)) host.setAttribute(dismissed, "");
});
/** @param {Event} event */
const arrive = (event) => {
	const host = event.target instanceof Element ? event.target.closest(hintHost) : null;
	const from = /** @type {FocusEvent | PointerEvent} */ (event).relatedTarget;
	if (!host || (from instanceof Node && host.contains(from))) return;
	host.removeAttribute(dismissed);
};
document.addEventListener("pointerover", arrive);
document.addEventListener("focusin", arrive);

// The copy button hands over the code panel's text: the snippet's own
// bytes, the same the preview renders, with nothing of the toolbar and
// nothing of the preset or scheme chosen for the preview. Its name stays
// "Copy code"; the status region says the outcome, and the visible word
// says it for two seconds, counted again from the latest click.
/** @type {WeakMap<Element, number>} */
const resets = new WeakMap();
document.addEventListener("click", async (event) => {
	const button = event.target instanceof Element ? event.target.closest("[data-explorer-copy]") : null;
	if (!(button instanceof HTMLButtonElement)) return;
	const code = button.closest("[data-explorer]")?.querySelector(":scope > .docs-demo-source code");
	if (!code?.textContent) return;
	const label = button.querySelector("[data-explorer-copy-label]");
	/** @param {string} word */
	const show = (word) => {
		if (!label) return;
		label.textContent = word;
		clearTimeout(resets.get(button));
		resets.set(
			button,
			setTimeout(() => {
				label.textContent = "Copy";
			}, 2000),
		);
	};
	try {
		await navigator.clipboard.writeText(code.textContent);
		show("Copied");
		announce("Code copied to clipboard.");
	} catch {
		show("Not copied");
		announce("Code could not be copied.");
	}
});
