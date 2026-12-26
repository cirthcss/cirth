const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

const projectRoot = path.join(__dirname, "..");
const read = (/** @type {string} */ file) =>
	fs.readFileSync(path.join(projectRoot, file), "utf8");

const css = read("dist/cirth.css");
const classlessCss = read("dist/cirth.classless.css");

// A1-06: Non-modal <dialog open> is in-flow and non-blocking; modal dialog
// uses ::backdrop so closedby="any" light-dismiss works; [open="false"] is gone.
test("A1-06: non-modal dialog stays in flow and does not block sibling clicks", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style>
		<main>
			<button id="outside" type="button">Outside action</button>
			<dialog id="nonmodal" open>
				<article><p>Non-modal panel</p></article>
			</dialog>
		</main>`,
	);

	const info = await page.evaluate(() => {
		const dialog = /** @type {HTMLDialogElement} */ (
			document.getElementById("nonmodal")
		);
		const btn = /** @type {HTMLButtonElement} */ (
			document.getElementById("outside")
		);
		const style = getComputedStyle(dialog);
		const rect = dialog.getBoundingClientRect();
		const btnRect = btn.getBoundingClientRect();
		const hit = document.elementFromPoint(
			btnRect.left + btnRect.width / 2,
			btnRect.top + btnRect.height / 2,
		);
		return {
			position: style.position,
			height: rect.height,
			innerHeight: window.innerHeight,
			hitId: hit?.id ?? "",
		};
	});

	expect(info.position).toBe("static");
	expect(info.height).toBeLessThan(info.innerHeight);
	expect(info.hitId).toBe("outside");
	expect(css).not.toContain('open="false"');
});

test("A1-06: modal dialog sizes its box to the panel and paints overlay on ::backdrop", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	await setContent(
		page,
		`<style>${css}</style>
		<dialog id="modal">
			<article>
				<header><h2>Confirm</h2></header>
				<p>Body</p>
			</article>
		</dialog>`,
	);

	const info = await page.evaluate(() => {
		const dialog = /** @type {HTMLDialogElement} */ (
			document.getElementById("modal")
		);
		dialog.showModal();
		const rect = dialog.getBoundingClientRect();
		const panelRect = /** @type {HTMLElement} */ (
			dialog.querySelector("article")
		).getBoundingClientRect();
		const backdropBg = getComputedStyle(dialog, "::backdrop").backgroundColor;
		return {
			dialogWidth: Math.round(rect.width),
			panelWidth: Math.round(panelRect.width),
			dialogHeight: Math.round(rect.height),
			innerWidth: window.innerWidth,
			backdropBg,
		};
	});

	expect(info.dialogWidth).toBeLessThan(info.innerWidth);
	expect(Math.abs(info.dialogWidth - info.panelWidth)).toBeLessThanOrEqual(2);
	expect(info.backdropBg).not.toBe("rgba(0, 0, 0, 0)");
	expect(info.backdropBg).not.toBe("transparent");
});

// A2-06: Long scrollable dialog keeps header and footer sticky inside panel.
test("A2-06: tall modal dialog scrolls body while keeping header and footer pinned", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1024, height: 500 });
	const paragraphs = Array.from(
		{ length: 25 },
		(_, i) => `<p>Paragraph ${i + 1} with enough content to force scrolling.</p>`,
	).join("");
	await setContent(
		page,
		`<style>${css}</style>
		<dialog id="tall">
			<article>
				<header id="h"><h2>Long dialog</h2></header>
				${paragraphs}
				<footer id="f"><button type="button">Done</button></footer>
			</article>
		</dialog>`,
	);

	const info = await page.evaluate(() => {
		const dialog = /** @type {HTMLDialogElement} */ (
			document.getElementById("tall")
		);
		dialog.showModal();
		const article = /** @type {HTMLElement} */ (dialog.querySelector("article"));
		const header = /** @type {HTMLElement} */ (document.getElementById("h"));
		const footer = /** @type {HTMLElement} */ (document.getElementById("f"));
		article.scrollTop = Math.floor(article.scrollHeight / 2);
		const aRect = article.getBoundingClientRect();
		const hRect = header.getBoundingClientRect();
		const fRect = footer.getBoundingClientRect();
		return {
			scrollTop: article.scrollTop,
			headerPos: getComputedStyle(header).position,
			footerPos: getComputedStyle(footer).position,
			headerTopDelta: Math.abs(hRect.top - aRect.top),
			footerBottomDelta: Math.abs(fRect.bottom - aRect.bottom),
		};
	});

	expect(info.scrollTop).toBeGreaterThan(50);
	expect(info.headerPos).toBe("sticky");
	expect(info.footerPos).toBe("sticky");
	expect(info.headerTopDelta).toBeLessThanOrEqual(2);
	expect(info.footerBottomDelta).toBeLessThanOrEqual(2);
});

// A2-01: Native <menu> inside [popover] and <menu popover>.
for (const [label, sheet] of [
	["classes", css],
	["classless", classlessCss],
]) {
	test(`A2-01 (${label}): native <menu popover> styles full-width transparent command items`, async ({
		page,
	}) => {
		await setContent(
			page,
			`<style>${sheet}</style>
			<menu id="cmd" popover>
				<li><button id="edit" type="button">Edit item</button></li>
				<li><a id="open" href="#open">Open link</a></li>
				<li><hr id="sep"></li>
				<li><button id="del" type="button" class="danger">Delete</button></li>
			</menu>`,
		);

		const info = await page.evaluate(() => {
			const menu = /** @type {HTMLElement} */ (document.getElementById("cmd"));
			menu.showPopover();
			const edit = /** @type {HTMLElement} */ (document.getElementById("edit"));
			const open = /** @type {HTMLElement} */ (document.getElementById("open"));
			const menuStyle = getComputedStyle(menu);
			const editStyle = getComputedStyle(edit);
			const openStyle = getComputedStyle(open);
			return {
				listStyle: menuStyle.listStyleType,
				menuPad: Number.parseFloat(menuStyle.paddingTop),
				editBg: editStyle.backgroundColor,
				editAlign: editStyle.textAlign,
				editHeight: edit.getBoundingClientRect().height,
				editWidth: Math.round(edit.getBoundingClientRect().width),
				liWidth: Math.round(
					/** @type {HTMLElement} */ (edit.parentElement).getBoundingClientRect()
						.width,
				),
				openDisplay: openStyle.display,
				openHeight: open.getBoundingClientRect().height,
			};
		});

		expect(info.listStyle).toBe("none");
		expect(info.menuPad).toBeLessThanOrEqual(6);
		expect(info.editBg).toBe("rgba(0, 0, 0, 0)");
		expect(["start", "left"]).toContain(info.editAlign);
		expect(info.editHeight).toBeGreaterThanOrEqual(32);
		expect(Math.abs(info.editWidth - info.liWidth)).toBeLessThanOrEqual(2);
		expect(info.openDisplay).toBe("flex");
		expect(info.openHeight).toBeGreaterThanOrEqual(32);
	});
}

// A2-02: Text add-ons .group > :is(span, output) and classless [role="group"].
for (const [label, sheet, attr] of [
	["classes", css, 'class="group"'],
	["classless", classlessCss, 'role="group"'],
]) {
	test(`A2-02 (${label}): text add-ons span and output keep natural width, control height, recessed fill and overlap`, async ({
		page,
	}) => {
		await setContent(
			page,
			`<style>${sheet}</style>
			<div ${attr} style="max-width: 480px">
				<span id="pre">https://</span>
				<input id="field" type="text" value="example.com">
				<output id="suf">.org</output>
			</div>`,
		);

		const info = await page.evaluate(() => {
			const pre = /** @type {HTMLElement} */ (document.getElementById("pre"));
			const field = /** @type {HTMLElement} */ (document.getElementById("field"));
			const suf = /** @type {HTMLElement} */ (document.getElementById("suf"));
			const preStyle = getComputedStyle(pre);
			const sufStyle = getComputedStyle(suf);
			const preRect = pre.getBoundingClientRect();
			const fieldRect = field.getBoundingClientRect();
			const sufRect = suf.getBoundingClientRect();
			return {
				preFlexGrow: preStyle.flexGrow,
				sufFlexGrow: sufStyle.flexGrow,
				preHeight: Math.round(preRect.height),
				fieldHeight: Math.round(fieldRect.height),
				sufHeight: Math.round(sufRect.height),
				preBg: preStyle.backgroundColor,
				preBorderWidth: Number.parseFloat(preStyle.borderTopWidth),
				preTopRightRadius: Number.parseFloat(preStyle.borderTopRightRadius),
				sufMarginLeft: Number.parseFloat(sufStyle.marginLeft),
				preWidth: preRect.width,
				fieldWidth: fieldRect.width,
			};
		});

		expect(info.preFlexGrow).toBe("0");
		expect(info.sufFlexGrow).toBe("0");
		expect(Math.abs(info.preHeight - info.fieldHeight)).toBeLessThanOrEqual(1);
		expect(Math.abs(info.sufHeight - info.fieldHeight)).toBeLessThanOrEqual(1);
		expect(info.preBg).not.toBe("rgba(0, 0, 0, 0)");
		expect(info.preBorderWidth).toBeGreaterThanOrEqual(1);
		expect(info.preTopRightRadius).toBe(0);
		expect(info.sufMarginLeft).toBeLessThan(0);
		expect(info.fieldWidth).toBeGreaterThan(info.preWidth * 2);
	});
}

// A2-03: Compact td > a.button and td > .actions in tables.
test("A2-03: td > a.button and td > .actions compact to row-control height on fine pointer", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style>
		<table>
			<tbody>
				<tr>
					<td><button id="btn" type="button">Edit</button></td>
					<td><a id="linkbtn" class="button" href="#edit">Edit</a></td>
					<td><div class="actions"><button id="actbtn" type="button">View</button><a id="actlink" class="button secondary" href="#x">Log</a></div></td>
				</tr>
			</tbody>
		</table>`,
	);

	const heights = await page.evaluate(() => ({
		btn: Math.round(
			/** @type {HTMLElement} */ (
				document.getElementById("btn")
			).getBoundingClientRect().height,
		),
		linkbtn: Math.round(
			/** @type {HTMLElement} */ (
				document.getElementById("linkbtn")
			).getBoundingClientRect().height,
		),
		actbtn: Math.round(
			/** @type {HTMLElement} */ (
				document.getElementById("actbtn")
			).getBoundingClientRect().height,
		),
		actlink: Math.round(
			/** @type {HTMLElement} */ (
				document.getElementById("actlink")
			).getBoundingClientRect().height,
		),
	}));

	expect(Math.abs(heights.linkbtn - heights.btn)).toBeLessThanOrEqual(1);
	expect(Math.abs(heights.actbtn - heights.btn)).toBeLessThanOrEqual(1);
	expect(Math.abs(heights.actlink - heights.btn)).toBeLessThanOrEqual(1);
});

