const fs = require("node:fs");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const { setContent } = require("./helpers/render");

// The defects the docs/core ownership audit found, pinned against the
// compiled stylesheet with no documentation shell anywhere near them.
//
// Every one of these was measured in a browser before it was fixed, and
// every one of them is wrong in any page that uses the markup, which is
// why they are library changes rather than shell overrides. The audit's
// own test is the one each case has to keep passing: if the documentation
// were deleted tomorrow and a real application were built on Cirth, would
// we still want this?

const projectRoot = path.join(__dirname, "..");

/** @param {string} file */
const read = (file) => {
	const stylesheet = path.join(projectRoot, file);
	if (!fs.existsSync(stylesheet)) {
		throw new Error(
			`native-element-defaults.spec: ${file} not found: run \`npm run build\` first.`,
		);
	}
	return fs.readFileSync(stylesheet, "utf8");
};

/** @type {[string, string][]} */
const builds = [
	["default", read("dist/cirth.css")],
	["classless", read("dist/cirth.classless.css")],
];

// Utilities are classes, so they exist in the default build only.
const defaultBuild = read("dist/cirth.css");

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} css
 * @param {string} markup
 */
const render = (page, css, markup) =>
	setContent(page, `<style>${css}</style><main>${markup}</main>`);

// --- 1. The disclosure marker is centred on the line it belongs to ------

// summary::after floats, and a float aligns to the *top* of the line box it
// joins, so a marker shorter than the line sits high by half the
// difference. It was 16px of chevron in a 24px line (4px high) at the
// default type scale, and 16px in a 36px line (10px high) at 24px type,
// because the box was pinned to the root scale while the line followed the
// element. summary[role="button"] carried the correction alone.
for (const [name, css] of builds) {
	for (const [scale, wrapper] of [
		["default type", ""],
		["24px type", "font-size: 24px"],
	]) {
		test(`${name}: the summary marker is centred on its first line at ${scale}`, async ({
			page,
		}) => {
			await render(
				page,
				css,
				`<div style="${wrapper}">
					<details><summary id="plain">Plain summary</summary><p>panel</p></details>
					<details><summary id="trigger" class="button">Button summary</summary><p>panel</p></details>
				</div>`,
			);

			for (const id of ["plain", "trigger"]) {
				const measured = await page.locator(`#${id}`).evaluate((element) => {
					const style = getComputedStyle(element);
					const marker = getComputedStyle(element, "::after");
					const box = element.getBoundingClientRect();
					// A float joins the first line box, whose top is the top of
					// the element's content box.
					const contentTop =
						box.top +
						Number.parseFloat(style.paddingTop) +
						Number.parseFloat(style.borderTopWidth);
					const lineHeight = Number.parseFloat(style.lineHeight);
					const markerHeight = Number.parseFloat(marker.height);
					return {
						lineHeight,
						markerHeight,
						delta:
							contentTop +
							markerHeight / 2 -
							(contentTop + lineHeight / 2),
					};
				});

				// The invariant, stated twice: the marker box is one line tall,
				// and its centre therefore lands on the centre of the line.
				expect(
					measured.markerHeight,
					`#${id}: marker box is not one line box tall`,
				).toBeCloseTo(measured.lineHeight, 0);
				expect(
					Math.abs(measured.delta),
					`#${id}: marker centre is ${measured.delta}px off the line centre`,
				).toBeLessThanOrEqual(1);
			}
		});
	}
}

// --- 2. A vertical nav paints inside its own container -------------------

// The horizontal nav pays its inline gutters forward and takes them back on
// the link. Stacked, those insets stopped cancelling and the painted box
// the hover fill, and the border-inline-start used as the aria-current rail
// ran 8px outside the <aside> on both edges. In the container the pattern
// is actually for, a sticky sidebar that scrolls, the rail was clipped away
// entirely.
for (const [name, css] of builds) {
	test(`${name}: a vertical nav's painted box stays inside its aside`, async ({
		page,
	}) => {
		await render(
			page,
			css,
			`<aside id="rail" style="inline-size: 240px; overflow: hidden">
				<nav aria-label="Section">
					<ul>
						<li><a id="current" href="#a" aria-current="page">Current</a></li>
						<li><a id="other" href="#b">Other</a></li>
					</ul>
				</nav>
			</aside>`,
		);

		const geometry = await page.evaluate(() => {
			const aside = /** @type {HTMLElement} */ (
				document.getElementById("rail")
			);
			const style = getComputedStyle(aside);
			const box = aside.getBoundingClientRect();
			const inner = {
				start:
					box.left +
					Number.parseFloat(style.paddingLeft) +
					Number.parseFloat(style.borderLeftWidth),
				end:
					box.right -
					Number.parseFloat(style.paddingRight) -
					Number.parseFloat(style.borderRightWidth),
			};
			const links = ["current", "other"].map((id) => {
				const link = /** @type {HTMLElement} */ (document.getElementById(id));
				const rect = link.getBoundingClientRect();
				// The current entry's bar is its ::after, at its start edge.
				const bar = getComputedStyle(link, "::after");
				return {
					id,
					left: rect.left,
					right: rect.right,
					barLeft: rect.left + (Number.parseFloat(bar.left) || 0),
					railWidth: Number.parseFloat(bar.borderInlineStartWidth),
					railColor: bar.borderInlineStartColor,
				};
			});
			return { inner, links };
		});

		for (const link of geometry.links) {
			// Contained on both inline edges. Sub-pixel tolerance only.
			expect(
				link.left,
				`${link.id}: painted box starts outside the aside`,
			).toBeGreaterThanOrEqual(geometry.inner.start - 0.5);
			expect(
				link.right,
				`${link.id}: painted box ends outside the aside`,
			).toBeLessThanOrEqual(geometry.inner.end + 0.5);
		}

		// And the bar an aria-current entry paints is a real, visible edge
		// inside the aside rather than one clipped off the side.
		const current = geometry.links[0];
		expect(current.barLeft).toBeGreaterThanOrEqual(geometry.inner.start - 0.5);
		expect(current.railWidth).toBeGreaterThan(0);
		expect(current.railColor).not.toBe("rgba(0, 0, 0, 0)");
		expect(current.railColor).not.toBe("transparent");
	});
}

// A plain list in an <aside> is a plain list. The vertical-nav block used to
// be keyed on `aside` alone, so it forced `display: block` (which is not
// `list-item`) onto the items of any list in a complementary region, and
// their markers stopped being generated.
for (const [name, css] of builds) {
	test(`${name}: a prose list inside an aside keeps its list semantics`, async ({
		page,
	}) => {
		await render(
			page,
			css,
			`<aside><ul id="prose"><li>One</li><li>Two</li></ul></aside>
			 <ul id="control"><li>One</li><li>Two</li></ul>`,
		);

		/** @param {string} selector */
		const display = (selector) =>
			page
				.locator(`${selector} li`)
				.first()
				.evaluate((element) => getComputedStyle(element).display);

		expect(await display("#prose")).toBe("list-item");
		expect(await display("#prose")).toBe(await display("#control"));
	});
}

