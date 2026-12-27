const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// Application layout (specs/application-layout.md): where the flow applies,
// the space a div and a card take among blocks, options in a row (D7), the
// filter form, and the width of containers, running text and fields. Every
// distance is read between rendered boxes, against the token that names it.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) {
		throw new Error(`application-layout.spec: dist/${file} not found: run \`npm run build\` first.`);
	}
	return fs.readFileSync(stylesheet, "utf8");
};

const builds = /** @type {const} */ ([
	["default", read("cirth.css"), { classes: true, scoped: false }],
	["classless", read("cirth.classless.css"), { classes: false, scoped: false }],
	["scoped", read("cirth.scoped.css"), { classes: true, scoped: true }],
	["classless scoped", read("cirth.classless.scoped.css"), { classes: false, scoped: true }],
]);
const unscoped = builds.filter(([, , o]) => !o.scoped);

/**
 * A page whose body holds `markup`, or a `.cirth` root in a scoped build.
 * @param {import("@playwright/test").Page} page
 * @param {string} css
 * @param {{ scoped: boolean }} options
 * @param {string} markup
 * @param {{ dir?: string, head?: string }} [extra]
 */
const render = (page, css, { scoped }, markup, { dir = "ltr", head = "" } = {}) =>
	setContent(
		page,
		`<html lang="en" dir="${dir}"><head><title>Layout</title><style>${css}</style>${scoped ? "<style>body { margin: 0; }</style>" : ""}${head}</head><body>${scoped ? `<div class="cirth">${markup}</div>` : markup}</body></html>`,
	);

/**
 * Boxes by id, read in the page.
 * @param {import("@playwright/test").Page} page
 * @param {string[]} ids
 */
const boxes = (page, ids) =>
	page.evaluate((list) => Object.fromEntries(list.map((id) => {
		const element = document.getElementById(id);
		if (!element) throw new Error(`missing #${id}`);
		const r = element.getBoundingClientRect();
		return [id, { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height }];
	})), ids);

/**
 * The gaps between consecutive boxes, in order.
 * @param {import("@playwright/test").Page} page
 * @param {string[]} ids
 */
const gaps = async (page, ids) => {
	const b = await boxes(page, ids);
	return ids.slice(1).map((id, index) => b[id].top - b[ids[index]].bottom);
};

/**
 * A length token, resolved next to an element, as the flow reads it.
 * @param {import("@playwright/test").Page} page
 * @param {string} id
 * @param {string} expression
 */
const length = (page, id, expression) =>
	page.evaluate(({ target, value }) => {
		const element = document.getElementById(target);
		if (!element) throw new Error(`missing #${target}`);
		const probe = document.createElement("div");
		probe.style.cssText = `display:block;position:absolute;width:${value}`;
		element.append(probe);
		const width = probe.getBoundingClientRect().width;
		probe.remove();
		return width;
	}, { target: id, value: expression });

const card = (/** @type {boolean} */ classes, /** @type {string} */ id) =>
	classes ? `<div class="card" id="${id}"><p>Three checks failed on staging.</p></div>` : `<article id="${id}"><p>Three checks failed on staging.</p></article>`;

// ---------------------------------------------------------------------------
// The flow only in block containers; text relations in every parent
// ---------------------------------------------------------------------------

