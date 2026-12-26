const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

const projectRoot = path.join(__dirname, "..");

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(projectRoot, file);

	if (!fs.existsSync(stylesheet)) {
		throw new Error(
			`layout.spec: ${file} not found: run \`npm run build\` first.`,
		);
	}

	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("dist/cirth.css");

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} markup
 * @param {string} [stylesheet]
 */
const render = (page, markup, stylesheet = css) =>
	setContent(page, `<style>${stylesheet}</style>${markup}`);

/**
 * @param {import("@playwright/test").Page} page
 * @param {string[]} ids
 */
const boxes = (page, ids) =>
	page.evaluate((requestedIds) => {
		/** @type {Record<string, { left: number, width: number }>} */
		const result = {};

		for (const id of requestedIds) {
			const element = document.getElementById(id);
			if (!element) {
				throw new Error(`missing #${id}`);
			}
			const rect = element.getBoundingClientRect();
			result[id] = { left: rect.left, width: rect.width };
		}

		return result;
	}, ids);

test("container content and breakout follow the named tracks", async ({
	page,
}) => {
	await render(
		page,
		`<main
			id="container"
			class="container"
			style="width: 1200px; --cirth-container-gutter: 32px; --cirth-container-max-width: 960px"
		>
			<div id="content">Content</div>
			<div id="full" class="breakout">Breakout</div>
		</main>`,
	);

	const { container, content, full } = await boxes(page, [
		"container",
		"content",
		"full",
	]);

	expect(content.width).toBe(960);
	expect(content.left - container.left).toBe(120);
	expect(full.width).toBe(container.width);
	expect(full.left).toBe(container.left);
});

test("container-fluid gives only the gutter tracks to its sides", async ({
	page,
}) => {
	await render(
		page,
		`<main
			id="container"
			class="container-fluid"
			style="width: 1200px; --cirth-container-gutter: 32px"
		>
			<div id="content">Content</div>
		</main>`,
	);

	const { container, content } = await boxes(page, ["container", "content"]);

	expect(content.width).toBe(1136);
	expect(content.left - container.left).toBe(32);
});

test("the default gutter follows a nested container, not the viewport", async ({
	page,
}) => {
	await render(
		page,
		`<aside style="width: 400px">
			<div id="container" class="container-fluid">
				<div id="content">Content</div>
			</div>
		</aside>`,
	);

	const { container, content } = await boxes(page, ["container", "content"]);

	expect(content.width).toBe(368);
	expect(content.left - container.left).toBe(16);
});

test("breakout does not leak into an unrelated grid", async ({ page }) => {
	await render(
		page,
		`<div
			id="grid"
			class="grid"
			style="width: 400px; --cirth-grid-min-column: 100px"
		>
			<div id="item" class="breakout">One</div>
			<div>Two</div>
			<div>Three</div>
		</div>`,
	);

	const { grid, item } = await boxes(page, ["grid", "item"]);

	expect(item.width).toBeLessThan(grid.width / 2);
});

test("the classless landmarks use the same content tracks and gutter token", async ({
	page,
}) => {
	await render(
		page,
		`<main
			id="container"
			style="width: 1200px; --cirth-container-gutter: 32px; --cirth-container-max-width: 960px"
		>
			<div id="content">Content</div>
		</main>`,
		read("dist/cirth.classless.css"),
	);

	const { container, content } = await boxes(page, ["container", "content"]);

	expect(content.width).toBe(960);
	expect(content.left - container.left).toBe(120);
});

test("the scoped build keeps the same layout contract inside its root", async ({
	page,
}) => {
	await render(
		page,
		`<div class="cirth">
			<main
				id="container"
				class="container"
				style="width: 1200px; --cirth-container-gutter: 32px; --cirth-container-max-width: 960px"
			>
				<div id="content">Content</div>
				<div id="full" class="breakout">Breakout</div>
			</main>
		</div>`,
		read("dist/cirth.scoped.css"),
	);

	const { container, content, full } = await boxes(page, [
		"container",
		"content",
		"full",
	]);

	expect(content.width).toBe(960);
	expect(content.left - container.left).toBe(120);
	expect(full.width).toBe(container.width);
});

// --- .grid and .row (specs/grid-and-row.md) -----------------------------

/**
 * The children of #layout, grouped by line: the width of each child, line by
 * line, rounded to the pixel.
 *
 * @param {import("@playwright/test").Page} page
 */
const lines = (page) =>
	page.evaluate(() => {
		const layout = /** @type {HTMLElement} */ (document.getElementById("layout"));
		/** @type {Map<number, number[]>} */
		const byTop = new Map();
		for (const child of layout.children) {
			const box = child.getBoundingClientRect();
			const top = Math.round(box.top);
			byTop.set(top, [...(byTop.get(top) ?? []), Math.round(box.width)]);
		}
		return [...byTop.values()];
	});