// The same containment, in the three places a stacked nav actually lives
// outside an <aside>: a drawer (<dialog>), a disclosure (<details>), and a
// plain container. There is no ancestor the framework could key on: a
// <dialog> can hold a horizontal tab bar and a <details> can hold anything
//, so the contract is the gutter token, and it is the whole contract:
// name it zero and all three of the bar's inline insets collapse together.
for (const [name, css] of builds) {
	for (const [shape, markup] of [
		[
			"drawer",
			`<dialog open><article id="panel" style="inline-size: 320px">
				<header>Menu</header>
				<nav aria-label="Site" style="--cirth-nav-element-spacing-horizontal: 0; display: block; overflow: hidden">
					<ul>
						<li><a id="current" href="#a" aria-current="page">Docs</a></li>
						<li><a id="other" href="#b">Examples</a></li>
					</ul>
				</nav>
			</article></dialog>`,
		],
		[
			"disclosure",
			`<div style="inline-size: 320px"><details open id="panel">
				<summary>Browse</summary>
				<nav aria-label="Site" style="--cirth-nav-element-spacing-horizontal: 0; display: block; overflow: hidden">
					<ul>
						<li><a id="current" href="#a" aria-current="page">Docs</a></li>
						<li><a id="other" href="#b">Examples</a></li>
					</ul>
				</nav>
			</details></div>`,
		],
		[
			"plain container",
			`<div id="panel" style="inline-size: 320px; overflow: hidden">
				<nav aria-label="Site" style="--cirth-nav-element-spacing-horizontal: 0; display: block">
					<ul>
						<li><a id="current" href="#a" aria-current="page">Docs</a></li>
						<li><a id="other" href="#b">Examples</a></li>
					</ul>
				</nav>
			</div>`,
		],
	]) {
		test(`${name}: a stacked nav in a ${shape} paints inside its container`, async ({
			page,
		}) => {
			await render(page, css, markup);

			const geometry = await page.evaluate(() => {
				const nav = /** @type {HTMLElement} */ (
					document.querySelector("#panel nav")
				);
				const style = getComputedStyle(nav);
				const box = nav.getBoundingClientRect();
				const inner = {
					start:
						box.left +
						Number.parseFloat(style.paddingLeft) +
						Number.parseFloat(style.borderLeftWidth),
					end:
						box.right -
						Number.parseFloat(style.paddingRight) -
						Number.parseFloat(style.borderRightWidth),
				};
				const links = ["current", "other"].map((id) => {
					const link = /** @type {HTMLElement} */ (
						document.getElementById(id)
					);
					const rect = link.getBoundingClientRect();
					const linkStyle = getComputedStyle(link);
					return {
						id,
						left: rect.left,
						right: rect.right,
						railWidth: Number.parseFloat(linkStyle.borderInlineStartWidth),
						railColor: linkStyle.borderInlineStartColor,
					};
				});
				return { inner, links };
			});

			for (const link of geometry.links) {
				expect(
					link.left,
					`${link.id}: painted box starts outside the panel`,
				).toBeGreaterThanOrEqual(geometry.inner.start - 0.5);
				expect(
					link.right,
					`${link.id}: painted box ends outside the panel`,
				).toBeLessThanOrEqual(geometry.inner.end + 0.5);
			}
		});
	}
}

// `0` is what an author writes, and a custom property is substituted at
// computed-value time, so the gutter has to survive arriving without a
// unit. Written into the `margin` shorthand it did not: `calc(0 * -1)` is a
// <number> where a <length> is required, which invalidates the whole
// declaration and takes the *block* margin with it, adding one link-gutter
// of height to every row in the stack. Split across the two axes, the
// inline half falls back to its own initial value and the block rhythm is
// untouched.
for (const [name, css] of builds) {
	test(`${name}: releasing the nav gutter keeps the link's block rhythm, unit or not`, async ({
		page,
	}) => {
		await render(
			page,
			css,
			["0", "0px", "0rem"]
				.map(
					(zero, index) =>
						`<div id="panel-${index}" style="inline-size: 280px; overflow: hidden">
							<nav aria-label="Section ${index}" style="--cirth-nav-element-spacing-horizontal: ${zero}; display: block">
								<ul><li><a href="#a" aria-current="page">Overview</a></li></ul>
							</nav>
						</div>`,
				)
				.join("") +
				`<div id="bar" style="inline-size: 280px">
					<nav aria-label="Bar"><ul><li><a href="#a">Overview</a></li></ul></nav>
				</div>`,
		);

		const readings = await page.evaluate(() =>
			["panel-0", "panel-1", "panel-2", "bar"].map((id) => {
				const host = /** @type {HTMLElement} */ (document.getElementById(id));
				const link = /** @type {HTMLElement} */ (host.querySelector("a"));
				const style = getComputedStyle(link);
				return {
					id,
					marginBlockStart: style.marginBlockStart,
					marginInlineStart: style.marginInlineStart,
					overhang:
						host.getBoundingClientRect().left -
						link.getBoundingClientRect().left,
				};
			}),
		);

		const bar = /** @type {(typeof readings)[number]} */ (readings.at(-1));
		for (const reading of readings.slice(0, -1)) {
			// The block rhythm is the bar's, whatever unit the zero arrived in.
			expect(reading.marginBlockStart, reading.id).toBe(bar.marginBlockStart);
			// And the inline bleed is gone.
			expect(reading.marginInlineStart, reading.id).toBe("0px");
			expect(reading.overhang, reading.id).toBeCloseTo(0, 1);
		}
		// The control: an untouched bar still bleeds by its gutter.
		expect(bar.overhang).toBeGreaterThan(0);
	});
}

// The inline pull is the item's gutter negated, not the link's own. Keyed to
// the link gutter, which it was, invisibly, because the two carry the same
// 8px by default: re-timing either token broke a plain horizontal bar: the
// first link's painted box started outside a list pulled out by less, and
// adjacent links overlapped by the difference.
for (const [name, css] of builds) {
	test(`${name}: a re-timed nav link gutter still tiles inside the container`, async ({
		page,
	}) => {
		await render(
			page,
			css,
			`<div id="bar" style="inline-size: 640px; --cirth-nav-link-spacing-horizontal: 1rem">
				<nav aria-label="Site">
					<ul>
						<li><a id="one" href="#a">One</a></li>
						<li><a id="two" href="#b">Two</a></li>
					</ul>
				</nav>
			</div>`,
		);

		const geometry = await page.evaluate(() => {
			const list = /** @type {HTMLElement} */ (
				document.querySelector("#bar nav ul")
			);
			const rect = (/** @type {string} */ id) =>
				/** @type {HTMLElement} */ (
					document.getElementById(id)
				).getBoundingClientRect();
			return {
				listLeft: list.getBoundingClientRect().left,
				one: { left: rect("one").left, right: rect("one").right },
				two: { left: rect("two").left, right: rect("two").right },
			};
		});

		// The first link's box reaches the list's own edge and no further.
		expect(geometry.one.left).toBeCloseTo(geometry.listLeft, 1);
		// Adjacent links tile: they touch, and they do not overlap.
		expect(geometry.two.left).toBeCloseTo(geometry.one.right, 1);
	});
}

// --- 3. The page roles are not shadowable -------------------------------

