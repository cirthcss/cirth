// Demo explorer (docs/demo-explorer-design.md): enhancements only. The
// view switch is radios that style.css follows with :has(), so a reader
// without this script still sees the example and its code. This adds the
// example's own colour scheme and the copy button, one delegated listener
// each; nothing of it reaches Cirth, which ships CSS only.

const copyStatus = document.querySelector("[data-copy-status]");

/** @param {string} message */
const announce = (message) => {
	if (!copyStatus) return;
	copyStatus.textContent = "";
	requestAnimationFrame(() => {
		copyStatus.textContent = message;
	});
};

// Light and Dark set data-theme on the preview, so Cirth's scheme block
// re-derives every token inside it; Auto removes it and the preview follows
// the site. Nothing is stored and the page's own scheme is left alone.
/** @param {HTMLInputElement} input */
const applyScheme = (input) => {
	const preview = input.closest("[data-explorer]")?.querySelector(":scope > .docs-demo-preview");
	if (!(preview instanceof HTMLElement)) return;
	if (input.value === "light" || input.value === "dark") preview.setAttribute("data-theme", input.value);
	else preview.removeAttribute("data-theme");
};

document.addEventListener("change", (event) => {
	const input = event.target;
	if (input instanceof HTMLInputElement && input.matches("[data-explorer-scheme] input")) applyScheme(input);
});

// A page restored from history keeps its checked radios: match them.
const restore = () => {
	for (const input of document.querySelectorAll("[data-explorer-scheme] input:checked")) {
		if (input instanceof HTMLInputElement) applyScheme(input);
	}
};
restore();
window.addEventListener("pageshow", restore);

// The copy button hands over the code panel's text: the snippet's own
// bytes, the same the preview renders, with nothing of the toolbar.
document.addEventListener("click", async (event) => {
	const button = event.target instanceof Element ? event.target.closest("[data-explorer-copy]") : null;
	if (!(button instanceof HTMLButtonElement)) return;
	const code = button.closest("[data-explorer]")?.querySelector(":scope > .docs-demo-source code");
	if (!code?.textContent) return;
	const label = button.querySelector("[data-explorer-copy-label]");
	try {
		await navigator.clipboard.writeText(code.textContent);
		if (label) {
			label.textContent = "Copied";
			setTimeout(() => {
				label.textContent = "Copy";
			}, 2000);
		}
		announce("Code copied to clipboard.");
	} catch {
		if (label) {
			label.textContent = "Not copied";
			setTimeout(() => {
				label.textContent = "Copy";
			}, 2000);
		}
		announce("Code could not be copied.");
	}
});