for (const [build, css, options] of unscoped) {
	test(`${build}: an author's row built from a div keeps its controls, cards and options on one line`, async ({ page }) => {
		await page.setViewportSize({ width: 1200, height: 900 });
		await render(page, css, options, `<main>
			<div id="r1" style="display:flex;gap:8px;align-items:flex-start">
				<input id="r1a" type="search" aria-label="Find" style="width:12rem">
				<select id="r1b" aria-label="Environment" style="width:9rem"><option>Production</option></select>
				<button id="r1c" type="button">Filter</button><button id="r1d" type="button">Export</button>
			</div>
			<form><div id="r2" style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
				<label id="r2a">First name <input></label><label id="r2b">Last name <input></label>
			</div></form>
			<div style="display:flex;gap:16px;align-items:flex-start">${card(options.classes, "r5a")}${card(options.classes, "r5b")}${card(options.classes, "r5c")}</div>
			<div style="display:flex;gap:24px;align-items:flex-start">
				<label id="r6a"><input type="checkbox" checked> Active</label><label id="r6b"><input type="checkbox"> Archived</label><label id="r6c"><input type="checkbox"> Draft</label>
			</div>
			<div style="display:grid;grid-template-columns:repeat(3,1fr)">
				<label id="r7a"><input type="radio" name="g"> One</label><label id="r7b"><input type="radio" name="g"> Two</label><label id="r7c"><input type="radio" name="g"> Three</label>
			</div>
			<div id="r3" style="display:flex;justify-content:space-between;align-items:center"><h2 id="r3a">Users</h2><button id="r3b" type="button">New user</button></div>
		</main>`);
		const b = await boxes(page, ["r1a", "r1b", "r1c", "r1d", "r2a", "r2b", "r5a", "r5b", "r5c", "r6a", "r6b", "r6c", "r7a", "r7b", "r7c", "r3a", "r3b"]);
		const row = (/** @type {string[]} */ ids) => ids.map((id) => b[id].top - b[ids[0]].top);
		expect(row(["r1a", "r1b", "r1c", "r1d"]), "fields and buttons in a flex row").toEqual([0, 0, 0, 0]);
		expect(row(["r2a", "r2b"]), "two labelled fields in a grid").toEqual([0, 0]);
		expect(row(["r5a", "r5b", "r5c"]), "cards in a flex row").toEqual([0, 0, 0]);
		expect(row(["r6a", "r6b", "r6c"]), "options in a flex row (D7)").toEqual([0, 0, 0]);
		expect(row(["r7a", "r7b", "r7c"]), "options in a grid (D7)").toEqual([0, 0, 0]);
		const centre = (/** @type {string} */ id) => (b[id].top + b[id].bottom) / 2;
		expect(Math.abs(centre("r3b") - centre("r3a")), "a title and its action, centred").toBeLessThan(0.5);
	});

	test(`${build}: text keeps its relations in a div and in every other parent`, async ({ page }) => {
		await render(page, css, options, `<main>
			<article><div><h3 id="w1a">Retention</h3><p id="w1b">Logs are kept for 30 days.</p><p id="w1c">Archives are deleted after a year.</p><ul id="w1d"><li>Audit logs are kept for 7 years</li></ul></div></article>
			<header><h1 id="o1a">Reports</h1><p id="o1b">Monthly summaries.</p></header>
			<blockquote><p id="o2a">Deploys stopped failing.</p><p id="o2b">We kept it.</p></blockquote>
			<ol><li><p id="o3a">Export the data.</p><p id="o3b">Check the file.</p></li></ol>
			<details open><summary>Why?</summary><p id="o4a">A check failed.</p><p id="o4b">Fix it.</p></details>
			<table><tbody><tr><th>Note</th><td><p id="o5a">Rotated on 3 May.</p><p id="o5b">Next in August.</p></td></tr></tbody></table>
		</main>`);
		const line = await length(page, "w1b", "var(--cirth-flow-line)");
		const element = await length(page, "w1b", "var(--cirth-flow-element)");
		const close = (/** @type {number[]} */ measured, /** @type {number[]} */ expected) =>
			measured.forEach((value, index) => expect(value).toBeCloseTo(expected[index], 0));
		close(await gaps(page, ["w1a", "w1b", "w1c", "w1d"]), [line, element, element]);
		close(await gaps(page, ["o1a", "o1b"]), [line]);
		for (const pair of [["o2a", "o2b"], ["o3a", "o3b"], ["o4a", "o4b"], ["o5a", "o5b"]]) {
			close(await gaps(page, pair), [element]);
		}
	});

	test(`${build}: in a div, fields, buttons and cards take no flow space; in a block container they do`, async ({ page }) => {
		await render(page, css, options, `<main>
			<form><h2>Account</h2><div><label id="w3a">Name <input></label><label id="w3b">Email <input type="email"></label><button id="w3c" type="submit">Save</button></div></form>
			<div>${card(options.classes, "w5a")}${card(options.classes, "w5b")}</div>
			<form><label id="f1">Name <input></label><label id="f2">Email <input type="email"></label><button id="f3" type="submit">Save</button></form>
			${card(options.classes, "c1")}${card(options.classes, "c2")}
		</main>`);
		expect(await gaps(page, ["w3a", "w3b", "w3c"])).toEqual([0, 0]);
		expect(await gaps(page, ["w5a", "w5b"])).toEqual([0]);
		const element = await length(page, "f1", "var(--cirth-flow-element)");
		const group = await length(page, "f1", "var(--cirth-flow-group)");
		const [a, c] = await gaps(page, ["f1", "f2", "f3"]);
		expect(a).toBeCloseTo(element, 0);
		expect(c).toBeCloseTo(element, 0);
		expect((await gaps(page, ["c1", "c2"]))[0]).toBeCloseTo(group, 0);
	});
}

for (const [build, css, options] of builds.filter(([, , o]) => o.scoped)) {
	test(`${build}: the scope root is a block container, a div inside it is not`, async ({ page }) => {
		await render(page, css, options, `<label id="a">Name <input></label><label id="b">Email <input></label>
			<div><label id="c">Name <input></label><label id="d">Email <input></label><p id="e">Text.</p><p id="f">More text.</p></div>`);
		const element = await length(page, "a", "var(--cirth-flow-element)");
		expect((await gaps(page, ["a", "b"]))[0]).toBeCloseTo(element, 0);
		expect(await gaps(page, ["c", "d"])).toEqual([0]);
		expect((await gaps(page, ["e", "f"]))[0]).toBeCloseTo(element, 0);
	});
}