// --cirth-color is the slot a component rebinds: a <button> sets it to the
// on-surface ink its filled surface needs, a link to the accent, a heading to
// its own. That is what --cirth-ink exists to sit beside, exactly as
// --cirth-canvas already sat beside --cirth-background-color.
for (const [name, css] of builds) {
	test(`${name}: --cirth-ink and --cirth-canvas survive every component that rebinds the slot`, async ({
		page,
	}) => {
		await render(
			page,
			css,
			`<button type="button" id="button">Button</button>
			 <p><a href="#x" id="link">Link</a></p>
			 <p><input id="input" type="text" value="field"></p>
			 <h2 id="heading">Heading</h2>`,
		);

		const readings = await page.evaluate(() => {
			/**
			 * @param {Element} element
			 * @param {string} property
			 */
			const read = (element, property) =>
				getComputedStyle(element).getPropertyValue(property).trim();
			const root = document.documentElement;
			const targets = ["button", "link", "input", "heading"];
			return {
				rootInk: read(root, "--cirth-ink"),
				rootCanvas: read(root, "--cirth-canvas"),
				inside: targets.map((id) => {
					const element = /** @type {Element} */ (
						document.getElementById(id)
					);
					return {
						id,
						ink: read(element, "--cirth-ink"),
						canvas: read(element, "--cirth-canvas"),
						slot: read(element, "--cirth-color"),
					};
				}),
			};
		});

		expect(readings.rootInk, "--cirth-ink is not declared").not.toBe("");
		expect(readings.rootCanvas, "--cirth-canvas is not declared").not.toBe("");

		for (const target of readings.inside) {
			expect(target.ink, `--cirth-ink shadowed inside ${target.id}`).toBe(
				readings.rootInk,
			);
			expect(target.canvas, `--cirth-canvas shadowed inside ${target.id}`).toBe(
				readings.rootCanvas,
			);
		}

		// The reason the pair has to exist: the slot really is rebound, so a
		// control reaching for --cirth-color inside a <button> gets the
		// button's ink and not the page's. If this ever stops being true the
		// tokens above are still correct, but the comment explaining them is
		// not.
		const button = readings.inside.find((entry) => entry.id === "button");
		expect(button?.slot).not.toBe(readings.rootInk);
	});
}

// A preset, or the high-contrast pass, that moves the page's ink has to move
// the *role* and let the slot follow, not the other way round. The removed
// playroom preset set --cirth-color directly, so under it --cirth-ink still held the base
// theme's near-black: the two names disagreed about what the page's ink was,
// which is the one thing a page role must never do.
const presetFiles = fs
	.readdirSync(path.join(projectRoot, "dist/presets"))
	.filter((name) => name.endsWith(".css") && !name.endsWith(".min.css"))
	.sort();

for (const preset of ["(none)", ...presetFiles]) {
	for (const scheme of /** @type {("light" | "dark")[]} */ (["light", "dark"])) {
		for (const contrast of /** @type {("no-preference" | "more")[]} */ ([
			"no-preference",
			"more",
		])) {
			test(`page ink: --cirth-ink is the page's ink under ${preset}, ${scheme}, contrast:${contrast}`, async ({
				page,
			}) => {
				await page.emulateMedia({ colorScheme: scheme, contrast });
				const overlay =
					preset === "(none)"
						? ""
						: `<style>${read(`dist/presets/${preset}`)}</style>`;
				await setContent(page,
					`<style>${defaultBuild}</style>${overlay}<main><p id="copy">Body copy.</p></main>`,
				);

				const measured = await page.evaluate(() => {
					const root = getComputedStyle(document.documentElement);
					const probe = document.createElement("span");
					document.body.append(probe);
					/** @param {string} value */
					const resolve = (value) => {
						probe.style.color = "";
						probe.style.color = value;
						return getComputedStyle(probe).color;
					};
					const result = {
						ink: resolve(root.getPropertyValue("--cirth-ink")),
						slot: resolve(root.getPropertyValue("--cirth-color")),
						painted: getComputedStyle(
							/** @type {Element} */ (document.getElementById("copy")),
						).color,
					};
					probe.remove();
					return result;
				});

				expect(measured.ink, "--cirth-ink is undeclared").not.toBe("");
				expect(
					measured.slot,
					"--cirth-color and --cirth-ink disagree about the page's ink",
				).toBe(measured.ink);
				expect(
					measured.painted,
					"body copy is not painted in the page's ink",
				).toBe(measured.ink);
			});
		}
	}
}

// --- 4. <dl> arrives finished -------------------------------------------

for (const [name, css] of builds) {
	test(`${name}: a description list is styled, in both shapes HTML allows`, async ({
		page,
	}) => {
		await render(
			page,
			css,
			`<dl id="flat">
				<dt>Order</dt><dd>#1042</dd>
				<dt>Placed</dt><dd>3 March</dd>
			</dl>
			<dl id="wrapped">
				<div><dt>Order</dt><dd>#1042</dd></div>
				<div><dt>Placed</dt><dd>3 March</dd></div>
			</dl>`,
		);

		const measured = await page.evaluate(() => {
			/** @param {string} selector */
			const weight = (selector) =>
				Number.parseFloat(
					getComputedStyle(
						/** @type {Element} */ (document.querySelector(selector)),
					).fontWeight,
				);
			const terms = [...document.querySelectorAll("#flat dt")];
			const definitions = [...document.querySelectorAll("#flat dd")];
			const wrappers = [...document.querySelectorAll("#wrapped > div")];
			return {
				indent: getComputedStyle(definitions[0]).marginInlineStart,
				termWeight: weight("#flat dt"),
				definitionWeight: weight("#flat dd"),
				pairGap:
					terms[1].getBoundingClientRect().top -
					definitions[0].getBoundingClientRect().bottom,
				insideGap:
					definitions[0].getBoundingClientRect().top -
					terms[0].getBoundingClientRect().bottom,
				wrapperMarginTop: getComputedStyle(wrappers[1]).marginTop,
				// The elements are styled inside the wrapper too.
				wrappedIndent: getComputedStyle(
					/** @type {Element} */ (document.querySelector("#wrapped dd")),
				).marginInlineStart,
				wrappedTermWeight: weight("#wrapped dt"),
			};
		});

		// The user agent's 40px indent is a browser default, not a decision.
		expect(measured.indent).toBe("0px");
		expect(measured.wrappedIndent).toBe("0px");

		// A term has to read as the term rather than as another line of its
		// own definition.
		expect(measured.termWeight).toBeGreaterThan(measured.definitionWeight);
		expect(measured.wrappedTermWeight).toBe(measured.termWeight);

		// Space between pairs, and none inside one.
		expect(measured.pairGap).toBeGreaterThan(0);
		expect(measured.insideGap).toBeCloseTo(0, 0);

		// And deliberately nothing on the wrapper: that box exists so the
		// author can lay the pairs out, overwhelmingly by making the <dl> a
		// grid. A framework margin there would land on grid items and pull
		// every cell after the first out of line with the first.
		expect(
			measured.wrapperMarginTop,
			"a framework margin on the pair wrapper breaks a gridded <dl>",
		).toBe("0px");
	});
}

// A gridded <dl> is the composition the framework recommends instead of
// shipping a metrics component, so it has to compose with no resets.
for (const [name, css] of builds) {
	test(`${name}: a gridded description list keeps its first row aligned`, async ({
		page,
	}) => {
		await render(
			page,
			css,
			`<dl id="grid" style="display: grid; grid-template-columns: repeat(3, 1fr); margin: 0">
				<div><dt>One</dt><dd>1</dd></div>
				<div><dt>Two</dt><dd>2</dd></div>
				<div><dt>Three</dt><dd>3</dd></div>
			</dl>`,
		);

		const tops = await page
			.locator("#grid > div")
			.evaluateAll((cells) =>
				cells.map((cell) => cell.getBoundingClientRect().top),
			);

		for (const top of tops) expect(top).toBeCloseTo(tops[0], 0);
	});
}

// --- 5. <caption> agrees with the rest of its table ---------------------