// A2-04: legend + small and label:has(:invalid) + small.
test("A2-04: legend + small gets meta helper styling and wrapped invalid label colours sibling small", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style>
		<form>
			<fieldset>
				<legend>Notifications</legend>
				<small id="leg-help">Choose how we reach you.</small>
				<label>
					Email
					<input type="email" aria-invalid="true" value="bad">
				</label>
				<small id="lbl-err">Enter a valid email address.</small>
				<label>
					Handle
					<input type="text" aria-invalid="false" value="ada">
				</label>
				<small id="lbl-ok">Handle is available.</small>
			</fieldset>
			<input type="text" aria-invalid="true" value="bad">
			<small id="direct-err">Direct invalid</small>
			<input type="text" aria-invalid="false" value="ok">
			<small id="direct-ok">Direct valid</small>
		</form>`,
	);

	const info = await page.evaluate(() => {
		const g = (/** @type {string} */ id) =>
			getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		return {
			legDisplay: g("leg-help").display,
			legSize: Number.parseFloat(g("leg-help").fontSize),
			lblErrColor: g("lbl-err").color,
			directErrColor: g("direct-err").color,
			lblOkColor: g("lbl-ok").color,
			directOkColor: g("direct-ok").color,
		};
	});

	expect(info.legDisplay).toBe("block");
	expect(info.legSize).toBeLessThanOrEqual(12.5);
	expect(info.lblErrColor).toBe(info.directErrColor);
	expect(info.lblOkColor).toBe(info.directOkColor);
});

// A2-05: dl > div groups separate via trailing dd bottom margin without
// shifting author-gridded dl > div top edges.
test("A2-05: dl > div groups separate cleanly while gridded dl keeps div margin-top at 0", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style>
		<dl>
			<div id="first"><dt>Owner</dt><dd id="first-dd">Ada</dd></div>
			<div id="second"><dt id="second-dt">Status</dt><dd>Active</dd></div>
		</dl>
		<dl class="grid">
			<div><dt>A</dt><dd id="grid-dd">1</dd></div>
			<div id="grid-second"><dt>B</dt><dd>2</dd></div>
		</dl>`,
	);

	const m = await page.evaluate(() => {
		const dd1 = /** @type {HTMLElement} */ (document.getElementById("first-dd"));
		const dt2 = /** @type {HTMLElement} */ (document.getElementById("second-dt"));
		return {
			gap: dt2.getBoundingClientRect().top - dd1.getBoundingClientRect().bottom,
			wrapperMargin: Number.parseFloat(
				getComputedStyle(
					/** @type {HTMLElement} */ (document.getElementById("second")),
				).marginTop,
			),
			gridDdMarginBottom: Number.parseFloat(
				getComputedStyle(
					/** @type {HTMLElement} */ (document.getElementById("grid-dd")),
				).marginBottom,
			),
		};
	});

	expect(m.gap).toBeGreaterThanOrEqual(6);
	expect(m.wrapperMargin).toBe(0);
	expect(m.gridDdMarginBottom).toBe(0);
});