// ---------------------------------------------------------------------------
// Rhythm, divs and cards in block containers
// ---------------------------------------------------------------------------

for (const [build, css, options] of builds) {
	test(`${build}: the flow steps tighten and stay derived from the spacing`, async ({ page }) => {
		await render(page, css, options, `<main><p id="p">Text.</p></main>`);
		const steps = await Promise.all(["line", "element", "group", "section", "chapter"].map((step) => length(page, "p", `var(--cirth-flow-${step})`)));
		expect(steps).toEqual([8, 16, 24, 24, 32]);
		// Where the tokens are declared: the root, or the scope's root.
		await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector(".cirth") || document.documentElement).style.setProperty("--cirth-spacing", "20px"));
		const wider = await Promise.all(["group", "section", "chapter"].map((step) => length(page, "p", `var(--cirth-flow-${step})`)));
		expect(wider).toEqual([30, 30, 40]);
	});
}

for (const [build, css, options] of unscoped) {
	test(`${build}: the work area of an application screen is 24px apart without a stack`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		const grid = options.classes
			? `<div class="grid" id="c"><article><p>One.</p></article><article><p>Two.</p></article></div>`
			: `<div id="c"><p>The grid an application lays out.</p></div>`;
		await render(page, css, options, `<main${options.classes ? ` class="container"` : ""}>
			<header id="a"><hgroup><h1>Deployments</h1><p>Production and staging.</p></hgroup></header>
			${options.classes ? `<section class="card" id="b"><p>Recent deployments.</p></section>` : `<article id="b"><p>Recent deployments.</p></article>`}
			${grid}
		</main>`);
		const [first, second] = await gaps(page, ["a", "b", "c"]);
		expect(first).toBeCloseTo(24, 0);
		expect(second).toBeCloseTo(24, 0);
	});

	test(`${build}: in a block container a div is an element away from a block, two divs touch, a card is a group away`, async ({ page }) => {
		await render(page, css, options, `<main>
			<article><p id="a">Text.</p><div id="b">One.</div><div id="c">Two.</div><p id="d">Text.</p></article>
			<p id="e">Before the card.</p>${card(options.classes, "f")}<div id="g">After the card.</div>
		</main>`);
		const element = await length(page, "a", "var(--cirth-flow-element)");
		const group = await length(page, "a", "var(--cirth-flow-group)");
		const [ab, bc, cd] = await gaps(page, ["a", "b", "c", "d"]);
		expect(ab).toBeCloseTo(element, 0);
		expect(bc).toBe(0);
		expect(cd).toBeCloseTo(element, 0);
		const [ef, fg] = await gaps(page, ["e", "f", "g"]);
		expect(ef).toBeCloseTo(group, 0);
		expect(fg).toBeCloseTo(group, 0);
	});

	test(`${build}: in a block container a div is a block for whatever follows it: a heading, a button, a fieldset, a section`, async ({ page }) => {
		// specs/application-layout.md, question 2: what follows a div. One
		// div per field stays tight (div + div is 0).
		await render(page, css, options, `<main>
			<form id="f1"><div id="w1"><label for="n">Name</label><input id="n"></div><div id="w2"><label for="m">Email</label><input id="m"></div><button id="save" type="submit">Save</button></form>
			<article><div id="d1">Intro in a wrapper.</div><h2 id="h2">Billing</h2><div id="d2">More.</div><h3 id="h3">Invoices</h3></article>
			<form id="f2"><div id="d3">Fields.</div><fieldset id="fs"><legend>Plan</legend><label><input type="radio" name="p"> Free</label></fieldset></form>
			<article><div id="d4">Lead.</div><section id="s"><h2>Details</h2></section></article>
			<div style="display:flex;gap:8px" id="row"><div id="r1">A</div><button id="rb" type="button">B</button></div>
		</main>`);
		const element = await length(page, "w1", "var(--cirth-flow-element)");
		const group = await length(page, "w1", "var(--cirth-flow-group)");
		const section = await length(page, "w1", "var(--cirth-flow-section)");
		const [w12, wsave] = await gaps(page, ["w1", "w2", "save"]);
		expect(w12, "two field wrappers touch").toBe(0);
		expect(wsave, "the submit button stands off the last wrapper").toBeCloseTo(element, 0);
		const [dh2] = await gaps(page, ["d1", "h2"]);
		expect(dh2).toBeCloseTo(section, 0);
		const [dh3] = await gaps(page, ["d2", "h3"]);
		expect(dh3).toBeCloseTo(group, 0);
		const [dfs] = await gaps(page, ["d3", "fs"]);
		expect(dfs).toBeCloseTo(group, 0);
		const [ds] = await gaps(page, ["d4", "s"]);
		expect(ds).toBeCloseTo(section, 0);
		// In an author's row nothing changes: the button keeps the line.
		const b = await boxes(page, ["r1", "rb"]);
		expect(Math.abs(b.rb.top - b.r1.top)).toBeLessThan(12);
		expect(await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.getElementById("rb"))).marginTop)).toBe("0px");
	});

	test(`${build}: a block container an author turns into a grid keeps the div relation (the documented limit)`, async ({ page }) => {
		await render(page, css, options, `<main><form style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
			<label id="a">Name <input></label><div id="b"><label for="x">Email</label><input id="x"></div>
		</form></main>`);
		const element = await length(page, "a", "var(--cirth-flow-element)");
		const b = await boxes(page, ["a", "b"]);
		expect(b.b.top - b.a.top).toBeCloseTo(element, 0);
	});

	test(`${build}: options in a column keep their spacing, and the last one adds its margin at a fieldset's end`, async ({ page }) => {
		await render(page, css, options, `<main><fieldset id="fs"><legend>Notify me</legend>
			<label id="a"><input type="checkbox"> Releases</label><label id="b"><input type="checkbox"> Advisories</label><label id="c"><input type="checkbox"> Events</label>
		</fieldset><p id="p">After.</p></main>`);
		const margin = await page.evaluate(() => Number.parseFloat(getComputedStyle(/** @type {Element} */ (document.getElementById("a"))).marginBottom));
		const expected = await length(page, "a", "max(0px, calc(var(--cirth-flow-line) - (1.5rem - 1lh)))");
		expect(margin).toBeCloseTo(expected, 1);
		expect(margin).toBeGreaterThan(0);
		const [ab, bc] = await gaps(page, ["a", "b", "c"]);
		expect(ab).toBeCloseTo(margin, 1);
		expect(bc).toBeCloseTo(margin, 1);
		const end = await page.evaluate(() => {
			const fieldset = /** @type {Element} */ (document.getElementById("fs"));
			const style = getComputedStyle(fieldset);
			return fieldset.getBoundingClientRect().bottom - Number.parseFloat(style.paddingBottom) - Number.parseFloat(style.borderBottomWidth) - /** @type {Element} */ (document.getElementById("c")).getBoundingClientRect().bottom;
		});
		expect(end).toBeCloseTo(margin, 1);
	});
}