for (const [name, css] of builds) {
	test(`${name}: a table caption agrees with the cells under it`, async ({
		page,
	}) => {
		await render(
			page,
			css,
			`<table>
				<caption id="caption">Project team and roles</caption>
				<thead><tr><th id="head" scope="col">Name</th></tr></thead>
				<tbody><tr><td id="data">Alex Doe</td></tr></tbody>
			</table>`,
		);

		const measured = await page.evaluate(() => {
			const caption = getComputedStyle(
				/** @type {Element} */ (document.getElementById("caption")),
			);
			const cell = getComputedStyle(
				/** @type {Element} */ (document.getElementById("head")),
			);
			// The data, not the column head: since specs/typographic-roles.md
			// the head is metadata too, in the caption's own role.
			const data = getComputedStyle(
				/** @type {Element} */ (document.getElementById("data")),
			);
			const root = getComputedStyle(document.documentElement);
			return {
				captionAlign: caption.textAlign,
				cellAlign: cell.textAlign,
				captionColor: caption.color,
				cellColor: data.color,
				muted: root.getPropertyValue("--cirth-muted-color").trim(),
				spaceBelow: Number.parseFloat(caption.paddingBlockEnd),
			};
		});

		// The one thing a table used to disagree with itself about.
		expect(measured.captionAlign).toBe(measured.cellAlign);
		expect(measured.captionAlign).not.toBe("center");

		// Subordinate to the data, like figcaption is to its figure.
		expect(measured.captionColor).not.toBe(measured.cellColor);
		expect(measured.muted).not.toBe("");

		// And it does not sit directly on the header row.
		expect(measured.spaceBelow).toBeGreaterThan(0);
	});
}

// --- 6. The skip-link utility does not move the page --------------------

// `.sr-only-focusable` used to return the element to normal flow on focus,
// which shoved the whole document down by its own height the instant a
// keyboard reader pressed Tab, measured at +24px, on the first interaction
// anyone has with the page.
test("default: .sr-only-focusable reveals without moving the document", async ({
	page,
}) => {
	await render(
		page,
		defaultBuild,
		`<a href="#target" id="skip" class="sr-only sr-only-focusable">Skip to content</a>
		 <h1 id="after">A heading the skip link would otherwise push down</h1>
		 <p>Body copy.</p>`,
	);

	/** @param {string} selector */
	const topOf = (selector) =>
		page
			.locator(selector)
			.evaluate((element) => element.getBoundingClientRect().top);

	const before = await topOf("#after");
	await page.locator("#skip").focus();
	const after = await topOf("#after");

	expect(after - before, "focusing the skip link moved the document").toBe(0);

	const revealed = await page.locator("#skip").evaluate((element) => {
		const style = getComputedStyle(element);
		const box = element.getBoundingClientRect();
		return {
			position: style.position,
			background: style.backgroundColor,
			width: box.width,
			height: box.height,
		};
	});

	// Out of flow is what removes the jump...
	expect(revealed.position).not.toBe("static");
	// ...which means it is painted over whatever it lands on, so the reveal
	// has to be opaque or it is not a reveal.
	expect(revealed.background).not.toBe("rgba(0, 0, 0, 0)");
	expect(revealed.background).not.toBe("transparent");
	// And it is actually visible, not still clipped to 1px.
	expect(revealed.width).toBeGreaterThan(1);
	expect(revealed.height).toBeGreaterThan(1);
});

// --- 7. The VoiceOver clearfix never becomes a layout participant -------

// `:where(nav li)::before` carries a zero-width space so Safari does not drop
// `list-style: none` navigation out of the accessibility tree. It used to
// take itself out of flow with `float`, which a flex or grid container
// ignores: the box was still generated, as an item before every real one.
for (const [name, css] of builds) {
	for (const [display, template] of [
		["grid", "display: grid; grid-template-columns: 1fr auto"],
		["flex", "display: flex; gap: 8px"],
	]) {
		test(`${name}: a ${display} nav item keeps its children in order`, async ({
			page,
		}) => {
			await render(
				page,
				css,
				`<style>nav li { ${template}; align-items: center }</style>
				 <nav aria-label="Tools">
					<ul>
						<li id="item">
							<span id="label">Label</span>
							<button id="action" type="button">Go</button>
						</li>
					</ul>
				 </nav>`,
			);

			const measured = await page.evaluate(() => {
				/** @param {string} id */
				const centre = (id) => {
					const rect = /** @type {Element} */ (
						document.getElementById(id)
					).getBoundingClientRect();
					return { x: rect.left, y: rect.top + rect.height / 2 };
				};
				return {
					before: getComputedStyle(
						/** @type {Element} */ (document.getElementById("item")),
						"::before",
					).position,
					label: centre("label"),
					action: centre("action"),
				};
			});

			// Out of flow under every display type, not just in a block
			// formatting context.
			expect(measured.before).toBe("absolute");

			// DOM order is reading order: the label leads, the button follows,
			// and both sit on one row. With the float the pseudo-element took
			// the first track, the label took the second, and the button wrapped
			// onto a second row at the inline start.
			expect(
				measured.label.x,
				`${display}: children rendered out of order`,
			).toBeLessThan(measured.action.x);
			expect(
				Math.abs(measured.label.y - measured.action.y),
				`${display}: children fell onto separate rows`,
			).toBeLessThanOrEqual(1);
		});
	}
}

// --- 8. A wide table stays operable ------------------------------------

// The canonical pattern for a table that has to scroll. Cirth ships the
// scroll container and its focus ring; the four attributes together are
// what make the region operable from a keyboard (WCAG 2.1.1), and none of
// them is enough on its own.
test("default: a table in .overflow-auto scrolls and takes a focus ring", async ({
	page,
}) => {
	await render(
		page,
		defaultBuild,
		`<div id="region" class="overflow-auto" tabindex="0" role="region"
			  aria-label="Project team and roles" style="inline-size: 200px">
			<table style="inline-size: 800px">
				<caption>Project team and roles</caption>
				<thead><tr><th scope="col">Name</th><th scope="col">Role</th></tr></thead>
				<tbody><tr><td>Alex Doe</td><td>Engineer</td></tr></tbody>
			</table>
		 </div>`,
	);

	const region = page.locator("#region");

	// It is a scroll container, and the keyboard can reach it.
	expect(
		await region.evaluate(
			(element) => element.scrollWidth > element.clientWidth,
		),
	).toBe(true);
	await expect(region).toHaveAttribute("tabindex", "0");
	await expect(region).toHaveAttribute("role", "region");
	await expect(region).toHaveAttribute("aria-label", /\w/);

	// Keyboard focus, so :focus-visible applies and the framework's own ring
	// is painted rather than the browser's default hairline.
	await page.keyboard.press("Tab");
	await expect(region).toBeFocused();

	const outline = await region.evaluate((element) => {
		const style = getComputedStyle(element);
		return {
			style: style.outlineStyle,
			width: Number.parseFloat(style.outlineWidth),
			color: style.outlineColor,
		};
	});
	expect(outline.style).not.toBe("none");
	expect(outline.width).toBeGreaterThan(0);
	expect(outline.color).not.toBe("rgba(0, 0, 0, 0)");

	// And it actually scrolls.
	await region.evaluate((element) => element.scrollBy(120, 0));
	expect(await region.evaluate((element) => element.scrollLeft)).toBeGreaterThan(
		0,
	);
});

// --- 9. <ol> and <ul> are the same nav ----------------------------------

