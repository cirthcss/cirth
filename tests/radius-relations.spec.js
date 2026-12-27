const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { listPresetNames } = require("../scripts/lib/presets");
const { setContent } = require("./helpers/render");

// specs/radius-relations.md: two radii from one knob, assigned by kind.
// Something operated takes the control radius, something that holds
// content takes the container radius, a checkbox or a key cap stays a
// small mark, and no box Cirth draws is rounder than the containers
// around it. Measured on the built CSS, under every shipped preset, because
// the relation is the promise and the values are each theme's own.

const projectRoot = path.join(__dirname, "..");

const builds = [
	{ file: "dist/cirth.css", name: "default", scope: "", group: 'class="group" role="group"' },
	{ file: "dist/cirth.classless.css", name: "classless", scope: "", group: 'role="group"' },
	{ file: "dist/cirth.scoped.css", name: "scoped", scope: "cirth", group: 'class="group" role="group"' },
];

const themes = ["default", ...listPresetNames()];

/** @param {string} group */
const markup = (group) => `
	<article id="card">
		<header><h3>Card</h3></header>
		<input id="text" type="text" aria-label="Text">
		<input id="search" type="search" aria-label="Search">
		<select id="select" aria-label="Select"><option>One</option></select>
		<button id="button" type="button">Button</button>
		<form id="search-group" ${group.includes("class=") ? 'class="group" ' : ""}role="search">
			<input id="grouped-search" type="search" aria-label="Query">
			<button type="submit">Go</button>
		</form>
		<div id="group" ${group}>
			<input id="grouped-text" type="text" aria-label="Value">
			<button type="button">Save</button>
		</div>
		<pre id="pre"><code>code</code></pre>
		<progress id="progress" value="40" max="100"></progress>
		<p><kbd id="kbd">K</kbd></p>
		<label><input id="checkbox" type="checkbox"> Check</label>
		<label><input id="radio" type="radio" name="r"> Radio</label>
	</article>
	<dialog id="dialog" open><article id="dialog-article"><p>Dialog</p></article></dialog>
	<div id="popover" popover>Popover</div>
`;

/** @param {import("@playwright/test").Page} page */
const measure = (page) =>
	page.evaluate(() => {
		// The popover is opened last: showing a dialog hides open popovers.
		/** @type {HTMLElement} */ (document.getElementById("popover")).showPopover();
		/** @param {string} id */
		const corners = (id) => {
			const style = getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
			return [
				style.borderStartStartRadius,
				style.borderStartEndRadius,
				style.borderEndStartRadius,
				style.borderEndEndRadius,
			].map((value) => Number.parseFloat(value));
		};
		/** @param {string} id */
		const radius = (id) => Math.max(...corners(id));
		const ids = [
			"card", "text", "search", "select", "button", "search-group",
			"group", "pre", "progress", "kbd", "checkbox",
			"dialog-article", "popover",
		];
		// A checkbox's box is its target and is not drawn: the mark sits
		// inside a transparent band (specs/choice-marks.md), so the corner a
		// reader sees is the box's less that band, which CSS clamps at zero.
		/** @param {string} id */
		const drawn = (id) =>
			id === "checkbox"
				? Math.max(
						0,
						radius(id) -
							Number.parseFloat(
								getComputedStyle(/** @type {Element} */ (document.getElementById(id)))
									.borderTopWidth,
							),
					)
				: radius(id);
		return {
			radii: Object.fromEntries(ids.map((id) => [id, drawn(id)])),
			groupedSearch: corners("grouped-search"),
			groupedText: corners("grouped-text"),
			radio: getComputedStyle(
				/** @type {Element} */ (document.getElementById("radio")),
			).borderRadius,
			searchIcon: getComputedStyle(
				/** @type {Element} */ (document.getElementById("search")),
			).backgroundImage,
			small: Number.parseFloat(
				getComputedStyle(
					/** @type {Element} */ (document.getElementById("card")),
				).getPropertyValue("--cirth-radius-sm"),
			) * 16,
		};
	});

for (const build of builds) {
	for (const theme of themes) {
		for (const colorScheme of /** @type {const} */ (["light", "dark"])) {
			test(`every box takes its kind's radius and none is rounder than a container (${build.name} build, ${theme}, ${colorScheme})`, async ({
				page,
			}) => {
				const stylesheet = path.join(projectRoot, build.file);
				if (!fs.existsSync(stylesheet)) {
					throw new Error(`radius-relations.spec: ${build.file} not found: run \`npm run build\` first.`);
				}
				await page.emulateMedia({ colorScheme });
				const content = markup(build.group);
				await setContent(page, build.scope ? `<div class="${build.scope}">${content}</div>` : content);
				await page.addStyleTag({ path: stylesheet });
				if (theme !== "default") {
					await page.addStyleTag({ path: path.join(projectRoot, `dist/presets/${theme}.css`) });
				}

				const { radii, groupedSearch, groupedText, radio, searchIcon, small } = await measure(page);
				const control = radii.text;
				const container = radii.card;

				// The pair: in default and metro the container is one and a half
				// controls (zero and zero when square). Material decouples fields
				// (4px), cards (12px), pill buttons and 28px dialogs through the
				// dedicated core tokens (specs/material-fidelity.md).
				expect(control).toBeGreaterThanOrEqual(0);
				if (theme === "material") {
					expect(control).toBe(4);
					expect(container).toBe(12);
				} else {
					expect(container).toBeCloseTo(control * 1.5, 1);
				}

				// Operated fields and groups take the control radius, search included.
				for (const id of ["search", "select", "search-group", "group", "progress"]) {
					expect(radii[id], `${id} takes the control radius`).toBe(control);
				}
				if (theme === "material") {
					expect(radii.button, "material standalone button is a pill").toBeGreaterThanOrEqual(100);
				} else {
					expect(radii.button, "button takes the control radius").toBe(control);
				}
				expect(groupedSearch).toEqual(groupedText);

				// Holding content: code blocks take the container radius; popovers
				// take --cirth-popover-border-radius (container by default, 4px in
				// material); dialogs take --cirth-modal-border-radius (container by
				// default, 28px in material).
				expect(radii.pre, "pre takes the container radius").toBe(container);
				if (theme === "material") {
					expect(radii.popover, "material popover takes 4px").toBe(4);
					expect(radii["dialog-article"], "material dialog takes 28px").toBe(28);
				} else {
					expect(radii.popover, "popover takes the container radius").toBe(container);
					expect(radii["dialog-article"], "dialog takes the container radius").toBe(container);
				}

				// Small marks stay small: kbd takes the derived corner; a checkbox
				// takes it too unless a preset sets the checkbox's own, smaller one
				// (Material's 2px, specs/application-presets.md).
				expect(radii.kbd, "kbd stays a small mark").toBe(Math.min(control, small));
				expect(radii.checkbox, "checkbox stays a small mark").toBeLessThanOrEqual(Math.min(control, small));
				if (theme !== "material") expect(radii.checkbox, "checkbox takes the derived corner").toBe(Math.min(control, small));

				// No field, group, popover, code block or small mark is rounder
				// than a card container. Standalone pill buttons and dialogs are
				// explicitly decoupled when a preset overrides their own tokens.
				for (const [id, value] of Object.entries(radii)) {
					if (theme === "material" && (id === "button" || id === "dialog-article")) continue;
					expect(value, `${id} is not rounder than a container`).toBeLessThanOrEqual(container);
				}
				expect(radio).toBe("50%");

				// What says "search" is the icon, not the corners.
				expect(searchIcon).toMatch(/^url\(/);
			});
		}
	}
}