for (const [build, css, options] of unscoped) {
	test(`${build}: a search landmark is a block; a hidden div or a closed popover moves nothing; a div after a fieldset is a group away`, async ({ page }) => {
		await render(page, css, options, `<main>
			<article><search id="s"><form><input type="search" aria-label="Find"></form></search><table id="t"><tbody><tr><td>One</td></tr></tbody></table></article>
			<form><div hidden>Errors</div><label id="l">Name <input></label></form>
			<article id="c"><div hidden>Slot</div><p id="cp">First.</p></article>
			<form><fieldset id="fs"><legend>Plan</legend><label><input type="radio" name="p"> Team</label></fieldset><div id="after">Notes</div></form>
			<p id="before">Text.</p><div popover="manual" id="pop">Popover</div>
			<span id="lone"></span><div popover="manual" id="pop2">Popover</div>
		</main>`);
		const element = await length(page, "t", "var(--cirth-flow-element)");
		const group = await length(page, "t", "var(--cirth-flow-group)");
		expect((await gaps(page, ["s", "t"]))[0]).toBeCloseTo(element, 0);
		const margins = await page.evaluate(() => ["l", "cp"].map((id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id))).marginTop));
		expect(margins).toEqual(["0px", "0px"]);
		expect((await gaps(page, ["fs", "after"]))[0]).toBeCloseTo(group, 0);
		const popovers = await page.evaluate(() => ["pop", "pop2"].map((id) => {
			const popover = /** @type {HTMLElement} */ (document.getElementById(id));
			popover.showPopover();
			const top = popover.getBoundingClientRect().top;
			popover.hidePopover();
			return top;
		}));
		expect(popovers[0], "an open manual popover stays where the browser centres it").toBeCloseTo(popovers[1], 0);
	});

	test(`${build}: a shadow tree's top level stacks as a body's does`, async ({ page }) => {
		await render(page, css, options, `<div id="host"></div>`);
		const m = await page.evaluate((sheet) => {
			const root = /** @type {Element} */ (document.getElementById("host")).attachShadow({ mode: "open" });
			root.innerHTML = `<style>${sheet}</style><h2 id="h">Title</h2><p id="a">One.</p><p id="b">Two.</p><label id="c">Name <input></label><label id="d">Email <input></label>`;
			const box = (/** @type {string} */ id) => /** @type {Element} */ (root.getElementById(id)).getBoundingClientRect();
			const probe = document.createElement("div");
			probe.style.cssText = "position:absolute;width:var(--cirth-flow-element)";
			root.append(probe);
			const line = document.createElement("div");
			line.style.cssText = "position:absolute;width:var(--cirth-flow-line)";
			root.append(line);
			return { headingToText: box("a").top - box("h").bottom, text: box("b").top - box("a").bottom, fields: box("d").top - box("c").bottom, element: probe.getBoundingClientRect().width, line: line.getBoundingClientRect().width };
		}, css);
		expect(m.element).toBeGreaterThan(0);
		expect(m.headingToText).toBeCloseTo(m.line, 0);
		expect(m.text).toBeCloseTo(m.element, 0);
		expect(m.fields).toBeCloseTo(m.element, 0);
	});
}

