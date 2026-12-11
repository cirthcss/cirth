const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");
const { controlHeight } = require("./helpers/density");

// A card footer of commands only (specs/native-defaults-and-api-reduction.md):
// buttons, links and forms of nothing but commands share a line from the
// inline start at their own widths, wrapping 8px apart, as a line of
// .actions does, with no class. Anything else in the footer keeps the
// normal flow, and a dialog keeps its own footer at the end.

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(__dirname, "..", "dist", file);
	if (!fs.existsSync(stylesheet)) throw new Error(`card-footer.spec: dist/${file} not found: run \`npm run build\` first.`);
	return fs.readFileSync(stylesheet, "utf8");
};

const css = read("cirth.css");

const footers = {
	buttons: `<button type="button" id="b1">Promote to production</button><button type="button" class="secondary" id="b2">View the changes</button>`,
	link: `<a href="#" id="l1">Read the release notes</a>`,
	form: `<form method="post" id="fm"><input type="hidden" name="id" value="3"><button type="submit" id="fb1">Archive</button><button type="submit" class="secondary" id="fb2">Delete</button></form><a href="#" id="fl">Cancel</a>`,
	hidden: `<template><p>never</p></template><input type="hidden" name="t" value="1"><p hidden>Hidden</p><button type="button" id="h1">Open</button><dialog><p>Closed</p></dialog>`,
	field: `<form method="post"><label for="note">Note</label><input id="note" name="note"><button type="submit">Save</button></form>`,
	prose: `<p>Updated yesterday.</p><button type="button">Open</button>`,
	meta: `<small>3 comments</small> <a href="#">Reply</a>`,
	actions: `<div class="actions"><button type="button">Open</button></div>`,
	nav: `<nav aria-label="Pages"><ul><li><a href="#">1</a></li></ul></nav>`,
};

/** @param {string} [wrap] */
const cards = (wrap = "article") =>
	Object.entries(footers)
		.map(([name, content]) => `<${wrap} ${wrap === "section" ? 'class="card" ' : ""}id="card-${name}"><p>Body.</p><footer id="f-${name}">${content}</footer></${wrap}>`)
		.join("");

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} markup
 * @param {{ dir?: string, style?: string, extra?: string }} [options]
 */
const render = (page, markup, { dir = "ltr", style = css, extra = "" } = {}) =>
	setContent(page, `<html lang="en" dir="${dir}"><head><title>Footers</title><style>${style}</style>${extra}</head><body><main class="container">${markup}</main></body></html>`);

const layouts = () => Object.fromEntries([...document.querySelectorAll("footer[id]")].map((footer) => [footer.id.replace(/^f-/, ""), getComputedStyle(footer).display]));

test("card footer: commands only are a line; text, metadata, fields and other layouts keep the flow", async ({ page }) => {
	await render(page, `<div class="grid">${cards()}</div>`);
	expect(await page.evaluate(layouts)).toEqual({ buttons: "flex", link: "flex", form: "flex", hidden: "flex", field: "block", prose: "block", meta: "block", actions: "block", nav: "block" });
});

test("card footer: .card answers like article; classless gains the article form only", async ({ page }) => {
	await render(page, cards("section"));
	expect((await page.evaluate(layouts)).buttons).toBe("flex");
	await render(page, `${cards()}<section class="card"><footer id="f-classed"><button type="button">Open</button></footer></section>`, { style: read("cirth.classless.css") });
	const classless = await page.evaluate(layouts);
	expect(classless.buttons).toBe("flex");
	expect(classless.prose).toBe("block");
	expect(classless.classed, ".card is a class: no card in the classless build").toBe("block");
});