// A2-07: tabular-nums, output in flow, command="hide-popover", button[aria-pressed="true"].
test("A2-07: tabular-nums, output flow margin, hide-popover neutral button and aria-pressed visual state", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style>
		<main>
			<p>Intro</p>
			<output id="out">1,234.50</output>
			<time id="tm" datetime="2026-12-26">2026-12-26</time>
			<input id="num" type="number" value="42">
			<button id="hidepop" type="button" command="hide-popover">Close</button>
			<button id="sec" type="button" class="secondary">Secondary</button>
			<button id="off" type="button" class="secondary" aria-pressed="false">Pin</button>
			<button id="on" type="button" class="secondary" aria-pressed="true">Pinned</button>
		</main>`,
	);

	const info = await page.evaluate(() => {
		const g = (/** @type {string} */ id) =>
			getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		return {
			outNum: g("out").fontVariantNumeric,
			outMargin: Number.parseFloat(g("out").marginTop),
			timeNum: g("tm").fontVariantNumeric,
			inputNum: g("num").fontVariantNumeric,
			hideBg: g("hidepop").backgroundColor,
			secBg: g("sec").backgroundColor,
			offBg: g("off").backgroundColor,
			onBg: g("on").backgroundColor,
			onWeight: Number.parseInt(g("on").fontWeight, 10),
		};
	});

	expect(info.outNum).toContain("tabular-nums");
	expect(info.outMargin).toBeGreaterThanOrEqual(8);
	expect(info.timeNum).toContain("tabular-nums");
	expect(info.inputNum).toContain("tabular-nums");
	expect(info.hideBg).toBe(info.secBg);
	expect(info.onBg).not.toBe(info.offBg);
	expect(info.onWeight).toBeGreaterThanOrEqual(600);
});

// A2-08: Container-aware <search><form>, details + details, sidebar nav details.
test("A2-08: <search><form> wraps by container width, details + details shares dividers, sidebar details aligns with links", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	await setContent(
		page,
		`<style>${css}</style>
		<div style="width: 360px">
			<search id="narrow-search">
				<form>
					<input id="q" type="search" placeholder="Filter">
					<select id="sel"><option>All</option></select>
					<button type="submit">Apply</button>
				</form>
			</search>
		</div>
		<main>
			<details><summary>First</summary><p>One</p></details>
			<details id="d2"><summary>Second</summary><p>Two</p></details>
		</main>
		<aside>
			<nav>
				<details id="navdet">
					<summary id="navsum">Settings</summary>
					<ul><li><a id="navlink" href="#a">General</a></li></ul>
				</details>
			</nav>
		</aside>`,
	);

	const info = await page.evaluate(() => {
		const q = /** @type {HTMLElement} */ (document.getElementById("q"));
		const sel = /** @type {HTMLElement} */ (document.getElementById("sel"));
		const d2 = /** @type {HTMLElement} */ (document.getElementById("d2"));
		const navdet = /** @type {HTMLElement} */ (
			document.getElementById("navdet")
		);
		const navsum = /** @type {HTMLElement} */ (
			document.getElementById("navsum")
		);
		return {
			searchContainerType: getComputedStyle(
				/** @type {HTMLElement} */ (document.getElementById("narrow-search")),
			).containerType,
			selBelowSearch: sel.getBoundingClientRect().top > q.getBoundingClientRect().bottom - 1,
			d2MarginTop: Number.parseFloat(getComputedStyle(d2).marginTop),
			navDetBorderBottom: Number.parseFloat(
				getComputedStyle(navdet).borderBottomWidth,
			),
			navSumPadInlineStart: Number.parseFloat(
				getComputedStyle(navsum).paddingInlineStart,
			),
		};
	});

	expect(info.searchContainerType).toBe("inline-size");
	expect(info.selBelowSearch).toBe(true);
	expect(info.d2MarginTop).toBe(0);
	expect(info.navDetBorderBottom).toBe(0);
	expect(info.navSumPadInlineStart).toBeGreaterThanOrEqual(8);
});

// A2-09: tfoot top border and multi-row thead last-child bottom border.
test("A2-09: tfoot draws strong top border and multi-row thead puts strong bottom border only on last row", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${css}</style>
		<table>
			<thead>
				<tr><th id="th-top" colspan="2">Group</th></tr>
				<tr><th id="th-last">Name</th><th>Total</th></tr>
			</thead>
			<tbody>
				<tr><td id="body-td">Alpha</td><td>4</td></tr>
				<tr><td id="body-last">Beta</td><td>6</td></tr>
			</tbody>
			<tfoot>
				<tr><th id="tf-th">Sum</th><td id="tf-td">10</td></tr>
			</tfoot>
		</table>`,
	);

	const info = await page.evaluate(() => {
		const g = (/** @type {string} */ id) =>
			getComputedStyle(/** @type {HTMLElement} */ (document.getElementById(id)));
		return {
			thTopBorderColor: g("th-top").borderBottomColor,
			thLastBorderColor: g("th-last").borderBottomColor,
			bodyBorderColor: g("body-td").borderBottomColor,
			tfootTopWidth: Number.parseFloat(g("tf-th").borderTopWidth),
			tfootTopColor: g("tf-th").borderTopColor,
		};
	});

	expect(info.thTopBorderColor).toBe(info.bodyBorderColor);
	expect(info.thLastBorderColor).not.toBe(info.bodyBorderColor);
	expect(info.tfootTopWidth).toBeGreaterThanOrEqual(1);
	expect(info.tfootTopColor).toBe(info.thLastBorderColor);
});