test("default: a container's children stack as a block container's", async ({ page }) => {
	await render(page, builds[0][1], { scoped: false }, `<div class="container"><p id="a">Text.</p><form id="b"><label>Name <input></label></form><div class="card" id="c"><p>One.</p></div><div class="card" id="d"><p>Two.</p></div></div>`);
	const element = await length(page, "a", "var(--cirth-flow-element)");
	const group = await length(page, "a", "var(--cirth-flow-group)");
	const [ab, bc, cd] = await gaps(page, ["a", "b", "c", "d"]);
	expect(ab).toBeCloseTo(element, 0);
	expect(bc).toBeCloseTo(group, 0);
	expect(cd).toBeCloseTo(group, 0);
});

// ---------------------------------------------------------------------------
// The filter form
// ---------------------------------------------------------------------------

const filters = (/** @type {string} */ wrapper = "search", /** @type {string} */ owner = "Owner") => {
	const [open, close] = wrapper === "search" ? ["<search>", "</search>"] : [`<div role="search">`, "</div>"];
	return `${open}<form id="form" method="get">
		<input type="search" id="q" name="q" aria-label="Find a service" placeholder="Find a service">
		<select id="env" name="env" aria-label="Environment"><option>All environments</option><option selected>Production</option></select>
		<label id="owner">${owner} <select id="owner-field" name="owner"><option>Anyone</option><option>Platform team</option></select></label>
		<button id="go" type="submit">Filter</button>
	</form>${close}`;
};

const filterBoxes = (/** @type {import("@playwright/test").Page} */ page) => boxes(page, ["form", "q", "env", "owner", "owner-field", "go"]);

for (const [build, css, options] of unscoped) {
	const main = (/** @type {string} */ content) => `<main${options.classes ? ` class="container"` : ""}>${content}</main>`;

	test(`${build}: a form in a search landmark is a row of its controls, on one bottom edge`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await render(page, css, options, main(filters()));
		const b = await filterBoxes(page);
		for (const id of ["q", "env", "owner-field", "go"]) expect(Math.abs(b[id].bottom - b.go.bottom), `${id} on the line's bottom edge`).toBeLessThan(0.5);
		expect(b.env.left - b.q.right).toBeCloseTo(8, 0);
		expect(b.owner.left - b.env.right).toBeCloseTo(8, 0);
		expect(b.go.left - b.owner.right).toBeCloseTo(8, 0);
		// The search field takes the free space up to its 40rem measure; the
		// others keep their width.
		expect(b.q.width).toBeGreaterThan(192);
		expect(b.q.width).toBeLessThanOrEqual(640.5);
		expect(b.go.right).toBeLessThanOrEqual(b.form.right + 0.5);
		expect(b.env.width).toBeLessThan(260);
		expect(b.go.width).toBeLessThan(140);
		const margins = await page.evaluate(() => [...document.querySelectorAll("#form > *")].map((e) => getComputedStyle(e).marginBlockStart + " " + getComputedStyle(e).marginBlockEnd));
		expect(new Set(margins)).toEqual(new Set(["0px 0px"]));
	});

	for (const dir of ["ltr", "rtl"]) {
		test(`${build} (${dir}): under 48rem the search field takes a line, the other fields fill the next ones`, async ({ page }) => {
			await page.setViewportSize({ width: 390, height: 900 });
			await render(page, css, options, main(filters()), { dir });
			const b = await filterBoxes(page);
			expect(b.q.width).toBeCloseTo(b.form.width, 0);
			expect(b.env.top).toBeGreaterThan(b.q.bottom);
			// Every line holding a field reaches both edges of the form.
			const fields = [b.env, b.owner].sort((x, y) => x.top - y.top || x.left - y.left);
			const lines = new Map();
			for (const r of fields) lines.set(Math.round(r.bottom), [...(lines.get(Math.round(r.bottom)) || []), r]);
			for (const line of lines.values()) {
				const left = Math.min(...line.map((/** @type {DOMRect} */ r) => r.left));
				const right = Math.max(...line.map((/** @type {DOMRect} */ r) => r.right));
				const goOnLine = Math.abs(b.go.bottom - line[0].bottom) < 0.5;
				const extent = goOnLine ? [Math.min(left, b.go.left), Math.max(right, b.go.right)] : [left, right];
				expect(extent[0]).toBeCloseTo(b.form.left, 0);
				expect(extent[1]).toBeCloseTo(b.form.right, 0);
			}
			expect(b.go.width, "a button keeps its own width").toBeLessThan(140);
		});
	}

	test(`${build}: at 320px with long labels the filter form wraps without overflow, both directions`, async ({ browser }) => {
		for (const dir of ["ltr", "rtl"]) {
			const context = await browser.newContext({ viewport: { width: 320, height: 900 } });
			const page = await context.newPage();
			await render(page, css, options, main(filters("search", "Owner of the deployment, including archived teams")), { dir });
			const b = await filterBoxes(page);
			for (const id of ["q", "env", "owner", "go"]) {
				expect(b[id].left, `${id} inside the form (${dir})`).toBeGreaterThanOrEqual(b.form.left - 0.5);
				expect(b[id].right, `${id} inside the form (${dir})`).toBeLessThanOrEqual(b.form.right + 0.5);
			}
			expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
			await context.close();
		}
	});

	test(`${build}: an element with the search role that holds a form is a landmark, not a joined group`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		const groupClass = build.includes("classless") ? "" : ' class="group"';
		await render(page, css, options, main(`${filters("role")}<form${groupClass} role="search" id="bar"><input type="search" aria-label="Search" id="s1"><button id="s2" type="submit">Search</button></form>`));
		const radius = await page.evaluate(() => {
			const corner = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id))).borderStartStartRadius;
			return { env: corner("env"), go: corner("go"), q: corner("q"), joined: corner("s2") };
		});
		expect(radius.env).not.toBe("0px");
		expect(radius.go).not.toBe("0px");
		expect(radius.joined, "a form with the search role stays a group").toBe("0px");
		// A field reached by keyboard draws its own ring, not the group's.
		await page.locator("#q").focus();
		await page.keyboard.press("Tab");
		const ring = await page.evaluate(() => {
			const active = /** @type {Element} */ (document.activeElement);
			const style = getComputedStyle(active);
			return { id: active.id, style: style.outlineStyle, width: Number.parseFloat(style.outlineWidth) };
		});
		expect(ring.id).toBe("env");
		expect(ring.style).not.toBe("none");
		expect(ring.width).toBeGreaterThan(0);
		const b = await filterBoxes(page);
		expect(Math.abs(b.env.bottom - b.go.bottom)).toBeLessThan(0.5);
		expect(b.go.width).toBeLessThan(140);
	});
}