/** @param {number} count */
const cards = (count) => "<article>Card</article>".repeat(count);

// A collection of cards: columns of at least 16rem (256px), never more than
// three, aligned from row to row. Widths are the layout's own, so the
// container's gutters do not enter the numbers.
for (const [width, expected] of /** @type {const} */ ([
	[300, [[300], [300], [300], [300], [300]]],
	[600, [[292, 292], [292, 292], [292]]],
	[960, [[309, 309, 309], [309, 309]]],
	[1400, [[456, 456, 456], [456, 456]]],
])) {
	test(`grid: five cards at ${width}px, at most three columns of at least 16rem`, async ({ page }) => {
		await render(page, `<div id="layout" class="grid" style="width: ${width}px">${cards(5)}</div>`);
		expect(await lines(page)).toEqual(expected);
	});
}

test("grid: fewer cards than columns share the row", async ({ page }) => {
	await render(page, `<div id="layout" class="grid" style="width: 960px">${cards(2)}</div>`);
	expect(await lines(page)).toEqual([[472, 472]]);
});

test("grid: one grid can take a smaller minimum and more columns", async ({ page }) => {
	await render(
		page,
		`<div id="layout" class="grid" style="width: 960px; --cirth-grid-min-column: 8rem; --cirth-grid-max-columns: 6">${cards(6)}</div>`,
	);
	expect(await lines(page)).toEqual([[147, 147, 147, 147, 147, 147]]);
});

test("grid: full-line means nothing in a grid", async ({ page }) => {
	await render(
		page,
		`<div id="layout" class="grid" style="width: 960px"><article>One</article><article class="full-line">Two</article><article>Three</article></div>`,
	);
	expect(await lines(page)).toEqual([[309, 309, 309]]);
});

// Cards in a grid share the row's height, and a card with a footer closes
// on the row's bottom edge: the empty space sits above its footer, never
// below it. A card without a footer keeps the block flow; the grid's own
// align-items reaches every card (specs/card-collections-and-page-intro.md).
const unevenCards = `
	<article id="banded"><header><h3>Short</h3></header><p>One line.</p><footer><small>Updated today</small></footer></article>
	<article id="tall"><h3>A title long enough to wrap on a narrow card</h3>${"<p>A paragraph of body copy that makes this card the tallest one.</p>".repeat(3)}</article>
	<div id="panel">A cell that is not a card</div>
	<article id="flush" style="--cirth-block-spacing-horizontal: 0; --cirth-block-spacing-vertical: 0"><pre><code>npm install</code></pre><footer><small>Flush</small></footer></article>
	<article id="long"><h3>The tallest card of its row</h3>${"<p>A paragraph of body copy that makes this card the tallest one.</p>".repeat(4)}<footer><small>Closing line</small></footer></article>
	<article id="inline"><h3>Inline</h3><a id="inline-a" href="#">Details</a> <small id="inline-small">3 min read</small></article>
	<article id="skip"><h3>Skip</h3><p id="skip-body">Text.</p><template><p>Template</p></template><footer><small>After a template</small></footer></article>
	<article id="hidden-card" hidden><p>Hidden</p><footer><small>Hidden</small></footer></article>`;

/**
 * Each card's height, how far its footer ends from its inner bottom edge,
 * the space between its body and its footer, and its display.
 *
 * @param {import("@playwright/test").Page} page
 */
const cardEnds = (page) =>
	page.evaluate(() => {
		const element = (/** @type {string} */ selector) => /** @type {Element} */ (document.querySelector(selector));
		const box = (/** @type {string} */ selector) => element(selector).getBoundingClientRect();
		/** @param {string} id */
		const card = (id) => {
			const article = element(`#${id}`);
			const footer = article.querySelector(":scope > footer");
			const inner = box(`#${id}`).bottom - Number.parseFloat(getComputedStyle(article).borderBottomWidth);
			return {
				height: box(`#${id}`).height,
				display: getComputedStyle(article).display,
				footerToEdge: footer ? inner - footer.getBoundingClientRect().bottom : null,
				bodyToFooter: footer ? footer.getBoundingClientRect().top - /** @type {Element} */ (footer.previousElementSibling).getBoundingClientRect().bottom : null,
			};
		};
		return {
			banded: card("banded"),
			tall: card("tall"),
			flush: card("flush"),
			long: card("long"),
			inline: card("inline"),
			panelHeight: box("#panel").height,
			// One line: the two boxes overlap vertically and the second follows
			// the first (their tops differ with their font sizes).
			inlineSameLine: box("#inline-small").top < box("#inline-a").bottom && box("#inline-small").left >= box("#inline-a").right,
			skipFooterToEdge: card("skip").footerToEdge,
			skipBodyToFooter: box("#skip > footer").top - box("#skip-body").bottom,
			hiddenDisplay: getComputedStyle(element("#hidden-card")).display,
			spacing: Number.parseFloat(getComputedStyle(element("#banded")).paddingTop),
		};
	});