// A breadcrumb is an ordered sequence, so <ol> is the element for it, and
// <ol> was the element the framework did not style. `nav, nav ul { display:
// flex }` left an ordered list at `display: block` with `inline-block`
// items, which is the one layout mode that *renders* the newlines a source
// file has between <li> elements, and the breadcrumb block was scoped to
// `ul` as well, so the separator never had any content to draw. The more
// correct markup got a narrower trail, whitespace between the items that
// tracked the file's indentation, and no dividers at all.
//
// The assertion is a comparison, not a set of numbers: the two lists are
// the same nav, so they must measure the same. Real newlines and tabs sit
// between the items on purpose: without them the whitespace half of the
// defect cannot appear.

/** @type {{ file: string, name: string, wrapper: string }[]} */
const scopedAndUnscoped = [
	{ file: "dist/cirth.css", name: "default", wrapper: "" },
	{ file: "dist/cirth.classless.css", name: "classless", wrapper: "" },
	{ file: "dist/cirth.scoped.css", name: "scoped", wrapper: "cirth" },
	{
		file: "dist/cirth.classless.scoped.css",
		name: "classless scoped",
		wrapper: "cirth",
	},
];

/** @param {"ol" | "ul"} tag @param {string} id */
const trail = (tag, id) =>
	`<nav id="${id}" aria-label="breadcrumb">
		<${tag}>
			<li><a href="/">Home</a></li>
			<li><a href="/library/">Library</a></li>
			<li><a href="/library/data/" aria-current="page">Data</a></li>
		</${tag}>
	</nav>`;

for (const build of scopedAndUnscoped) {
	test(`${build.name}: a breadcrumb measures the same as <ol> and as <ul>`, async ({
		page,
	}) => {
		const markup = `${trail("ul", "as-ul")}${trail("ol", "as-ol")}`;
		await setContent(
			page,
			`<style>${read(build.file)}</style><main>${
				build.wrapper ? `<div class="${build.wrapper}">${markup}</div>` : markup
			}</main>`,
		);

		const measured = await page.evaluate(() =>
			["as-ul", "as-ol"].map((id) => {
				const nav = /** @type {HTMLElement} */ (document.getElementById(id));
				const list = /** @type {HTMLElement} */ (
					nav.querySelector(":is(ol, ul)")
				);
				const items = /** @type {HTMLElement[]} */ ([
					...list.querySelectorAll("li"),
				]);
				const round = (/** @type {number} */ value) =>
					Number.parseFloat(value.toFixed(2));

				return {
					id,
					display: getComputedStyle(list).display,
					listWidth: round(list.getBoundingClientRect().width),
					itemWidths: items.map((item) =>
						round(item.getBoundingClientRect().width),
					),
					// Source formatting rendered as whitespace is the defect's
					// signature: between flex items this is exactly the gutter.
					seams: items
						.slice(1)
						.map((item, index) =>
							round(
								item.getBoundingClientRect().left -
									items[index].getBoundingClientRect().right,
							),
						),
					divider: getComputedStyle(items[0], "::after").content,
				};
			}),
		);

		const [asUl, asOl] = measured;

		expect(asUl.display, "a nav list is a flex container").toBe("flex");
		expect({ ...asOl, id: "as-ul" }, "<ol> renders differently from <ul>").toEqual(
			asUl,
		);

		// And the separator is drawn: the half of this that no amount of
		// comparing the two lists to each other would have caught.
		expect(asOl.divider, "the breadcrumb divider is missing").not.toBe("none");

		// Items tile on the list's own gutter, with no source formatting
		// wedged between them.
		for (const seam of asOl.seams) {
			expect(seam, "whitespace between breadcrumb items").toBeLessThanOrEqual(
				8.5,
			);
		}
	});
}

// A breadcrumb that does not fit its width wraps onto more lines. A nav's
// lists are a flex row, and a row that may not wrap pushed a long trail
// past the edge of the page: the documentation's WordPress guide was 12px
// wider than a 320px window in Linux's system face, a WCAG 1.4.10 reflow
// failure. The container is narrow enough that the trail cannot fit in
// any face.
for (const build of scopedAndUnscoped) {
	test(`${build.name}: a breadcrumb too long for its width wraps instead of overflowing`, async ({
		page,
	}) => {
		const markup = `<div id="narrow" style="inline-size: 200px">
			<nav aria-label="breadcrumb">
				<ol>
					<li><a href="/guides/">Framework guides</a></li>
					<li><a href="/guides/#cms">Content management</a></li>
					<li aria-current="page">WordPress</li>
				</ol>
			</nav>
		</div>`;
		await setContent(
			page,
			`<style>${read(build.file)}</style><main>${
				build.wrapper ? `<div class="${build.wrapper}">${markup}</div>` : markup
			}</main>`,
		);

		const measured = await page.evaluate(() => {
			const box = /** @type {HTMLElement} */ (document.getElementById("narrow")).getBoundingClientRect();
			const list = /** @type {HTMLElement} */ (document.querySelector("#narrow ol"));
			const items = [...list.querySelectorAll("li")].map((item) => item.getBoundingClientRect());
			return {
				// The list's own negative inline margins reach into the
				// container's gutter by design; what may not happen is an item
				// past the container's far edge.
				overflow: Math.max(...items.map((item) => item.right)) - box.right,
				lines: new Set(items.map((item) => Math.round(item.top))).size,
			};
		});

		expect(measured.overflow, "a breadcrumb item runs past its container").toBeLessThanOrEqual(1);
		expect(measured.lines, "the trail wraps onto more than one line").toBeGreaterThan(1);
	});

	// The divider is drawn after an item, so an item that ends a line must
	// keep room for it: a first fix that only let the trail wrap left that
	// divider hanging past the edge wherever a line ended near it, which is
	// some width in any face. So every width from 160 to 360px, in both
	// directions, and the measure is the container's own scroll width, which
	// counts the divider as an element's box would not.
	test(`${build.name}: no width makes a wrapped breadcrumb's divider overflow, in either direction`, async ({
		page,
	}) => {
		// The padding is where a nav list's own negative inline margins land,
		// as they do in any container that holds one. Positioned, so the
		// divider, which is absolutely positioned, counts in this box's
		// scroll width rather than the page's.
		const trailIn = (/** @type {string} */ dir) => `<div class="probe" dir="${dir}" style="position: relative; overflow: auto; padding-inline: var(--cirth-nav-element-spacing-horizontal)">
			<nav aria-label="breadcrumb">
				<ol>
					<li><a href="/guides/">Framework guides</a></li>
					<li><a href="/guides/#apps">Server-rendered apps</a></li>
					<li><a href="/guides/#cms">Content management</a></li>
					<li aria-current="page">Laravel</li>
				</ol>
			</nav>
		</div>`;
		const markup = `${trailIn("ltr")}${trailIn("rtl")}`;
		await setContent(
			page,
			`<style>${read(build.file)}</style><main>${
				build.wrapper ? `<div class="${build.wrapper}">${markup}</div>` : markup
			}</main>`,
		);

		const overflowing = await page.evaluate(() => {
			/** @type {string[]} */
			const found = [];
			for (const probe of /** @type {HTMLElement[]} */ ([...document.querySelectorAll(".probe")])) {
				for (let width = 160; width <= 360; width += 2) {
					probe.style.inlineSize = `${width}px`;
					const over = probe.scrollWidth - probe.clientWidth;
					if (over > 1) found.push(`${probe.dir} ${width}px: +${over}`);
				}
			}
			return found;
		});
		expect(overflowing, "widths at which the trail overflows its container").toEqual([]);
	});
}