test("default: in the filter form a hidden label does not lower its field, and a segmented choice is as wide as its options", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 900 });
	await render(page, builds[0][1], { scoped: false }, `<main class="container"><search><form id="form" method="get">
		<label for="q" class="sr-only">Find a service</label><input type="search" id="q" name="q">
		<label for="env" class="sr-only">Environment</label><select id="env" name="env"><option>Production</option></select>
		<fieldset class="segmented" id="status"><legend class="sr-only">Status</legend><label><input type="radio" name="s" checked> All</label><label><input type="radio" name="s"> Live</label><label><input type="radio" name="s"> Failed</label></fieldset>
		<button type="submit" id="go" class="secondary">Filter</button>
	</form></search></main>`);
	const b = await boxes(page, ["form", "q", "env", "status", "go"]);
	const margins = await page.evaluate(() => ["q", "env"].map((id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id))).marginTop));
	expect(margins).toEqual(["0px", "0px"]);
	expect(Math.abs(b.q.bottom - (b.q.top + b.q.height))).toBeLessThan(0.5);
	// The select and the choice share the line after the search field.
	expect(Math.abs(b.env.bottom - b.status.bottom)).toBeLessThan(0.5);
	expect(b.env.top).toBeGreaterThan(b.q.bottom);
	const width = await page.evaluate(() => {
		const options = [.../** @type {Element} */ (document.getElementById("status")).querySelectorAll("label")];
		return options.reduce((sum, option) => sum + option.getBoundingClientRect().width, 0);
	});
	expect(b.status.width).toBeLessThanOrEqual(width + 8);
});

test("default: in a toolbar the search grows beside the other groups, 16px apart, and a wrapped group starts its line", async ({ browser }) => {
	const css = builds[0][1];
	const markup = `<main class="container"><div class="toolbar" id="bar">
		<search id="search"><form method="get"><input type="search" aria-label="Find a service"><select aria-label="Environment"><option>Production</option></select><button type="submit" class="secondary">Filter</button></form></search>
		<button type="button" class="secondary" id="menu" popovertarget="actions-menu">Actions</button><div popover id="actions-menu"><p>Retry the selected deployments.</p></div>
	</div>
	<header class="toolbar" id="page-bar"><hgroup id="title"><h1>Deployments</h1><p>Production and staging, last seven days.</p></hgroup><div class="actions" id="actions"><button type="button" class="secondary">Export</button><button type="button">New deployment</button></div></header></main>`;
	for (const width of [1440, 390]) {
		const context = await browser.newContext({ viewport: { width, height: 900 } });
		const page = await context.newPage();
		await render(page, css, { scoped: false }, markup);
		const b = await boxes(page, ["bar", "search", "menu", "page-bar", "title", "actions"]);
		if (width === 1440) {
			expect(b.search.width).toBeGreaterThanOrEqual(384);
			expect(b.menu.left - b.search.right).toBeCloseTo(16, 0);
			expect(b.menu.right).toBeCloseTo(b.bar.right, 0);
			expect(b.actions.right).toBeCloseTo(b["page-bar"].right, 0);
		} else {
			expect(b.menu.top).toBeGreaterThanOrEqual(b.search.bottom);
			expect(b.menu.left, "a wrapped group starts its line").toBeCloseTo(b.bar.left, 0);
			expect(b.actions.top).toBeGreaterThanOrEqual(b.title.bottom);
			expect(b.actions.left).toBeCloseTo(b["page-bar"].left, 0);
		}
		await context.close();
	}
});