for (const [width, dir] of /** @type {const} */ ([[1280, "ltr"], [1280, "rtl"], [320, "ltr"], [320, "rtl"]])) {
	test(`card footer (${width}px, ${dir}): from the inline start, 8px apart on both axes, in document order, as tall as a control`, async ({ browser }) => {
		const context = await browser.newContext({ viewport: { width, height: 900 } });
		const page = await context.newPage();
		await render(page, `<div class="grid">${cards()}</div>`, { dir, extra: width === 320 ? "<style>* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }</style>" : "" });
		const m = await page.evaluate(() => {
			const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
			const rtl = document.documentElement.dir === "rtl";
			const footer = box("f-buttons");
			const pad = parseFloat(getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("f-buttons"))).paddingInlineStart);
			/** @param {DOMRect} a @param {DOMRect} b */
			const apart = (a, b) => (b.top >= a.bottom - 0.5 ? b.top - a.bottom : rtl ? a.left - b.right : b.left - a.right);
			const ids = ["b1", "b2", "l1", "fb1", "fb2", "fl", "h1"];
			return {
				start: rtl ? footer.right - pad - box("b1").right : box("b1").left - footer.left - pad,
				apart: [apart(box("b1"), box("b2")), apart(box("fb1"), box("fb2")), apart(box("fm"), box("fl"))],
				heights: ids.map((id) => box(id).height),
				inside: ids.every((id) => {
					const r = box(id);
					const f = /** @type {HTMLElement} */ (document.getElementById(id)).closest("footer")?.getBoundingClientRect();
					return !!f && r.left >= f.left - 0.5 && r.right <= f.right + 0.5;
				}),
				order: box("b2").top >= box("b1").bottom - 0.5 || (rtl ? box("b1").right >= box("b2").right - 0.5 : box("b1").left <= box("b2").left + 0.5),
				margins: ["b1", "b2", "fm", "fl"].map((id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id))).marginBlockStart),
				overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
			};
		});
		expect(m.start).toBeCloseTo(0, 0);
		for (const gap of m.apart) expect(gap).toBeCloseTo(8, 0);
		for (const height of m.heights) expect(height).toBeGreaterThanOrEqual(controlHeight);
		expect(m.inside).toBe(true);
		expect(m.order, "document order from the inline start").toBe(true);
		expect(m.margins).toEqual(["0px", "0px", "0px", "0px"]);
		expect(m.overflow).toBe(0);
		await context.close();
	});
}

test("card footer: a dialog keeps its own footer at the end, its form a block, its buttons spaced as before", async ({ page }) => {
	await render(page, `<button type="button" id="open">Open</button><dialog id="dialog"><article><h2>Delete the record?</h2><p>This cannot be undone.</p>
		<footer id="dialog-footer"><button type="button" class="secondary" id="cancel">Cancel</button><form method="dialog" id="dialog-form"><button id="confirm">Delete</button></form></footer></article></dialog>`);
	await page.locator("#dialog").evaluate((dialog) => /** @type {HTMLDialogElement} */ (dialog).showModal());
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		const box = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect();
		return { justify: style("dialog-footer").justifyContent, form: style("dialog-form").display, between: box("confirm").left - box("cancel").right, end: box("dialog-footer").right - box("confirm").right, pad: parseFloat(style("dialog-footer").paddingRight) };
	});
	expect(m.justify).toBe("flex-end");
	expect(m.form).toBe("block");
	expect(m.between).toBeCloseTo(8, 0);
	expect(m.end).toBeCloseTo(m.pad, 0);
});

test("card footer: in a grid the footer still sits on the card's bottom edge", async ({ page }) => {
	await render(page, `<div class="grid"><article id="short"><p>Short.</p><footer id="short-footer"><button type="button">Open</button></footer></article><article><p>A longer body that wraps onto several lines in a narrow column, so the other card in the row grows taller than this one.</p><p>And a second paragraph.</p><footer><button type="button">Open</button></footer></article></div>`);
	const m = await page.evaluate(() => {
		const card = /** @type {HTMLElement} */ (document.getElementById("short")).getBoundingClientRect();
		const footer = /** @type {HTMLElement} */ (document.getElementById("short-footer")).getBoundingClientRect();
		return { bottom: card.bottom - footer.bottom, display: getComputedStyle(/** @type {HTMLElement} */ (document.getElementById("short-footer"))).display };
	});
	expect(m.display).toBe("flex");
	expect(Math.abs(m.bottom)).toBeLessThanOrEqual(1.5);
});

test("card footer: scoped inside .cirth only; .no-cirth keeps the browser's", async ({ page }) => {
	await render(page, `<div class="cirth"><article><footer id="f-in"><button type="button">A</button></footer></article></div><article><footer id="f-out"><button type="button">A</button></footer></article>`, { style: read("cirth.scoped.css") });
	expect(await page.evaluate(layouts)).toEqual({ in: "flex", out: "block" });
	await render(page, `<div class="no-cirth"><article><footer id="f-excluded"><button type="button">A</button></footer></article></div>`);
	expect((await page.evaluate(layouts)).excluded).toBe("block");
});

test("card footer: forced colours keep the commands' borders and the footer rule", async ({ page }) => {
	await page.emulateMedia({ forcedColors: "active" });
	await render(page, cards());
	const m = await page.evaluate(() => {
		const style = (/** @type {string} */ id) => getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		return { rule: style("f-buttons").borderTopStyle, button: [style("b1").borderTopStyle, style("b1").borderTopWidth], display: style("f-buttons").display };
	});
	expect(m.rule).toBe("solid");
	expect(m.button[0]).toBe("solid");
	expect(m.button[1]).not.toBe("0px");
	expect(m.display).toBe("flex");
});