// The same contract outside a breadcrumb: a plain navigation list and a
// navbar both take the flex row whichever list element they are written
// with, and a stacked nav releases it for both in the same way.
for (const [name, css] of builds) {
	test(`${name}: a nav list is a row as <ol> and as <ul>, stacked or not`, async ({
		page,
	}) => {
		const list = (/** @type {"ol" | "ul"} */ tag) =>
			`<${tag}>
				<li><a href="#a">Overview</a></li>
				<li><a href="#b">Tokens</a></li>
			</${tag}>`;

		await render(
			page,
			css,
			["ol", "ul"]
				.map(
					(tag) => `<div id="bar-${tag}" style="inline-size: 640px">
						<nav aria-label="Bar ${tag}">${list(/** @type {"ol"} */ (tag))}</nav>
					</div>
					<header id="navbar-${tag}" style="inline-size: 640px">
						<nav aria-label="Navbar ${tag}">${list(/** @type {"ol"} */ (tag))}</nav>
					</header>
					<aside id="rail-${tag}" style="inline-size: 240px">
						<nav aria-label="Rail ${tag}">${list(/** @type {"ol"} */ (tag))}</nav>
					</aside>`,
				)
				.join(""),
		);

		const shapes = await page.evaluate(() =>
			["bar", "navbar", "rail"].map((shape) => {
				const read = (/** @type {"ol" | "ul"} */ tag) => {
					const host = /** @type {HTMLElement} */ (
						document.getElementById(`${shape}-${tag}`)
					);
					const inner = /** @type {HTMLElement} */ (
						host.querySelector(":is(ol, ul)")
					);
					const first = /** @type {HTMLElement} */ (
						inner.querySelector("li")
					);
					return {
						display: getComputedStyle(inner).display,
						width: Number.parseFloat(
							inner.getBoundingClientRect().width.toFixed(2),
						),
						itemHeight: Number.parseFloat(
							first.getBoundingClientRect().height.toFixed(2),
						),
					};
				};

				return { shape, ol: read("ol"), ul: read("ul") };
			}),
		);

		for (const shape of shapes) {
			expect(shape.ol, `${shape.shape}: <ol> and <ul> disagree`).toEqual(
				shape.ul,
			);
		}

		// The two shapes really are different, so the equality above is not
		// passing because everything collapsed to the same thing.
		const [bar, , rail] = shapes;
		expect(bar.ul.display).toBe("flex");
		expect(rail.ul.display).toBe("block");
	});
}

// --- 10. --cirth-spacing is the flow knob, and only the flow knob --------

// It reads as the density control and it was only half wired. `.grid` gaps
// and section margins followed it; paragraph rhythm did not, because
// --cirth-typography-spacing-vertical was declared as its own copy of
// --cirth-space-4, so a preset that opened the flow had to restate it, and every
// future preset would have had to remember. It is derived now.
//
// The other half of the contract is what deliberately does *not* follow:
// control padding, which the 44px target-size floor is computed from, and
// card padding, which is named on the space scale one step above the
// controls so a container is more generous than its contents at every
// setting of the knob. Both are asserted here, because "it did not move"
// is a promise exactly as much as "it moved" is.
//
// Set at the root, which is where the documentation says to set it and the
// only place it can work: every token that derives from it is declared at
// the root too, so substitution happens there and the result inherits.

/**
 * @param {import("@playwright/test").Page} page
 * @param {string} css
 * @param {string} [spacing]
 */
const flowRhythm = async (page, css, spacing) => {
	await setContent(
		page,
		`<style>${css}</style>` +
			(spacing ? `<style>:root { --cirth-spacing: ${spacing} }</style>` : "") +
			`<main>
				<p id="copy">Body copy.</p>
				<p id="copy2">More body copy.</p>
				<section id="section">A section.</section>
				<article id="card">On a card.</article>
				<input id="field" type="text">
			</main>`,
	);

	return page.evaluate(() => {
		const style = (/** @type {string} */ id) =>
			getComputedStyle(
				/** @type {Element} */ (document.getElementById(id)),
			);
		const root = getComputedStyle(document.documentElement);

		return {
			spacing: root.getPropertyValue("--cirth-spacing").trim(),
			// Flow: follows the knob. Since specs/container-owned-flow.md the
			// space is set on the second of two siblings, by their relation:
			// the element step between two paragraphs, the section step
			// before a section.
			paragraph: style("copy2").marginTop,
			section: style("section").marginTop,
			// Components: pinned, on purpose.
			cardPadding: style("card").paddingTop,
			fieldPadding: style("field").paddingTop,
			fieldHeight: style("field").height,
		};
	});
};

for (const [name, css] of builds) {
	for (const [spacing, expected] of [
		["1.25rem", "20px"],
		["0.75rem", "12px"],
	]) {
		test(`${name}: --cirth-spacing at ${spacing} retimes the flow and not the controls`, async ({
			page,
		}) => {
			const control = await flowRhythm(page, css);
			const dense = await flowRhythm(page, css, spacing);

			// The token is unregistered, so it holds the literal it was given;
			// what is asserted below is what the flow computed from it.
			expect(dense.spacing).toBe(spacing);

			expect(
				dense.paragraph,
				"paragraph rhythm did not follow --cirth-spacing",
			).toBe(expected);
			expect(
				Number.parseFloat(dense.section),
				"section rhythm did not follow --cirth-spacing",
			).toBeCloseTo(Number.parseFloat(expected) * 1.5, 1);
			expect(dense.paragraph).not.toBe(control.paragraph);

			expect(dense.cardPadding, "card padding followed the flow knob").toBe(
				control.cardPadding,
			);
			expect(dense.fieldPadding, "control padding followed the flow knob").toBe(
				control.fieldPadding,
			);
			expect(dense.fieldHeight, "a target size moved with the flow knob").toBe(
				control.fieldHeight,
			);
		});
	}
}

// A container stays more generous than the controls inside it at every
// setting of the knob: the relationship the card's own comment claims.
// Derived from --cirth-spacing rather than named on the scale, the two
// would have crossed the first time a preset tightened it.
for (const [name, css] of builds) {
	test(`${name}: a card stays roomier than its controls at any --cirth-spacing`, async ({
		page,
	}) => {
		for (const spacing of [undefined, "0.5rem", "2rem"]) {
			const measured = await flowRhythm(page, css, spacing);
			expect(
				Number.parseFloat(measured.cardPadding),
				`card vs control padding at --cirth-spacing: ${spacing ?? "default"}`,
			).toBeGreaterThan(Number.parseFloat(measured.fieldPadding));
		}
	});
}

// And the reason the derivation was worth making: a preset that opens the
// flow up no longer has to restate the typography token to be consistent.
// The preset here is written the way the shipped ones are, one declaration
// in Cirth's layer after the build, so the test holds whichever shipped
// preset happens to move the knob; measured against the default build,
// prose and grid gaps move together under it.
test("default: a preset retimes prose through --cirth-spacing alone", async ({
	page,
}) => {
	await setContent(
		page,
		`<style>${defaultBuild}</style><style>@layer cirth { :root { --cirth-spacing: var(--cirth-space-5); } }</style><main class="container">
			<p>Body copy.</p>
			<p id="copy">More body copy.</p>
			<div class="grid" id="grid"><div>a</div><div>b</div></div>
		</main>`,
	);

	const measured = await page.evaluate(() => {
		const root = getComputedStyle(document.documentElement);
		const copy = getComputedStyle(
			/** @type {Element} */ (document.getElementById("copy")),
		);
		const grid = getComputedStyle(
			/** @type {Element} */ (document.getElementById("grid")),
		);
		return {
			spacing: root.getPropertyValue("--cirth-spacing").trim(),
			flowElement: root
				.getPropertyValue("--cirth-flow-element")
				.trim(),
			paragraph: copy.marginTop,
			columnGap: grid.columnGap,
		};
	});

	// 1.25rem: space-5, and prose, grid and the knob all read it.
	expect(measured.flowElement).toBe(measured.spacing);
	expect(measured.paragraph).toBe("20px");
	expect(measured.columnGap).toBe("20px");
});