// ---------------------------------------------------------------------------
// Width: containers uncapped; measures for text and fields
// ---------------------------------------------------------------------------

const longText = "Deployments that fail a check on staging are held until someone with access to production promotes them or rolls them back. ".repeat(6);

for (const [build, css, options] of builds) {
	const page = (/** @type {string} */ content) => `<main${options.classes ? ` class="container"` : ""} id="main">${content}</main>`;
	const content = `<h1>Settings</h1><p id="p">${longText}</p><div id="ch" style="display:block;width:75ch;height:0"></div>
		<form><label id="field-label">Workspace name <input id="field"></label><textarea id="notes" aria-label="Notes"></textarea></form>
		<table id="t"><tbody><tr><td>Service</td><td>Version</td></tr></tbody></table>
		<ul><li id="li">${longText}</li></ul>
		<ul id="cols" style="display:grid;grid-template-columns:repeat(3,1fr)"><li>Billing</li><li>Search</li><li>Mail</li></ul>
		<details open><summary>More</summary><p id="dp">${longText}</p></details>`;

	for (const width of [1440, 1920, 2560]) {
		test(`${build} at ${width}px: the container is uncapped; text takes 75ch and forms 40rem`, async ({ page: tab }) => {
			await tab.setViewportSize({ width, height: 900 });
			await render(tab, css, options, page(content));
			const b = await boxes(tab, ["main", "p", "ch", "field", "field-label", "notes", "t", "li", "cols", "dp"]);
			const gutter = Math.min(48, Math.max(16, width * 0.04));
			expect(b.t.width, "a table takes the content track").toBeCloseTo(width - 2 * gutter, 0);
			expect(b.p.width).toBeCloseTo(b.ch.width, 0);
			// A list takes the measure on its items; one laid out as a grid
			// keeps its width.
			expect(b.li.width).toBeLessThanOrEqual(b.ch.width + 0.5);
			expect(b.cols.width).toBeCloseTo(b.t.width, 0);
			expect(b.field.width).toBeCloseTo(640, 0);
			// The field still starts the line under its label's text.
			expect(b.field.left).toBeCloseTo(b["field-label"].left, 0);
			expect(b.field.top).toBeGreaterThan(b["field-label"].top + 8);
			expect(b.notes.width).toBeCloseTo(640, 0);
			expect(b.dp.width, "text in a disclosure belongs to it").toBeGreaterThan(b.ch.width + 1);
		});
	}

	test(`${build}: the editorial cap comes back with the token alone`, async ({ page: tab }) => {
		await tab.setViewportSize({ width: 1440, height: 900 });
		await render(tab, css, options, page(content), { head: `<style>:root, .cirth { --cirth-container-max-width: 60rem; }</style>` });
		const b = await boxes(tab, ["t"]);
		expect(b.t.width).toBeCloseTo(960, 0);
	});
}

test("default: a form is one column of 40rem whose summary, rows and groups share its edges; a filter or a form holding a table keeps its width", async ({ page }) => {
	await page.setViewportSize({ width: 2560, height: 900 });
	await render(page, builds[0][1], { scoped: false }, `<main class="container"><form id="form">
		<div class="notice error" id="summary" role="alert"><p>Two fields need attention.</p></div>
		<label>Name <input id="name"></label>
		<div class="grid" style="--cirth-grid-max-columns: 1"><input id="a" aria-label="A"></div>
		<div class="row"><label class="full-line">City <input id="b"></label><label class="full-line">Postcode <input id="b2"></label></div>
		<div class="group"><input id="c" aria-label="C"><button type="button" id="go">Go</button></div>
	</form><search><form><input type="search" id="d" aria-label="D"></form></search>
	<form id="bulk"><table><tbody><tr><td><input type="checkbox" aria-label="Select"></td><td>Service</td></tr></tbody></table><input id="f" aria-label="F"></form>
	<nav><p id="e">${longText}</p></nav></main>`);
	const b = await boxes(page, ["form", "summary", "name", "a", "b2", "go", "d", "bulk", "f", "e"]);
	expect(b.form.width).toBeCloseTo(640, 0);
	// Every right edge in the stacked form is the form's.
	for (const id of ["summary", "name", "a", "b2", "go"]) expect(b[id].right, id).toBeCloseTo(b.form.right, 0);
	// A filter takes no form measure; its search field stops at its own.
	expect(b.d.width, "the search field's own measure").toBeCloseTo(640, 0);
	expect(b.bulk.width, "a form that holds a table keeps its width").toBeGreaterThan(1000);
	expect(b.f.width).toBeGreaterThan(1000);
	expect(b.e.width, "text in a nav belongs to it").toBeGreaterThan(1000);
});