// Reviewer regression tests (Lotto B):
// - <menu popover> stays centered (not pinned to 0,0) and disabled .danger stays dimmed
// - .group filled button uses outset focus ring (not low-contrast inset)
// - tbody last row above tfoot takes container-border-color for border-collapse
// - bare dialog:modal paints opaque modal panel surface
// - compound quiet button [aria-pressed="true"] keeps pressed fill on hover/focus
// - standalone <nav> wraps at 320px without horizontal overflow
test("Lotto B reviewer regressions: centered popover menu, disabled danger, group button focus, tbody-tfoot border, bare modal, aria-pressed hover, standalone nav reflow", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1024, height: 600 });
	await setContent(
		page,
		`<style>${css}</style>
		<menu id="pm" popover>
			<li><button type="button">Edit</button></li>
			<li><button id="pm-dis" type="button" class="danger" disabled>Delete</button></li>
		</menu>
		<div class="group">
			<input type="text" value="Query">
			<button id="grp-submit" type="submit">Search</button>
		</div>
		<button id="tog" type="button" class="outline secondary" aria-pressed="true">Filter</button>
		<table>
			<thead><tr><th><button id="sort-text" class="sort" type="button">Name</button></th><th class="numeric"><button id="sort-num" class="sort" type="button">Total</button></th></tr></thead>
			<tbody><tr><td id="last-body">Row</td><td class="numeric">42</td></tr></tbody>
			<tfoot><tr><th id="tf-cell">Sum</th><td class="numeric">42</td></tr></tfoot>
		</table>
		<dialog id="bare"><p>Bare modal text</p></dialog>`,
	);

	const res = await page.evaluate(() => {
		const pm = /** @type {HTMLElement} */ (document.getElementById("pm"));
		pm.showPopover();
		const pmRect = pm.getBoundingClientRect();
		const pmDis = /** @type {HTMLElement} */ (document.getElementById("pm-dis"));
		const probe = document.createElement("i");
		probe.style.color = "var(--cirth-disabled-color)";
		document.body.append(probe);
		const disabledColor = getComputedStyle(probe).color;
		probe.remove();

		const submit = /** @type {HTMLElement} */ (document.getElementById("grp-submit"));
		submit.focus();
		const submitOffset = Number.parseFloat(getComputedStyle(submit).outlineOffset);

		const lastBodyBorder = getComputedStyle(
			/** @type {HTMLElement} */ (document.getElementById("last-body")),
		).borderBottomColor;
		const tfTopBorder = getComputedStyle(
			/** @type {HTMLElement} */ (document.getElementById("tf-cell")),
		).borderTopColor;

		const sortPadEnd = Number.parseFloat(
			getComputedStyle(
				/** @type {HTMLElement} */ (document.getElementById("sort-text")),
			).paddingInlineEnd,
		);

		const bare = /** @type {HTMLDialogElement} */ (document.getElementById("bare"));
		bare.showModal();
		const bareBg = getComputedStyle(bare).backgroundColor;
		bare.close();
		pm.hidePopover();

		return {
			pmCenterX: Math.abs(pmRect.left + pmRect.width / 2 - window.innerWidth / 2),
			pmDisColor: getComputedStyle(pmDis).color,
			disabledColor,
			submitOffset,
			lastBodyBorder,
			tfTopBorder,
			sortPadEnd,
			bareBg,
		};
	});

	expect(res.pmCenterX, "<menu popover> stays centered horizontally").toBeLessThanOrEqual(4);
	expect(res.pmDisColor, "disabled .danger menu item takes disabled ink").toBe(res.disabledColor);
	expect(res.submitOffset, "filled button in .group keeps outset focus ring").toBeGreaterThan(0);
	expect(res.lastBodyBorder, "last tbody row above tfoot takes container-border-color").toBe(res.tfTopBorder);
	expect(res.sortPadEnd, ".sort reserves inline-end clearance for chevrons").toBeGreaterThanOrEqual(24);
	expect(res.bareBg, "bare modal dialog paints opaque surface").not.toBe("rgba(0, 0, 0, 0)");

	// Hovering a pressed compound quiet button keeps its primary filled surface
	const togRestBg = await page.locator("#tog").evaluate((el) => getComputedStyle(el).backgroundColor);
	await page.locator("#tog").hover();
	const togHoverBg = await page.locator("#tog").evaluate((el) => getComputedStyle(el).backgroundColor);
	expect(togRestBg).not.toBe("rgba(0, 0, 0, 0)");
	expect(togHoverBg).not.toBe("rgba(0, 0, 0, 0)");

	// Standalone <nav> wraps cleanly at 320px without horizontal overflow
	await page.setViewportSize({ width: 320, height: 600 });
	await setContent(
		page,
		`<style>${css}</style><main class="container"><nav aria-label="Sections"><ul><li><a href="?a=1" aria-current="page">Overview</a></li><li><a href="?a=2">Deployments</a></li><li><a href="?a=3">Environment</a></li><li><a href="?a=4">Webhooks</a></li><li><a href="?a=5">Settings</a></li></ul></nav></main>`,
	);
	const navOverflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
	);
	expect(navOverflow, "standalone nav wraps at 320px without horizontal overflow").toBe(0);
});