// --- Compact default theme typography ---------------------------------

const themeBuilds = [
	{ name: "default", css: defaultBuild, scope: "" },
	{ name: "classless", css: read("dist/cirth.classless.css"), scope: "" },
	{ name: "scoped", css: read("dist/cirth.scoped.css"), scope: "cirth" },
	{
		name: "classless scoped",
		css: read("dist/cirth.classless.scoped.css"),
		scope: "cirth",
	},
];

for (const build of themeBuilds) {
	for (const width of [390, 1440]) {
		test(`${build.name}: headings take the application sizes 26/22/20 and system-ui at ${width}px`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 900 });
			const content = `<p id="body">Body copy</p>
				<div id="display" style="font-family: var(--cirth-font-family-display)">Display</div>
				<h1 id="h1">Heading one</h1>
				<h2 id="h2">Heading two</h2>
				<h3 id="h3">Heading three</h3>`;
			await setContent(
				page,
				`<style>${build.css}</style>${
					build.scope ? `<main class="${build.scope}">${content}</main>` : `<main>${content}</main>`
				}`,
			);

			const measured = await page.evaluate(() => {
				/** @param {string} id */
				const style = (id) =>
					getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
				return {
					bodyFamily: style("body").fontFamily,
					bodySize: style("body").fontSize,
					bodyLineHeight: style("body").lineHeight,
					displayFamily: style("display").fontFamily,
					headings: ["h1", "h2", "h3"].map((id) => ({
						size: style(id).fontSize,
						weight: style(id).fontWeight,
					})),
				};
			});

			expect(measured.bodyFamily).toContain("system-ui");
			expect(measured.displayFamily).toBe(measured.bodyFamily);
			// 14px text on a 20px line; the root stays 100%
			// (specs/density-and-metrics.md).
			expect(measured.bodySize).toBe("14px");
			expect(measured.bodyLineHeight).toBe("20px");
			// One token a level (specs/density-and-metrics.md, question 1).
			expect(measured.headings).toEqual([
				{ size: "26px", weight: "600" },
				{ size: "22px", weight: "600" },
				{ size: "20px", weight: "600" },
			]);
		});
	}
}

// --- Type roles ----------------------------------------------------------

// Every element in the role table of specs/typographic-roles.md takes its
// role's size, weight, leading and ink, in every build. Help text after a
// field rendered at 14px, a bare small's size, because the small rule came
// later in the layer at the same weight as the help text's meta role.

// At application density (specs/density-and-metrics.md): 14px text on a
// 20px line, h1 26 on 32, h2 22 on 28, titles at 20, 18, 16 and 14px, labels
// and legends at 13px, the meta role at 12px. Column heads and foots take
// the medium weight, as labels do.
const lineRatio = 20 / 14;
/** @type {Record<string, [string, string, number | null, string]>} */
const roleTable = {
	h1: ["26px", "600", 32 / 26, "strong"],
	h2: ["22px", "600", 28 / 22, "strong"],
	h3: ["20px", "600", 1.25, "strong"],
	h4: ["18px", "600", 1.25, "strong"],
	h5: ["16px", "600", 1.25, "ink"],
	h6: ["14px", "600", 1.25, "ink"],
	paragraph: ["14px", "400", lineRatio, "ink"],
	cell: ["14px", "400", lineRatio, "ink"],
	definition: ["14px", "400", lineRatio, "ink"],
	option: ["14px", "400", lineRatio, "ink"],
	label: ["13px", "500", lineRatio, "ink"],
	summary: ["14px", "500", lineRatio, "ink"],
	term: ["14px", "500", lineRatio, "ink"],
	legend: ["13px", "600", lineRatio, "strong"],
	head: ["12px", "500", lineRatio, "muted"],
	foot: ["12px", "500", lineRatio, "muted"],
	caption: ["12px", "500", 1.5, "muted"],
	attribution: ["12px", "500", lineRatio, "muted"],
	help: ["12px", "500", 16 / 12, "muted"],
	code: ["12.25px", "400", null, "ink"],
	block: ["12.25px", "400", lineRatio, "ink"],
};

for (const build of themeBuilds) {
	test(`${build.name}: every element takes its type role`, async ({ page }) => {
		const content = `<h1 id="h1">One</h1><h2 id="h2">Two</h2><h3 id="h3">Three</h3>
			<h4 id="h4">Four</h4><h5 id="h5">Five</h5><h6 id="h6">Six</h6>
			<p id="paragraph">Body <code id="code">code</code></p>
			<pre><code id="block">block</code></pre>
			<form>
				<label for="field" id="label">Name</label>
				<input id="field" aria-describedby="help">
				<small id="help">Help text</small>
				<label id="option"><input type="checkbox"> Option</label>
				<fieldset><legend id="legend">Group</legend></fieldset>
			</form>
			<details><summary id="summary">Summary</summary><p>Panel</p></details>
			<dl><dt id="term">Term</dt><dd id="definition">Definition</dd></dl>
			<table>
				<thead><tr><th id="head">Head</th></tr></thead>
				<tbody><tr><td id="cell">Cell</td></tr></tbody>
				<tfoot><tr><td id="foot">Foot</td></tr></tfoot>
			</table>
			<figure><figcaption id="caption">Caption</figcaption></figure>
			<blockquote><p>Quote</p><footer id="attribution">Who</footer></blockquote>
			<span id="ink-strong" style="color: var(--cirth-ink-strong)"></span>
			<span id="ink" style="color: var(--cirth-ink)"></span>
			<span id="ink-muted" style="color: var(--cirth-muted-color)"></span>`;
		await setContent(
			page,
			`<style>${build.css}</style>${
				build.scope ? `<main class="${build.scope}">${content}</main>` : `<main>${content}</main>`
			}`,
		);

		const measured = await page.evaluate((ids) => {
			/** @param {string} id */
			const style = (id) =>
				getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
			const inks = {
				strong: style("ink-strong").color,
				ink: style("ink").color,
				muted: style("ink-muted").color,
			};
			return Object.fromEntries(
				ids.map((id) => {
					const element = style(id);
					const ink = Object.entries(inks).find(([, value]) => value === element.color);
					return [
						id,
						/** @type {[string, string, number, string]} */ ([
							element.fontSize,
							element.fontWeight,
							Number.parseFloat(element.lineHeight) / Number.parseFloat(element.fontSize),
							ink ? ink[0] : element.color,
						]),
					];
				}),
			);
		}, Object.keys(roleTable));

		for (const [id, [size, weight, leading, ink]] of Object.entries(roleTable)) {
			const [gotSize, gotWeight, gotLeading, gotInk] = measured[id];
			expect([gotSize, gotWeight, gotInk], id).toEqual([size, weight, ink]);
			if (leading !== null) expect(gotLeading, `${id} leading`).toBeCloseTo(leading, 2);
		}
	});
}

// --- Disabled, however a control is disabled -----------------------------