test("default: beside a search the toolbar's title sits on the fields' text; a toolbar without one keeps its groups centred", async ({ page }) => {
	// specs/application-layout.md, question 3, alternative b.
	await page.setViewportSize({ width: 1440, height: 900 });
	await render(page, builds[0][1], { scoped: false }, `<main class="container">
		<header class="toolbar" id="page-bar"><hgroup id="title"><h1>Deployments</h1><p>Production and staging.</p></hgroup><div class="actions" id="actions"><button type="button">New</button></div></header>
		<section class="card"><header class="toolbar"><h2 id="card-title">Recent deployments</h2>
			<search aria-label="Filter"><form method="get"><label>Service <input type="search" id="q" name="q"></label><label>Environment <select id="env"><option>Production</option></select></label><button type="submit" class="secondary">Filter</button></form></search></header></section></main>`);
	const m = await page.evaluate(() => {
		const text = (/** @type {string} */ id) => {
			const range = document.createRange();
			range.selectNodeContents(/** @type {Node} */ (document.getElementById(id)));
			const rects = [...range.getClientRects()];
			return rects[rects.length - 1].bottom;
		};
		const box = (/** @type {string} */ id) => /** @type {Element} */ (document.getElementById(id)).getBoundingClientRect();
		const field = box("q");
		const style = getComputedStyle(/** @type {Element} */ (document.getElementById("q")));
		// The field's text box: its content box, which the text fills.
		const fieldTextBottom = field.bottom - Number.parseFloat(style.borderBottomWidth) - Number.parseFloat(style.paddingBottom);
		const page = { title: box("title"), actions: box("actions") };
		return { title: text("card-title"), fieldTextBottom, pageMiddles: [(page.title.top + page.title.bottom) / 2, (page.actions.top + page.actions.bottom) / 2] };
	});
	// The title's last line and the field's text end within a few pixels.
	expect(Math.abs(m.title - m.fieldTextBottom)).toBeLessThanOrEqual(4);
	expect(Math.abs(m.pageMiddles[0] - m.pageMiddles[1]), "the page header stays centred").toBeLessThanOrEqual(1);
});

test("default: in a wide toolbar the search field stops at 40rem and the filter keeps to the end", async ({ page }) => {
	await page.setViewportSize({ width: 2560, height: 900 });
	await render(page, builds[0][1], { scoped: false }, `<main class="container"><section class="card" id="card"><header class="toolbar" id="bar"><h2>Recent deployments</h2>
		<search aria-label="Filter"><form method="get"><label for="q" class="sr-only">Service</label><input type="search" id="q" name="q"><button type="submit" class="secondary" id="go">Filter</button></form></search></header></section></main>`);
	const b = await boxes(page, ["q", "go", "bar"]);
	expect(b.q.width).toBeCloseTo(640, 0);
	// The card's inset is 16px: the filter ends on it.
	expect(b.bar.right - b.go.right).toBeLessThanOrEqual(17);
});

test("default: a list item that holds a control is an application row and keeps the list's width; text items keep 75ch", async ({ page }) => {
	await page.setViewportSize({ width: 1920, height: 900 });
	await render(page, builds[0][1], { scoped: false }, `<main class="container"><div id="ch" style="width:75ch;height:0"></div>
		<ul><li id="text">${longText}</li></ul>
		<ul id="rows"><li id="row" style="display:flex;justify-content:space-between;align-items:center"><span>checkout-api</span><button type="button" id="act">Retry</button></li>
		<li id="row2"><span>billing-worker</span> <div class="actions"><button type="button">Retry</button></div></li></ul></main>`);
	const b = await boxes(page, ["ch", "text", "rows", "row", "row2", "act"]);
	expect(b.text.width).toBeLessThanOrEqual(b.ch.width + 0.5);
	// The item ends where the list does; its start is the list's indent.
	expect(b.row.right).toBeCloseTo(b.rows.right, 0);
	expect(b.row2.right).toBeCloseTo(b.rows.right, 0);
	expect(b.rows.right - b.act.right, "the action ends the line").toBeLessThanOrEqual(1);
});

test("tokens: the container cap leaves the DTCG dimensions for unrepresented", () => {
	for (const scheme of ["light", "dark"]) {
		const tokens = JSON.parse(read(`tokens/${scheme}.tokens.json`));
		expect(tokens["container-max-width"], scheme).toBeUndefined();
		expect(JSON.stringify(tokens.$extensions)).toContain('"container-max-width":{"css":"100%"');
	}
});