for (const [build, wrap] of /** @type {const} */ ([
	["dist/cirth.css", (/** @type {string} */ markup) => markup],
	["dist/cirth.scoped.css", (/** @type {string} */ markup) => `<div class="cirth">${markup}</div>`],
])) {
	for (const width of [960, 600, 390, 320]) {
		test(`grid (${build}): at ${width}px a card with a footer closes on its bottom edge`, async ({ page }) => {
			await render(page, wrap(`<div id="layout" class="grid" style="width: ${width}px">${unevenCards}</div>`), read(build));
			const ends = await cardEnds(page);
			for (const name of /** @type {const} */ (["banded", "flush", "long"])) {
				expect(ends[name].footerToEdge, `${name}: footer to edge`).toBeCloseTo(0, 0);
			}
			// The tallest card of its row keeps the band's distance from its
			// body; a stretched one only adds to it.
			expect(ends.long.bodyToFooter).toBeCloseTo(ends.spacing, 0);
			expect(ends.banded.bodyToFooter).toBeGreaterThanOrEqual(ends.spacing - 0.5);
			// Only a card with a footer changes how it lays out its children.
			expect(ends.banded.display).toBe("flex");
			expect([ends.tall.display, ends.inline.display]).toEqual(["block", "block"]);
			expect(ends.inlineSameLine).toBe(true);
			// An element that is never rendered before the footer does not take
			// the body's distance from it; a hidden card stays hidden.
			expect(ends.skipFooterToEdge).toBeCloseTo(0, 0);
			expect(ends.skipBodyToFooter).toBeGreaterThanOrEqual(ends.spacing - 0.5);
			expect(ends.hiddenDisplay).toBe("none");
			if (width === 960) {
				// One row of three: every cell takes the row's height, and the
				// short card's empty space sits above its footer.
				expect(ends.banded.height).toBeCloseTo(ends.tall.height, 0);
				expect(ends.panelHeight).toBeCloseTo(ends.tall.height, 0);
				expect(ends.banded.bodyToFooter).toBeGreaterThan(ends.spacing + 50);
			}
		});
	}
}

for (const [build, wrap] of /** @type {const} */ ([
	["dist/cirth.css", (/** @type {string} */ markup) => markup],
	["dist/cirth.scoped.css", (/** @type {string} */ markup) => `<div class="cirth">${markup}</div>`],
])) {
	test(`grid (${build}): align-items on the grid reaches its cards`, async ({ page }) => {
		await render(page, `<style>.grid { align-items: end; }</style>${wrap(`<div id="layout" class="grid" style="width: 960px">${unevenCards}</div>`)}`, read(build));
		const ends = await cardEnds(page);
		const bottoms = await page.evaluate(() =>
			["banded", "tall"].map((id) => /** @type {Element} */ (document.getElementById(id)).getBoundingClientRect().bottom),
		);
		// The short card keeps its own height and sits at the end of the row.
		expect(ends.banded.height).toBeLessThan(ends.tall.height - 50);
		expect(bottoms[0]).toBeCloseTo(bottoms[1], 0);
		expect(ends.banded.footerToEdge).toBeCloseTo(0, 0);
		expect(ends.banded.bodyToFooter).toBeCloseTo(ends.spacing, 0);
	});
}

test("grid: display block on a card restores the flow it had before", async ({ page }) => {
	await render(
		page,
		`<style>.grid > article { display: block; }</style><div class="grid" style="width: 960px">
			<article id="short"><h3>Short</h3><a href="#">Details</a> <small id="meta">3 min read</small><footer id="foot"><small>Closing</small></footer></article>
			<article><h3>Tall</h3>${"<p>A paragraph of body copy that makes this card the tallest one.</p>".repeat(4)}</article>
		</div>`,
	);
	const gap = await page.evaluate(
		() =>
			/** @type {Element} */ (document.getElementById("foot")).getBoundingClientRect().top -
			/** @type {Element} */ (document.getElementById("meta")).getBoundingClientRect().bottom,
	);
	const spacing = await page.evaluate(() => Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById("short"))).paddingTop));
	// The footer keeps the band's distance after inline content, as in 0.17.0.
	expect(gap).toBeGreaterThanOrEqual(spacing - 1);
	expect(gap).toBeLessThan(spacing + 8);
});