// specs/control-emphasis.md: a disabled control takes the neutral wash and
// is never drawn at an opacity. A checked switch disabled by its fieldset
// kept the accent, because the fieldset's branch of the disabled rule
// weighed less than the switch's own paint; Chromium's user agent drew a
// disabled select at 0.7.

const disabledControls = {
	text: "<input>",
	select: "<select><option>One</option></select>",
	textarea: "<textarea></textarea>",
	checkbox: '<input type="checkbox" checked>',
	radio: '<input type="radio" checked>',
	switch: '<input type="checkbox" role="switch" checked>',
	switchOff: '<input type="checkbox" role="switch">',
};

for (const [name, css] of builds) {
	test(`${name}: a control disabled by its fieldset looks like one disabled itself`, async ({
		page,
	}) => {
		const own = Object.entries(disabledControls)
			.map(([id, html]) => html.replace(/^<(\w+)/, `<$1 id="own-${id}" disabled`))
			.join("");
		const inherited = Object.entries(disabledControls)
			.map(([id, html]) => html.replace(/^<(\w+)/, `<$1 id="fieldset-${id}"`))
			.join("");
		await render(
			page,
			css,
			`<p>${own}</p><fieldset disabled>${inherited}</fieldset>
			<span id="wash" style="background-color: var(--cirth-disabled-surface)"></span>`,
		);

		const measured = await page.evaluate((ids) => {
			/** @param {string} id @param {string | null} [pseudo] */
			const style = (id, pseudo = null) =>
				getComputedStyle(/** @type {Element} */ (document.getElementById(id)), pseudo);
			/** @param {string} id */
			const paint = (id) => ({
				background: style(id).backgroundColor,
				border: style(id).borderTopColor,
				mark: style(id, "::before").backgroundColor,
				opacity: style(id).opacity,
			});
			return {
				wash: style("wash").backgroundColor,
				controls: ids.map((id) => ({ id, own: paint(`own-${id}`), fieldset: paint(`fieldset-${id}`) })),
			};
		}, Object.keys(disabledControls));

		for (const { id, own, fieldset } of measured.controls) {
			expect(fieldset, `${id}: disabled by its fieldset`).toEqual(own);
			expect(own.opacity, `${id}: opacity`).toBe("1");
			expect(own.background, `${id}: the disabled wash`).toBe(measured.wash);
		}
	});
}

// =========================================================================
// Round 2 Sub-lotto A.3 (A1-08, A1-09/A2-01, A3-01)
// =========================================================================

test("R2 A1-08: dialog > article holding a table keeps modal padding and is excluded from $table-card", async ({
	page,
}) => {
	const defaultCss = builds.find(([n]) => n === "default")?.[1] ?? "";
	await setContent(
		page,
		`<style>${defaultCss}</style>
		<dialog id="dlg">
			<article id="modal-panel">
				<header><h2>Records</h2></header>
				<table><thead><tr><th>Name</th></tr></thead><tbody><tr><td>api</td></tr></tbody></table>
			</article>
		</dialog>`,
	);
	await page.locator("#dlg").evaluate((d) => /** @type {HTMLDialogElement} */ (d).showModal());
	const m = await page.locator("#modal-panel").evaluate((el) => {
		const s = getComputedStyle(el);
		const hdr = getComputedStyle(/** @type {Element} */ (el.querySelector("header")));
		return {
			left: Number.parseFloat(s.paddingLeft),
			top: Number.parseFloat(s.paddingTop),
			hdrMarginLeft: Number.parseFloat(hdr.marginLeft),
		};
	});
	expect(m.left, "dialog > article keeps modal horizontal padding").toBeGreaterThanOrEqual(16);
	expect(m.top, "dialog > article keeps modal vertical padding").toBeGreaterThanOrEqual(16);
	expect(m.hdrMarginLeft, "dialog > article > header keeps full-bleed negative margin instead of $table-card reset").toBeLessThan(0);
});

test("R2 A1-09 / A2-01: nav.pagination supports buttons, span aria-current, disabled buttons and [hidden]", async ({
	page,
}) => {
	const defaultCss = builds.find(([n]) => n === "default")?.[1] ?? "";
	await setContent(
		page,
		`<style>${defaultCss}</style><main class="container">
			<nav class="pagination" aria-label="Pages"><ul>
				<li><button id="prev-btn" type="button" disabled>‹</button></li>
				<li><a id="p1-link" href="#1">1</a></li>
				<li><button id="p1-btn" type="button">1</button></li>
				<li><button id="p2-btn" type="button" aria-current="page">2</button></li>
				<li><span id="p3-cur" aria-current="page">3</span></li>
				<li><button id="hidden-btn" type="button" hidden>4</button></li>
			</ul></nav>
		</main>`,
	);
	const m = await page.evaluate(() => {
		const s = (/** @type {string} */ id) => getComputedStyle(/** @type {Element} */ (document.getElementById(id)));
		const box = (/** @type {string} */ id) => /** @type {Element} */ (document.getElementById(id)).getBoundingClientRect();
		return {
			p1Bg: s("p1-btn").backgroundColor,
			p1Shadow: s("p1-btn").boxShadow,
			p1Weight: Number.parseInt(s("p1-btn").fontWeight, 10),
			p1LinkWeight: Number.parseInt(s("p1-link").fontWeight, 10),
			p1Height: box("p1-btn").height,
			p2Bg: s("p2-btn").backgroundColor,
			p2Border: s("p2-btn").borderTopColor,
			p2Weight: Number.parseInt(s("p2-btn").fontWeight, 10),
			p3Bg: s("p3-cur").backgroundColor,
			p3Border: s("p3-cur").borderTopColor,
			prevBg: s("prev-btn").backgroundColor,
			hiddenDisplay: s("hidden-btn").display,
		};
	});
	expect(m.p1Bg, "pagination button resets primary fill to transparent").toBe("rgba(0, 0, 0, 0)");
	expect(m.p1Shadow, "pagination button drops button shadow").toBe("none");
	expect(m.p1Weight, "pagination button matches anchor font weight (400)").toBe(m.p1LinkWeight);
	expect(m.p1Height, "pagination button is 32px square").toBeCloseTo(32, 0);
	expect(m.p2Bg, "current pagination button paints current tint").not.toBe("rgba(0, 0, 0, 0)");
	expect(m.p2Border, "current pagination button paints accent border").not.toBe("rgba(0, 0, 0, 0)");
	expect(m.p2Weight, "current pagination button is semibold").toBeGreaterThanOrEqual(600);
	expect(m.p3Bg, "current pagination span matches current button tint").toBe(m.p2Bg);
	expect(m.p3Border, "current pagination span matches current button border").toBe(m.p2Border);
	expect(m.prevBg, "disabled pagination button keeps transparent fill").toBe("rgba(0, 0, 0, 0)");
	expect(m.hiddenDisplay, "hidden pagination button stays display: none").toBe("none");
});

test("R2 A3-01: classless builds do not leak class-only badge or segmented tokens", () => {
	const classlessCss = builds.find(([n]) => n === "classless")?.[1] ?? "";
	for (const token of [
		"--cirth-badge-border-radius",
		"--cirth-segmented-divider-width",
		"--cirth-segmented-background-color",
		"--cirth-segmented-border-color",
		"--cirth-segmented-selected-background-color",
		"--cirth-segmented-selected-color",
		"--cirth-segmented-selected-border-color",
	]) {
		expect(classlessCss, `classless build omits ${token}`).not.toContain(token);
	}
});