// A line of fields or controls: every child grows from 12rem (192px), all
// equally, the line always fills, and .full-line takes a line of its own.
/** @param {number} count */
const fields = (count) =>
	Array.from({ length: count }, (_, index) => `<label>Field ${index + 1}<input></label>`).join("");
const notes = `<label class="full-line">Notes<textarea></textarea></label>`;

for (const dir of /** @type {const} */ (["ltr", "rtl"])) {
	for (const [label, markup, width, expected] of /** @type {const} */ ([
		["two fields and notes, wide", fields(2) + notes, 960, [[472, 472], [960]]],
		["three fields and notes, wide", fields(3) + notes, 960, [[309, 309, 309], [960]]],
		["three fields and notes, medium", fields(3) + notes, 500, [[242, 242], [500], [500]]],
		["three fields and notes, narrow", fields(3) + notes, 300, [[300], [300], [300], [300]]],
		["seven controls, wide", fields(7), 960, [[228, 228, 228, 228], [309, 309, 309]]],
	])) {
		test(`row (${dir}): ${label} fill every line`, async ({ page }) => {
			await render(page, `<div dir="${dir}"><div id="layout" class="row" style="width: ${width}px">${markup}</div></div>`);
			expect(await lines(page)).toEqual(expected);
		});
	}
}

test("row: a line starts at the inline start, also right to left", async ({ page }) => {
	await render(
		page,
		`<div dir="rtl"><div id="layout" class="row" style="width: 960px">${fields(2)}</div></div>`,
	);
	const edges = await page.evaluate(() => {
		const layout = /** @type {HTMLElement} */ (document.getElementById("layout"));
		const first = /** @type {HTMLElement} */ (layout.firstElementChild);
		return { layout: layout.getBoundingClientRect().right, first: first.getBoundingClientRect().right };
	});
	expect(edges.first).toBeCloseTo(edges.layout, 0);
});

test("row: long content does not widen its line", async ({ page }) => {
	await render(
		page,
		`<div id="layout" class="row" style="width: 320px"><p>${"unbroken".repeat(40)}</p><p>Short</p></div>`,
	);
	const widths = await lines(page);
	for (const line of widths) {
		for (const width of line) expect(width).toBeLessThanOrEqual(320);
	}
});

// gh#152 asked for nested layouts and the documented parent to be checked:
// .full-line acts on a direct child of the .row it sits in, and on nothing
// else.
test("row: a nested row's full-line takes a line of that row only", async ({ page }) => {
	await render(
		page,
		`<div id="layout" class="row" style="width: 960px">
			<div id="cell"><div id="inner" class="row">${fields(1)}<label id="notes" class="full-line">Notes<textarea></textarea></label></div></div>
			<label>Beside<input></label>
		</div>`,
	);
	// The outer line holds the cell and its sibling, unaffected.
	expect(await lines(page)).toEqual([[472, 472]]);
	const inner = await page.evaluate(() => {
		const width = (/** @type {string} */ id) =>
			Math.round(/** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect().width);
		const fieldWidths = [.../** @type {HTMLElement} */ (document.getElementById("inner")).children]
			.slice(0, 1)
			.map((child) => Math.round(child.getBoundingClientRect().width));
		return { cell: width("cell"), notes: width("notes"), fields: fieldWidths };
	});
	// One field and the notes would share a line; the notes take their own,
	// and the field fills the line it is left on.
	expect(inner.notes).toBe(inner.cell);
	expect(inner.fields).toEqual([inner.cell]);
});

test("row: full-line means nothing on a grandchild or outside a row", async ({ page }) => {
	await render(
		page,
		`<div id="layout" class="row" style="width: 960px">
			<div><label id="grandchild" class="full-line">Notes<textarea></textarea></label></div>
			<label>Beside<input></label>
		</div>
		<p id="loose" class="full-line">Loose</p>`,
	);
	// The grandchild does not force its wrapper onto a line of its own.
	expect(await lines(page)).toEqual([[472, 472]]);
	const bases = await page.evaluate(() =>
		["grandchild", "loose"].map(
			(id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id))).flexBasis,
		),
	);
	expect(bases).toEqual(["auto", "auto"]);
});

test("grid and row are classes, so the classless builds have neither", () => {
	for (const file of ["dist/cirth.classless.css", "dist/cirth.classless.scoped.css"]) {
		const source = read(file);
		expect(source, file).not.toMatch(/\.grid\b|\.row\b|full-line/);
	}
	const scoped = read("dist/cirth.scoped.css");
	expect(scoped).toMatch(/\.row\b[\s\S]*?(?:>\s*\.full-line|&\s*>\s*\.full-line)/);
});
