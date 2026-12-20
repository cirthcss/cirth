const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { expect, test } = require("@playwright/test");
const {
	assertDocsBuilt,
	createServer,
	startServer,
} = require("../scripts/lib/docs-site");
const frameworks = require("../docs/src/_data/frameworks.js");
const nav = require("../docs/src/_data/nav.js");

// The documentation's indexes: the overview a reader enters by, the sidebar
// tree with Framework guides as one link and Foundations as a branch, the
// section the page belongs to, the breadcrumb above a nested page, the
// pager that stays inside a group, the two rails that stay beside the page
// and never reach the footer, and the outline that folds a long page's
// subsections under their sections.

assertDocsBuilt("docs-navigation.spec");

/** @type {import("node:http").Server} */
let server;
/** @type {string} */
let origin;

test.beforeAll(async () => {
	server = createServer();
	origin = await startServer(server);
});

test.afterAll(() => {
	server.close();
});

const sidebarGroups = (/** @type {import("@playwright/test").Page} */ page) =>
	page.locator(".docs-sidebar details.docs-nav-group").evaluateAll((groups) =>
		groups.map((group) => ({
			name: group.querySelector(":scope > summary")?.textContent?.trim(),
			open: /** @type {HTMLDetailsElement} */ (group).open,
		})),
	);

test("Framework guides is one link; its guides are chosen on it and placed by the breadcrumb", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto(`${origin}/content/link/`, { waitUntil: "networkidle" });

	// Every group is a native disclosure, and only the one holding the page
	// arrives open.
	const groups = await sidebarGroups(page);
	expect(groups.map((group) => group.name)).toEqual(nav.sidebar.map((group) => group.text));
	expect(groups.filter((group) => group.open).map((group) => group.name)).toEqual(["Text and data"]);

	// No tree of stacks: Framework guides is one link, the only branch is
	// Foundations, and no guide is listed in the index.
	const guidesLink = page.locator('.docs-sidebar a[href="/framework-guides"]');
	await expect(guidesLink).toHaveCount(1);
	await expect(page.locator(".docs-sidebar .docs-nav-branch")).toHaveCount(1);
	await expect(page.locator(".docs-sidebar .docs-nav-branch > a")).toHaveAttribute("href", "/foundations/");
	for (const guide of frameworks.guides) {
		await expect(page.locator(`.docs-sidebar a[href="${guide.link}"]`), guide.name).toHaveCount(0);
	}
	// The index lists every guide, by category, so none is lost.
	await page.goto(`${origin}/framework-guides/`, { waitUntil: "networkidle" });
	for (const guide of frameworks.guides) {
		await expect(page.locator(`.docs-content a[href="${guide.link}"]`).first(), guide.name).toBeAttached();
	}

	// On a guide, Start arrives open and Framework guides is the current
	// section, "true", not the page.
	await page.goto(`${origin}/installation/django/`, { waitUntil: "networkidle" });
	expect((await sidebarGroups(page)).filter((group) => group.open).map((group) => group.name)).toEqual(["Start"]);
	await expect(guidesLink).toHaveAttribute("aria-current", "true");
	await expect(page.locator('.docs-sidebar a[aria-current="page"]')).toHaveCount(0);
	await expect(guidesLink).toBeInViewport();
	await page.goto(`${origin}/framework-guides/`, { waitUntil: "networkidle" });
	await expect(guidesLink).toHaveAttribute("aria-current", "page");

	// Foundations is a branch read in order: its own link, and a toggle
	// beside it that folds its pages. The link is never inside the summary.
	await page.goto(`${origin}/foundations/borders/`, { waitUntil: "networkidle" });
	const branch = page.locator(".docs-sidebar .docs-nav-branch");
	await expect(branch.locator("summary a")).toHaveCount(0);
	await expect(branch.locator(":scope > details")).toHaveAttribute("open", "");
	await expect(page.locator('.docs-sidebar a[aria-current="page"]')).toHaveText("Borders and radii");
	const toggle = branch.locator(":scope > details > summary");
	await expect(toggle).toHaveAccessibleName("Foundations pages");
	await toggle.focus();
	await page.keyboard.press("Enter");
	await expect(branch.locator(":scope > details")).not.toHaveAttribute("open", "");
	await page.keyboard.press("Enter");
	await expect(branch.locator(":scope > details")).toHaveAttribute("open", "");
});

test("the compact menu is the sidebar's tree", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${origin}/installation/laravel/`, { waitUntil: "networkidle" });

	const read = (/** @type {string} */ root) =>
		page.locator(`${root} a`).evaluateAll((links) => links.map((link) => [link.getAttribute("href"), link.getAttribute("aria-current")]));
	expect(await read(".docs-mobile-nav nav")).toEqual(await read(".docs-sidebar nav"));
	await page.locator(".docs-mobile-nav > summary").click();
	await expect(page.locator('.docs-mobile-nav a[aria-current="true"]')).toHaveText("Framework guides");
	await expect(page.locator('.docs-mobile-nav a[aria-current="true"]')).toBeVisible();
});

test("every guide names Framework guides and its category above its title", async ({ page }) => {
	// Every guide, one page load each.
	test.setTimeout(120_000);
	for (const guide of frameworks.guides) {
		await page.goto(`${origin}${guide.link}/`, { waitUntil: "networkidle" });
		const trail = page.locator('.docs-content > nav[aria-label="breadcrumb"]');
		await expect(trail, guide.id).toHaveCount(1);
		await expect(trail.locator("ol > li")).toHaveCount(3);
		// The category has no page: its crumb is its heading on Framework guides.
		await expect(trail.locator("li a")).toHaveText(["Framework guides", guide.categoryText]);
		expect(await trail.locator("li a").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual([
			"/framework-guides/",
			`/framework-guides/#guides-${guide.category}`,
		]);
		await expect(trail.locator('li[aria-current="page"]')).toHaveText(guide.name);
		// Before the title, not after it: the trail, the project's card, the h1.
		expect(
			await trail.evaluate((element) => [element.nextElementSibling?.className, element.nextElementSibling?.nextElementSibling?.tagName]),
		).toEqual(["docs-project", "H1"]);
	}
	// A page that is not nested carries none.
	await page.goto(`${origin}/installation/`, { waitUntil: "networkidle" });
	await expect(page.locator('nav[aria-label="breadcrumb"]')).toHaveCount(0);
});

// --- The reading order -------------------------------------------------

/**
 * A group's own entries in the rendered sidebar: its pages, not the guides
 * nested under one of them.
 * @param {import("@playwright/test").Page} page
 * @param {string} name
 */
const groupPages = (page, name) =>
	page
		.locator(".docs-sidebar details.docs-nav-group")
		.filter({ has: page.locator(`:scope > summary:text-is("${name}")`) })
		.locator(":scope > ul > li > a")
		.evaluateAll((links) => links.map((link) => [link.textContent?.trim(), link.getAttribute("href")]));

test("the index runs from starting to the reference, the visual system and the project", async ({ page }) => {
	await page.goto(`${origin}/why-cirth/`, { waitUntil: "networkidle" });
	const groups = await sidebarGroups(page);
	expect(groups.map((group) => group.name)).toEqual([
		"Start",
		"Text and data",
		"Forms",
		"Components",
		"Layout and composition",
		"Utilities",
		"Patterns",
		"Design and customization",
		"Guides",
		"Project",
	]);
	expect(await groupPages(page, "Start")).toEqual([
		["Overview", "/docs/"],
		["Reference", "/reference/"],
		["Installation", "/installation"],
		["Why Cirth", "/why-cirth"],
		["Compatibility", "/compatibility"],
		["Package and builds", "/package"],
		["Framework guides", "/framework-guides"],
	]);
	// Labels a reader searches for, each at its old address.
	const text = await groupPages(page, "Text and data");
	expect(text[0]).toEqual(["Text and headings", "/content/typography"]);
	expect(text.at(-1)).toEqual(["Breaks and hidden content", "/content/misc"]);
	const components = await groupPages(page, "Components");
	for (const entry of [["Dialog", "/components/modal"], ["Navigation", "/components/nav"], ["Notices", "/components/notice"]]) {
		expect(components).toContainEqual(entry);
	}
	expect(components.map(([, link]) => link)).not.toContain("/components/group");
	expect(await groupPages(page, "Layout and composition")).toEqual([
		["Document", "/layout/document"],
		["Landmarks", "/layout/landmarks"],
		["Container", "/layout/container"],
		["Section", "/layout/section"],
		["Grid", "/layout/grid"],
		["Row", "/layout/row"],
		["Actions", "/layout/actions"],
		["Group", "/components/group"],
		["Toolbar", "/layout/toolbar"],
		["Overflow auto", "/layout/overflow-auto"],
		["Application shell", "/layout/shell"],
	]);
	expect(await groupPages(page, "Design and customization")).toEqual([
		["Customization", "/customization"],
		["Foundations", "/foundations/"],
		["Token reference", "/tokens"],
		["Colour schemes and themes", "/themes"],
		["Presets", "/presets"],
		["Editorial layer", "/editorial"],
	]);
	// Upgrading is about the project's releases, not about starting: it
	// leads the Project group, at the same address.
	expect(await groupPages(page, "Project")).toEqual([
		["Upgrading", "/upgrading"],
		["About", "/about"],
		["Contributions", "/contributions"],
		["Brand", "/brand"],
		["Attributions", "/attributions"],
		["Markup comparison", "/markup-comparison"],
	]);
	const upgrading = await page.request.get(`${origin}/upgrading/`);
	expect(upgrading.status()).toBe(200);
	expect(await upgrading.text()).not.toMatch(/http-equiv="refresh"/);
	// Each page is titled as the index names it.
	for (const [url, title] of [
		["/components/modal/", "Dialog"],
		["/components/nav/", "Navigation"],
		["/components/notice/", "Notices"],
		["/content/typography/", "Text and headings"],
		["/foundations/typography/", "Type system"],
		["/content/misc/", "Breaks and hidden content"],
		["/themes/", "Colour schemes and themes"],
	]) {
		await page.goto(`${origin}${url}`, { waitUntil: "domcontentloaded" });
		await expect(page.locator(".docs-content > h1"), url).toHaveText(title);
	}
});

test("Docs opens the overview and marks the section; Get started installs; Examples stays", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto(`${origin}/`, { waitUntil: "networkidle" });
	const main = page.locator('.docs-header nav[aria-label="main navigation"]');
	const docs = main.locator("a", { hasText: /^Docs$/ });
	await expect(docs).toHaveAttribute("href", "/docs/");
	await expect(main.locator(".docs-nav-item a")).toHaveText(["Docs", "Recipes", "Examples", /^Source/]);
	// The drawer on a narrow screen lists the same link.
	await expect(page.locator('[data-docs-menu-drawer] a', { hasText: /^Docs$/ })).toHaveAttribute("href", "/docs/");
	// The logo goes home; every "Get started" on the home page and in the
	// footer installs; the footer also offers the overview.
	await expect(page.locator(".docs-header a.docs-brand")).toHaveAttribute("href", "/");
	const starts = page.locator("a", { hasText: /^Get started$/ });
	expect(await starts.count()).toBeGreaterThanOrEqual(3);
	for (const href of await starts.evaluateAll((links) => links.map((link) => link.getAttribute("href")))) {
		expect(href).toBe("/installation");
	}
	await expect(page.locator(".docs-footer a", { hasText: /^Documentation overview$/ })).toHaveAttribute("href", "/docs/");
	// /get-started/ still forwards to Installation.
	expect(await (await page.request.get(`${origin}/get-started/`)).text()).toContain('<link rel="canonical" href="/installation/"');

	// "page" where it opens the page, "true" on the rest of its section,
	// nothing elsewhere.
	await page.goto(`${origin}/docs/`, { waitUntil: "domcontentloaded" });
	await expect(docs).toHaveAttribute("aria-current", "page");
	for (const url of ["/installation/", "/why-cirth/", "/installation/django/", "/foundations/borders/", "/upgrading/"]) {
		await page.goto(`${origin}${url}`, { waitUntil: "domcontentloaded" });
		await expect(docs, url).toHaveAttribute("aria-current", "true");
	}
	const recipes = main.locator("a", { hasText: /^Recipes$/ });
	await page.goto(`${origin}/recipes/`, { waitUntil: "domcontentloaded" });
	await expect(recipes).toHaveAttribute("aria-current", "page");
	await expect(docs).not.toHaveAttribute("aria-current", /.*/);
	await page.goto(`${origin}/`, { waitUntil: "domcontentloaded" });
	await expect(docs).not.toHaveAttribute("aria-current", /.*/);

	// Examples keeps its place and its page: the application in preparation.
	const examples = main.locator("a", { hasText: /^Examples$/ });
	await expect(examples).toHaveAttribute("href", "/examples");
	await page.goto(`${origin}/examples/`, { waitUntil: "domcontentloaded" });
	await expect(examples).toHaveAttribute("aria-current", "page");
	await expect(page.locator("main")).toContainText("Coming soon");
});

/**
 * The pager as rendered: each link's href, rel and two lines.
 * @param {import("@playwright/test").Page} page
 */
const pagerOf = (page) =>
	page.locator(".docs-prev-next a").evaluateAll((links) =>
		links.map((link) => ({
			rel: link.getAttribute("rel"),
			href: link.getAttribute("href"),
			label: link.querySelector("small")?.textContent?.trim(),
			title: link.querySelector("strong")?.textContent?.trim(),
		})),
	);

test("the pager stays inside a group, and names where it leads", async ({ page }) => {
	const expected = {
		"/installation/": [
			{ rel: "next", href: "/why-cirth", label: "Next · Start →", title: "Why Cirth" },
		],
		"/why-cirth/": [
			{ rel: "prev", href: "/installation", label: "← Previous · Start", title: "Installation" },
			{ rel: "next", href: "/compatibility", label: "Next · Start →", title: "Compatibility" },
		],
		"/framework-guides/": [
			{ rel: "prev", href: "/package", label: "← Previous · Start", title: "Package and builds" },
		],
		"/content/typography/": [
			{ rel: "next", href: "/content/link", label: "Next · Text and data →", title: "Link" },
		],
		"/content/misc/": [
			{ rel: "prev", href: "/content/embedded", label: "← Previous · Text and data", title: "Embedded content" },
		],
		"/customization/": [
			{ rel: "next", href: "/foundations/", label: "Next · Design and customization →", title: "Foundations" },
		],
		"/foundations/depth-and-motion/": [
			{ rel: "prev", href: "/foundations/borders", label: "← Previous · Design and customization", title: "Borders and radii" },
			{ rel: "next", href: "/tokens", label: "Next · Design and customization →", title: "Token reference" },
		],
		"/upgrading/": [
			{ rel: "next", href: "/about", label: "Next · Project →", title: "About" },
		],
	};
	for (const [url, links] of Object.entries(expected)) {
		await page.goto(`${origin}${url}`, { waitUntil: "domcontentloaded" });
		expect(await pagerOf(page), url).toEqual(links);
	}
	// The overview and the reference index offer their destinations, not a
	// chain through the site.
	for (const url of ["/docs/", "/reference/"]) {
		await page.goto(`${origin}${url}`, { waitUntil: "domcontentloaded" });
		await expect(page.locator(".docs-prev-next"), url).toHaveCount(0);
	}
});

test("every guide steps back to Framework guides and on to the reference", async ({ page }) => {
	expect(frameworks.guides).toHaveLength(frameworks.count);
	for (const { link, name } of frameworks.guides) {
		await page.goto(`${origin}${link}/`, { waitUntil: "domcontentloaded" });
		expect(await pagerOf(page), name).toEqual([
			{ rel: "prev", href: "/framework-guides", label: "← Previous · Start", title: "Framework guides" },
			{ rel: "next", href: "/reference/", label: "Next · Start →", title: "Reference" },
		]);
		// The breadcrumb: Framework guides, the guide's category, the guide.
		await expect(page.locator(".docs-breadcrumb li")).toHaveText(["Framework guides", /\S/, name]);
	}
});

test("no page's pager leaves its group, leads to a guide or a category, or to a page that is not there", async ({
	page,
	browserName,
}) => {
	// Markup, read off every page: one engine reads it as well as three.
	test.skip(browserName !== "chromium", "markup check");
	const guideLinks = new Set(frameworks.guides.map((guide) => guide.link));
	const readingLinks = nav.readingOrder.map((entry) => entry.link);
	expect(readingLinks.filter((link) => guideLinks.has(link))).toEqual([]);
	// Every page the sidebar lists is in the reading order, a guide, the
	// overview or the reference index, and nothing else is.
	const listed = nav.sidebar.flatMap((group) =>
		group.items.flatMap((item) => [item.link, ...(item.items ?? []).flatMap((child) => ("items" in child ? child.items : [child]).map((entry) => entry.link))]),
	);
	expect([...readingLinks, ...guideLinks, "/docs/", "/reference/"].sort()).toEqual([...listed].sort());
	expect(nav.pager["/docs/"]).toBeUndefined();
	expect(nav.pager["/reference/"]).toBeUndefined();

	const groupOf = new Map(nav.readingOrder.map((entry) => [entry.link, entry.group]));
	const routes = new Set();
	for (const url of Object.keys(nav.pager)) {
		const response = await page.request.get(`${origin}${url}`);
		expect(response.status(), url).toBe(200);
		routes.add(url);
		const html = await response.text();
		const pager = /<nav class="docs-prev-next"[\s\S]*?<\/nav>/.exec(html)?.[0] ?? "";
		const links = [...pager.matchAll(/<a href="([^"]+)" rel="(prev|next)">/g)].map(([, href, rel]) => ({ href, rel }));
		const { prev, next } = nav.pager[url];
		expect(links, url).toEqual([
			...(prev ? [{ href: prev.link, rel: "prev" }] : []),
			...(next ? [{ href: next.link, rel: "next" }] : []),
		]);
		const own = groupOf.get(url.replace(/\/$/, "")) ?? groupOf.get(url);
		for (const entry of [prev, next].filter(Boolean)) {
			const { link, group } = /** @type {{ link: string, group: string }} */ (entry);
			expect(guideLinks.has(link), `${url} leads to the guide ${link}`).toBe(false);
			if (own) expect(group, `${url} leads out of its group to ${link}`).toBe(own);
		}
	}
	// A category heading (Build tools) has no route and is never a link.
	for (const group of frameworks.groups) {
		expect(Object.values(nav.pager).flatMap(({ prev, next }) => [prev?.text, next?.text])).not.toContain(group.text);
	}
	// Every link a pager makes lands on a page.
	for (const { link } of nav.readingOrder) expect(routes.has(link.endsWith("/") ? link : `${link}/`), link).toBe(true);
});

test("the pages that moved still forward, and carry no pager", async ({ page }) => {
	for (const { from, to } of nav.redirects) {
		const response = await page.request.get(`${origin}${from}`);
		expect(response.status(), from).toBe(200);
		const html = await response.text();
		expect(html, from).toContain(`<link rel="canonical" href="${to}"`);
		expect(html, from).not.toContain("docs-prev-next");
		const target = await page.request.get(`${origin}${to.replace(/#.*$/, "")}`);
		expect(target.status(), `${from} -> ${to}`).toBe(200);
	}
});

// The preview of the unreleased line is served under /next/ (deploy-docs.yml).
// Every pager link is root-relative, which is the shape Eleventy's base
// plugin rewrites, so under /next/ they stay inside /next/. Built for real,
// into a directory of its own: the build cleans and indexes only the output
// it is given, so docs/dist, which the other specs are reading, is untouched.
test("under /next/, the pager, Docs and the overview stay inside the preview", async ({ browserName }) => {
	test.skip(browserName !== "chromium", "a build, not a rendering");
	test.setTimeout(120_000);
	const root = path.join(__dirname, "..");
	const scratch = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "cirth-next-"));
	const site = path.join(scratch, "next");
	try {
		execFileSync(process.execPath, ["node_modules/@11ty/eleventy/cmd.cjs", "--config=docs/eleventy.config.js", "--quiet", `--output=${site}`], {
			cwd: root,
			env: { ...process.env, GITHUB_PAGES: "true", DOCS_VARIANT: "next" },
			stdio: "pipe",
		});
		const read = (/** @type {string} */ url) => fs.readFileSync(path.join(site, url, "index.html"), "utf8");
		const pager = (/** @type {string} */ url) =>
			[.../<nav class="docs-prev-next"[\s\S]*?<\/nav>/.exec(read(url))?.[0].matchAll(/href="([^"]+)" rel="(prev|next)"/g) ?? []].map(
				([, href, rel]) => `${rel} ${href}`,
			);
		expect(pager("installation")).toEqual(["next /cirth/next/why-cirth"]);
		expect(pager("why-cirth")).toEqual(["prev /cirth/next/installation", "next /cirth/next/compatibility"]);
		expect(pager("framework-guides")).toEqual(["prev /cirth/next/package"]);
		expect(pager("foundations/borders")).toEqual(["prev /cirth/next/foundations/spacing", "next /cirth/next/foundations/depth-and-motion"]);
		expect(pager("docs")).toEqual([]);
		expect(pager("reference")).toEqual([]);
		for (const index of [0, Math.floor(frameworks.guides.length / 2), frameworks.guides.length - 1]) {
			const guide = frameworks.guides[index];
			const slug = guide.link.replace(/^\//, "");
			expect(pager(slug), guide.name).toEqual(["prev /cirth/next/framework-guides", "next /cirth/next/reference/"]);
			expect(read(slug), guide.name).toMatch(/class="docs-breadcrumb"[\s\S]*?href="\/cirth\/next\/framework-guides\/"/);
		}
		expect(read("installation")).toMatch(/<a href="\/cirth\/next\/docs\/"[^>]*>Docs<\/a>/);
		// The overview's destinations stay inside the preview too.
		const overview = read("docs");
		for (const href of ["/cirth/next/installation", "/cirth/next/reference/", "/cirth/next/foundations/", "/cirth/next/customization", "/cirth/next/patterns/", "/cirth/next/recipes"]) {
			expect(overview).toContain(`href="${href}"`);
		}
		// So do the reference index's links.
		expect(read("reference")).toContain('href="/cirth/next/content/typography"');
		// The copies on the home page load their stylesheets from inside the
		// preview too.
		expect(read("")).toContain('href="/cirth/next/styles/generated/cirth-lab-scoped.css"');
	} finally {
		fs.rmSync(scratch, { recursive: true, force: true });
	}
});

/**
 * Where the two rails, the layout and the footer are, at the bottom of a
 * page.
 * @param {import("@playwright/test").Page} page
 */
const railsAtBottom = (page) =>
	page.evaluate(async () => {
		window.scrollTo(0, document.documentElement.scrollHeight);
		await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		const box = (/** @type {string} */ selector) => {
			const element = document.querySelector(selector);
			if (!element) return null;
			const rect = element.getBoundingClientRect();
			const style = getComputedStyle(element);
			return {
				top: rect.top,
				bottom: rect.bottom,
				scrollHeight: element.scrollHeight,
				clientHeight: element.clientHeight,
				overflowY: style.overflowY,
				position: style.position,
				overscroll: style.overscrollBehaviorY,
			};
		};
		return {
			sidebar: box(".docs-sidebar"),
			toc: box(".docs-toc"),
			layout: box(".docs-layout"),
			footer: box(".docs-footer"),
			viewport: window.innerHeight,
			pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
		};
	});

test("the rails stop before the footer and scroll inside themselves", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 1000 });

	for (const url of ["/content/link/", "/utilities/sr-only/", "/compatibility/"]) {
		await page.goto(`${origin}${url}`, { waitUntil: "networkidle" });
		// Every group open: the longest the index can be.
		await page.evaluate(() => {
			for (const group of document.querySelectorAll(".docs-sidebar details")) {
				/** @type {HTMLDetailsElement} */ (group).open = true;
			}
		});
		const at = await railsAtBottom(page);
		if (!at.sidebar || !at.layout || !at.footer) throw new Error(`${url}: missing shell`);

		for (const [name, rail] of /** @type {const} */ ([["sidebar", at.sidebar], ["toc", at.toc]])) {
			if (!rail) continue;
			expect(rail.position, `${url} ${name} sticks`).toBe("sticky");
			expect(rail.overflowY, `${url} ${name} scrolls inside`).toBe("auto");
			expect(rail.overscroll, `${url} ${name} keeps its scroll`).toBe("contain");
			// Never taller than the window, never past the layout, never
			// under the footer.
			expect(rail.bottom - rail.top, `${url} ${name} height`).toBeLessThanOrEqual(at.viewport);
			expect(rail.bottom, `${url} ${name} ends inside the layout`).toBeLessThanOrEqual(at.layout.bottom + 0.5);
			expect(rail.bottom, `${url} ${name} ends before the footer`).toBeLessThanOrEqual(at.footer.top + 0.5);
		}
		// With every group open the index is longer than its rail, and it is
		// the rail that scrolls, not the page.
		expect(at.sidebar.scrollHeight, `${url} sidebar overflows its rail`).toBeGreaterThan(at.sidebar.clientHeight);
		expect(at.pageOverflow, `${url} horizontal overflow`).toBeLessThanOrEqual(0);
	}

	// And it scrolls: the last entry can be brought into the rail's view
	// without the page moving.
	await page.goto(`${origin}/content/link/`, { waitUntil: "networkidle" });
	await page.evaluate(() => {
		for (const group of document.querySelectorAll(".docs-sidebar details")) {
			/** @type {HTMLDetailsElement} */ (group).open = true;
		}
	});
	const before = await page.evaluate(() => window.scrollY);
	await page.locator(".docs-sidebar").evaluate((rail) => {
		rail.scrollTop = rail.scrollHeight;
	});
	await expect(page.locator(".docs-sidebar a").last()).toBeInViewport();
	expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("a long outline folds its subsections, and the spy opens the one being read", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	// The longest outline on the site.
	await page.goto(`${origin}/customization/`, { waitUntil: "networkidle" });

	const toc = page.locator(".docs-toc");
	const groups = toc.locator("details[data-toc-group]");
	expect(await groups.count()).toBeGreaterThan(1);
	// Each section's subsections sit under its own link.
	const nested = await toc.locator(".docs-toc-branch").first().evaluate((branch) => ({
		link: branch.querySelector(":scope > a")?.getAttribute("href"),
		children: branch.querySelectorAll(":scope > details li a").length,
	}));
	expect(nested.link).toMatch(/^#/);
	expect(nested.children).toBeGreaterThan(0);

	// Read a subsection: its section opens and its entry is current, in the
	// rail's view.
	const target = await toc.locator(".docs-toc-branch details li a").nth(2).getAttribute("data-slug");
	await page.locator(`.docs-content [id="${target}"]`).evaluate((heading) => {
		window.scrollTo(0, heading.getBoundingClientRect().top + window.scrollY - 60);
	});
	await expect(toc.locator(`a[data-slug="${target}"]`)).toHaveAttribute("aria-current", "true");
	const owner = toc.locator(`a[data-slug="${target}"]`).locator("xpath=ancestor::details[1]");
	await expect(owner).toHaveAttribute("open", "");
	await expect(toc.locator(`a[data-slug="${target}"]`)).toBeInViewport();

	// The compact outline is the same tree.
	const hrefs = (/** @type {string} */ root) =>
		page.locator(`${root} a`).evaluateAll((links) => links.map((link) => link.getAttribute("href")));
	expect(await hrefs(".docs-toc-top nav")).toEqual(await hrefs(".docs-toc nav"));
});

test("the server-rendered outline keeps a static current rail without JavaScript", async ({
	browser,
}) => {
	const context = await browser.newContext({
		javaScriptEnabled: false,
		viewport: { width: 1440, height: 1000 },
	});
	const page = await context.newPage();
	await page.goto(`${origin}/customization/`, { waitUntil: "domcontentloaded" });

	const toc = page.locator("#docs-toc-nav");
	await expect(toc).not.toHaveAttribute("data-toc-marker-ready", "");
	await expect(toc.locator('.docs-toc-marker[aria-hidden="true"]')).toHaveCount(1);
	await expect(toc.locator('[data-toc-link][aria-current="true"]')).toHaveCount(1);
	// Without the script the library's bar, the entry's ::after, is the
	// marker (specs/navigation-and-links.md).
	const fallback = await toc
		.locator('[data-toc-link][aria-current="true"]')
		.evaluate((element) => {
			const style = getComputedStyle(element, "::after");
			return {
				color: style.borderInlineStartColor,
				style: style.borderInlineStartStyle,
				width: Number.parseFloat(style.borderInlineStartWidth),
			};
		});
	expect(fallback.style).toBe("solid");
	expect(fallback.width).toBeGreaterThan(0);
	expect(fallback.color).not.toBe("rgba(0, 0, 0, 0)");

	await context.close();
});

test("the outline marker follows aria-current from start through hash, resize, and page end", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto(`${origin}/customization/`, { waitUntil: "networkidle" });

	const toc = page.locator("#docs-toc-nav");
	const marker = toc.locator(".docs-toc-marker");
	await expect(toc).toHaveAttribute("data-toc-marker-ready", "");
	await expect(marker).toHaveAttribute("aria-hidden", "true");

	const markerState = () =>
		page.evaluate(() => {
			const nav = document.querySelector("#docs-toc-nav");
			const indicator = nav?.querySelector(".docs-toc-marker");
			const active = nav?.querySelector('[data-toc-link][aria-current="true"]');
			if (!(nav instanceof HTMLElement) || !(indicator instanceof HTMLElement) || !(active instanceof HTMLElement)) {
				throw new Error("missing active outline marker");
			}
			const markerBox = indicator.getBoundingClientRect();
			const linkBox = active.getBoundingClientRect();
			const navStyle = getComputedStyle(nav);
			return {
				active: active.dataset.slug,
				alignment: markerBox.top + markerBox.height / 2 - (linkBox.top + linkBox.height / 2),
				color: navStyle.getPropertyValue("--docs-toc-marker-color").trim(),
				height: navStyle.getPropertyValue("--docs-toc-marker-height").trim(),
				position: navStyle.getPropertyValue("--docs-toc-marker-y").trim(),
				primary: navStyle.getPropertyValue("--cirth-primary-text").trim(),
				transitionDurations: getComputedStyle(indicator).transitionDuration
					.split(",")
					.map((value) => value.trim()),
				width: markerBox.width,
			};
		});

	const first = await markerState();
	expect(first.active).toBe(await toc.locator("[data-toc-link]").first().getAttribute("data-slug"));
	expect(Math.abs(first.alignment)).toBeLessThanOrEqual(0.5);
	expect(first.color).toBe(first.primary);
	expect(first.height).toBe("1.125rem");
	expect(first.position).toMatch(/px$/);
	expect(first.width).toBe(2);
	expect(first.transitionDurations.every((duration) => duration === "0s")).toBe(true);

	const links = toc.locator("[data-toc-link]");
	const hashTarget = links.nth(Math.floor((await links.count()) / 2));
	const hashSlug = await hashTarget.getAttribute("data-slug");
	await page.evaluate((slug) => {
		location.hash = /** @type {string} */ (slug);
	}, hashSlug);
	await expect(hashTarget).toHaveAttribute("aria-current", "true");
	const afterHash = await markerState();
	expect(afterHash.active).toBe(hashSlug);
	expect(Math.abs(afterHash.alignment)).toBeLessThanOrEqual(0.5);

	const settledScroll = await page.evaluate(() => window.scrollY);
	await page.waitForTimeout(250);
	const scrollAfterSettle = await page.evaluate(() => window.scrollY);
	const devicePixel = await page.evaluate(() => 1 / window.devicePixelRatio);
	// Engines may finish fragment alignment on the adjacent device pixel.
	// Anything beyond that would be a visible page jump caused by the spy.
	expect(Math.abs(scrollAfterSettle - settledScroll)).toBeLessThanOrEqual(
		devicePixel,
	);

	await page.setViewportSize({ width: 1360, height: 840 });
	// Reflow may place a neighbouring heading at the reading threshold. The
	// semantic current link, rather than the old hash, remains authoritative.
	const afterResizeCurrent = toc.locator('[data-toc-link][aria-current="true"]');
	await expect(afterResizeCurrent).toHaveCount(1);
	// ResizeObserver and scroll callbacks settle on animation frames, and the
	// reflow can move the reading position for a few of them (scroll
	// anchoring, then the spy's own scroll callback), so the current link
	// itself may change after a first sample that already looked aligned.
	// Wait until two samples two frames apart agree on the current link and
	// the marker sits on it, then compare against that settled state.
	const twoFrames = () =>
		page.evaluate(
			() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
		);
	/** @type {Awaited<ReturnType<typeof markerState>> | undefined} */
	let settled;
	await expect
		.poll(async () => {
			const before = await markerState();
			await twoFrames();
			settled = await markerState();
			return before.active === settled.active && Math.abs(settled.alignment) <= 0.5;
		})
		.toBe(true);
	const afterResize = /** @type {Awaited<ReturnType<typeof markerState>>} */ (settled);
	await expect(
		toc.locator(
			`[data-toc-link][data-slug="${afterResize.active}"][aria-current="true"]`,
		),
	).toHaveCount(1);
	expect(Math.abs(afterResize.alignment)).toBeLessThanOrEqual(0.5);

	await page.evaluate(() => window.scrollTo(0, document.scrollingElement?.scrollHeight ?? 0));
	const last = links.last();
	await expect(last).toHaveAttribute("aria-current", "true");
	const atEnd = await markerState();
	expect(atEnd.active).toBe(await last.getAttribute("data-slug"));
	expect(Math.abs(atEnd.alignment)).toBeLessThanOrEqual(0.5);
});

test("the outline marker animates transform only when motion is allowed", async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto(`${origin}/customization/`, { waitUntil: "networkidle" });
	const toc = page.locator("#docs-toc-nav");
	await expect(toc).toHaveAttribute("data-toc-marker-ready", "");
	await page.waitForTimeout(300);

	const target = toc.locator("[data-toc-link]").nth(3);
	const slug = await target.getAttribute("data-slug");
	const transitions = await page.evaluate(async (targetSlug) => {
		const heading = document.getElementById(/** @type {string} */ (targetSlug));
		const marker = document.querySelector(".docs-toc-marker");
		if (!heading || !(marker instanceof HTMLElement)) throw new Error("missing outline target");
		heading.scrollIntoView({ block: "start" });
		await new Promise((resolve) => requestAnimationFrame(resolve));
		await new Promise((resolve) => requestAnimationFrame(resolve));
		return marker
			.getAnimations()
			.filter((animation) => animation instanceof CSSTransition)
			.map((animation) => /** @type {CSSTransition} */ (animation).transitionProperty);
	}, slug);

	expect(transitions).toContain("transform");
	await expect(target).toHaveAttribute("aria-current", "true");
});

test("a fragment lands under the sticky header, not behind it", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto(`${origin}/compatibility/`, { waitUntil: "networkidle" });
	const link = page.locator(".docs-toc nav > ul > li > a").nth(2);
	const slug = await link.getAttribute("data-slug");
	await link.click();
	await page.waitForTimeout(300);
	const geometry = await page.evaluate((id) => ({
		header: /** @type {Element} */ (document.querySelector(".docs-header")).getBoundingClientRect().bottom,
		heading: /** @type {Element} */ (document.getElementById(/** @type {string} */ (id))).getBoundingClientRect().top,
	}), slug);
	expect(geometry.heading).toBeGreaterThanOrEqual(geometry.header);
});

test("Installation is a linear quickstart, with guides kept separate", async ({ page }) => {
	await page.goto(`${origin}/installation/`, { waitUntil: "networkidle" });
	const content = page.locator(".docs-content");
	await expect(content.locator(":scope > h2")).toHaveText([
		/Quickstart/,
		/Prerequisites/,
		/Choose a loading method/,
		/CDN/,
		/Package manager/,
		/Minimal page/,
		/Expected result/,
		/Verify that Cirth is active/,
		/Advanced builds/,
		/Guides/,
		/Common problems/,
		/Next steps/,
	]);
	// The quickstart comes first: one rendered result and one complete page
	// source, which the later sections explain rather than repeat.
	await expect(content.locator(".docs-demo")).toHaveCount(1);
	await expect(content.locator("pre", { hasText: "<!doctype html>" })).toHaveCount(1);
	// One CDN snippet on the page.
	await expect(content.locator("pre", { hasText: "cdn.jsdelivr.net" })).toHaveCount(1);
	// The catalogue is a separate page, linked with its data-driven count.
	await expect(content.locator(".docs-guide-grid")).toHaveCount(0);
	await expect(content.locator('a[href="/framework-guides"]')).toHaveCount(3);
	await expect(content).toContainText(`${frameworks.count} build tools`);
	// Four steps, then the explanations: nothing after them is needed to
	// finish installing.
	await expect(content.locator(":scope > h3").first()).toHaveText(/^1\. Load the stylesheet/);
	expect(
		await content.evaluate((element) => {
			const children = [...element.children];
			const from = children.findIndex((child) => child.id === "quickstart");
			const to = children.findIndex((child) => child.id === "prerequisites");
			// The heading's text, without the anchor link markdown-it-anchor adds.
			return children.slice(from, to).filter((child) => child.tagName === "H3").map((child) => child.firstChild?.textContent?.trim());
		}),
	).toEqual(["1. Load the stylesheet", "2. Save a page", "3. Check the result", "4. Continue"]);
	// Terms required by a beginner are introduced in the quickstart.
	await expect(content).toContainText("A package manager");
	await expect(content).toContainText("The head is the part of an HTML document");
	await expect(content).toContainText("Pinning a version");

	// The guides that moved forward to where they are now.
	for (const [from, to] of [
		["/installation/spring-boot-thymeleaf/", "/installation/spring-boot/#thymeleaf"],
		["/installation/spring-boot-jsp/", "/installation/spring-boot/#jsp"],
		["/installation/remix/", "/installation/react-router/"],
	]) {
		const moved = await (await page.request.get(`${origin}${from}`)).text();
		expect(moved, from).toMatch(new RegExp(`<link rel="canonical" href="${to.replace(/[/#.]/g, (c) => `\\${c}`)}"`));
	}

	// The retired CDN guide forwards rather than repeating the snippet.
	const response = await page.request.get(`${origin}/installation/cdn/`);
	const html = await response.text();
	expect(html).toMatch(/<link rel="canonical" href="\/installation\/#cdn"/);
	expect(html).not.toMatch(/cdn\.jsdelivr\.net/);
});

test("Compatibility owns environment limits without repeating package delivery", async ({ page }) => {
	await page.goto(`${origin}/compatibility/`, { waitUntil: "networkidle" });
	const content = page.locator(".docs-content");
	await expect(content.locator(".docs-facts")).toHaveCount(0);
	// Before the first section: the title and its responsibility statement.
	const opening = await content.evaluate((element) => {
		const children = [...element.children];
		const first = children.findIndex((child) => child.tagName === "H2");
		return children.slice(0, first).map((child) => child.tagName);
	});
	expect(opening).toEqual(["H1", "P"]);
	await expect(content.locator(":scope > h2").first()).toHaveText(/Browser support/);
	await expect(content).toContainText("Chrome, Chrome for Android and Edge 123+");
	await expect(content).toContainText("light-dark()");
	await expect(content.locator("table", { hasText: "Package import" })).toHaveCount(0);
	await expect(content.locator("pre", { hasText: "cdn.jsdelivr.net" })).toHaveCount(0);
	// In the page's own text; the pager leads on to Package and builds too.
	await expect(content.locator('a[href="/package"]:not(.docs-prev-next a)')).toHaveCount(2);
	await expect(content.locator('a[href="/delivery"]')).toHaveCount(1);
});

// The rail of an index group sits on the group title's text, not on the
// edge of the title's hover box: the links read as a tree under it. The
// current link's stroke is on the rail. The right-hand outline's rail does
// not move with it.
test("an index group's rail and its current stroke sit on the title's text", async ({ page }) => {
	/** @param {string} root */
	const measure = (root) =>
		page.evaluate((root) => {
			const rtl = getComputedStyle(document.documentElement).direction === "rtl";
			// The current entry: the page, or on a guide the index it belongs to.
			const group = /** @type {HTMLElement} */ ([...document.querySelectorAll(`${root} .docs-nav-group[open]`)].find((element) => element.querySelector("a[aria-current]")));
			const range = document.createRange();
			range.selectNodeContents(/** @type {Node} */ (group.querySelector(":scope > summary")));
			const title = range.getClientRects()[0];
			const rail = /** @type {HTMLElement} */ (group.querySelector(":scope > ul")).getBoundingClientRect();
			const current = /** @type {HTMLElement} */ (group.querySelector("a[aria-current]"));
			const stroke = current.getBoundingClientRect();
			const text = document.createRange();
			text.selectNodeContents(current);
			const label = text.getClientRects()[0];
			return {
				rail: rtl ? title.right - rail.right : rail.left - title.left,
				stroke: rtl ? title.right - stroke.right : stroke.left - title.left,
				// The stroke is the library's bar, the entry's ::after.
				strokeWidth: getComputedStyle(current, "::after").borderInlineStartWidth,
				indent: rtl ? title.right - label.right : label.left - title.left,
			};
		}, root);

	await page.setViewportSize({ width: 1440, height: 900 });
	for (const url of ["/components/badge/", "/installation/laravel/"]) {
		await page.goto(`${origin}${url}`, { waitUntil: "networkidle" });
		const tocBefore = await page.evaluate(() => {
			const list = document.querySelector(".docs-toc nav > ul");
			return list ? list.getBoundingClientRect().left - /** @type {HTMLElement} */ (list.parentElement).getBoundingClientRect().left : null;
		});
		for (const dir of ["ltr", "rtl"]) {
			await page.evaluate((dir) => (document.documentElement.dir = dir), dir);
			const at = await measure(".docs-sidebar");
			expect(Math.abs(at.rail), `${url} ${dir}: rail on the title's text`).toBeLessThanOrEqual(0.5);
			expect(Math.abs(at.stroke), `${url} ${dir}: current stroke on the rail`).toBeLessThanOrEqual(0.5);
			// The outline's marker: as wide as the rail.
			expect(at.strokeWidth).toBe("2px");
			// The links' text is further in than the title's.
			expect(at.indent, `${url} ${dir}: links indented under the title`).toBeGreaterThan(8);
		}
		await page.evaluate(() => (document.documentElement.dir = "ltr"));
		// The outline's rail keeps its place in its own column.
		const tocAfter = await page.evaluate(() => {
			const list = document.querySelector(".docs-toc nav > ul");
			return list ? getComputedStyle(list).marginInlineStart : null;
		});
		if (tocBefore !== null) expect(tocAfter, `${url}: the outline's rail has no indent of its own`).toBe("0px");
	}

	// The compact menu on a phone, the same tree.
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${origin}/components/badge/`, { waitUntil: "networkidle" });
	await page.locator("details.docs-mobile-nav > summary").click();
	const compact = await measure(".docs-mobile-nav");
	expect(Math.abs(compact.rail), "compact menu: rail on the title's text").toBeLessThanOrEqual(0.5);
	expect(Math.abs(compact.stroke), "compact menu: current stroke on the rail").toBeLessThanOrEqual(0.5);
});

// The token filter hides the categories it empties; the page's outline
// hides their entries with them, in the rail and in the compact disclosure,
// and the scroll-spy never marks a category that is not shown. Clearing the
// filter brings every entry back. The announced count is the filter's own.
test("the token filter hides emptied categories from the outline and the spy", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${origin}/tokens/?token=card`, { waitUntil: "networkidle" });
	const state = () =>
		page.evaluate(() => {
			const hidden = [...document.querySelectorAll(".docs-content h3[hidden]")].map((heading) => heading.id);
			const entries = [...document.querySelectorAll(".docs-toc a[href^='#'], .docs-toc-top a[href^='#']")].map((link) => ({
				target: /** @type {string} */ (link.getAttribute("href")).slice(1),
				shown: link.getClientRects().length > 0 || !link.closest("li[hidden]"),
				hiddenItem: Boolean(link.closest("li[hidden]")),
			}));
			return {
				hidden,
				stale: entries.filter((entry) => hidden.includes(entry.target) && !entry.hiddenItem).map((entry) => entry.target),
				hiddenItems: entries.filter((entry) => entry.hiddenItem).length,
				status: document.querySelector("[data-docs-token-filter-status]")?.textContent ?? "",
			};
		});
	const filtered = await state();
	expect(filtered.hidden.length, "the filter hides some categories").toBeGreaterThan(0);
	expect(filtered.stale, "no outline entry leads to a hidden category").toEqual([]);
	expect(filtered.status).toMatch(/of \d+ tokens match/);

	// Walk the shown categories: the spy marks the one scrolled to, and never
	// a hidden one, unless the page has reached its end (where the last
	// shown section is current).
	const shown = await page.evaluate(() => [...document.querySelectorAll("#complete-property-inventory ~ h3:not([hidden])")].map((heading) => heading.id));
	const current = () => page.evaluate(() => document.querySelector(".docs-toc a[aria-current='true']")?.getAttribute("href")?.slice(1));
	for (const id of shown) {
		await page.locator(`#${id}`).evaluate((heading) => heading.scrollIntoView({ block: "start" }));
		const atEnd = await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 1);
		if (atEnd) await expect.poll(current, `at the end, scrolled to ${id}`).not.toBeUndefined();
		else await expect.poll(current, `scrolled to ${id}`).toBe(id);
		expect(filtered.hidden).not.toContain(await current());
	}

	// A filter typed on the page, and one that matches nothing: no entry is
	// left pointing at a hidden category, and no disclosure of the outline
	// opens onto an empty list.
	const input = page.locator("[data-docs-token-filter] input[type=search]");
	for (const query of ["radius", "zzzz"]) {
		await input.fill(query);
		await expect.poll(async () => (await state()).status).toContain(query);
		const typed = await state();
		expect(typed.stale, `${query}: entries leading to hidden categories`).toEqual([]);
		// A list of the outline (in a disclosure or not) whose entries are all
		// hidden is hidden with its disclosure, if it has one.
		const emptyLists = await page.evaluate(() =>
			[...document.querySelectorAll(":is(.docs-toc, .docs-toc-top) ul")].filter((list) => list.children.length > 0 && [...list.children].every((item) => /** @type {HTMLElement} */ (item).hidden) && !list.closest("[hidden]")).length,
		);
		expect(emptyLists, `${query}: outline lists or disclosures left with nothing in them`).toBe(0);
	}

	await page.locator("[data-docs-token-filter] button[type=reset]").click();
	await expect.poll(async () => (await state()).hiddenItems).toBe(0);
	expect((await state()).hidden).toEqual([]);
});

// --- The documentation overview (/docs/) ---------------------------------

test("the overview is a title, one sentence and six destinations, one link each, with no outline", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${origin}/docs/`, { waitUntil: "networkidle" });
	const content = page.locator(".docs-content");
	await expect(content.locator(":scope > h1")).toHaveText("Documentation");
	await expect(page).toHaveTitle(/^Documentation — Cirth$/);
	await expect(page.locator('.docs-sidebar a[aria-current="page"]')).toHaveText("Overview");
	// Nothing but the title, the sentence and the cards: no demo, no list
	// of links, no section under them (the last element is the search terms).
	expect(await content.evaluate((element) => [...element.children].map((child) => child.localName + (child.className ? `.${child.className}` : "")))).toEqual([
		"h1",
		"p",
		"ul.grid docs-destinations",
		"span",
	]);
	// No second index beside it, and nothing in its place: no landmark, no
	// heading, nothing to focus.
	await expect(page.locator(".docs-toc, .docs-toc-top")).toHaveCount(0);
	await expect(page.locator(".docs-prev-next")).toHaveCount(0);
	expect(await page.locator(".docs-layout").evaluate((layout) => layout.children.length)).toBe(2);

	const destinations = content.locator(".docs-destinations > li");
	await expect(destinations).toHaveCount(6);
	expect(
		await destinations.evaluateAll((items) =>
			items.map((item) => {
				const controls = item.querySelectorAll("a, button, input, select, textarea, summary, [tabindex]");
				const link = /** @type {HTMLAnchorElement} */ (item.querySelector("a"));
				return [controls.length, link.className, link.querySelector("strong")?.textContent, link.getAttribute("href")];
			}),
		),
	).toEqual([
		[1, "card", "Get started", "/installation"],
		[1, "card", "Reference", "/reference/"],
		[1, "card", "Foundations", "/foundations/"],
		[1, "card", "Customization", "/customization"],
		[1, "card", "Patterns", "/patterns/"],
		[1, "card", "Recipes", "/recipes"],
	]);
	// Each card link is named by its own words: title, sentence, call. The
	// arrow is not read, and no two names are alike.
	const names = await destinations.locator("a").evaluateAll((links) => links.map((link) => link.textContent?.replace(/\s+/g, " ").trim()));
	await expect(destinations.first().locator("a")).toHaveAccessibleName("Get started Load Cirth and check your first page. Learn more");
	expect(new Set(names).size).toBe(6);
	// Three to a line, all six in the first screen, every card as tall as
	// the tallest, the call to follow on each card's bottom line.
	const boxes = await destinations.evaluateAll((items) =>
		items.map((item) => {
			const card = /** @type {HTMLElement} */ (item.querySelector("a")).getBoundingClientRect();
			const more = /** @type {HTMLElement} */ (item.querySelector(".docs-destination-more")).getBoundingClientRect();
			return { left: card.left, bottom: card.bottom, height: card.height, gap: card.bottom - more.bottom };
		}),
	);
	expect(new Set(boxes.map(({ left }) => Math.round(left))).size).toBe(3);
	expect(Math.max(...boxes.map(({ bottom }) => bottom))).toBeLessThanOrEqual(900);
	expect(Math.max(...boxes.map(({ height }) => height)) - Math.min(...boxes.map(({ height }) => height))).toBeLessThanOrEqual(1);
	expect(Math.max(...boxes.map(({ gap }) => gap)) - Math.min(...boxes.map(({ gap }) => gap))).toBeLessThanOrEqual(1);
	// The focus ring shows on the link that is the card.
	await destinations.first().locator("a").focus();
	expect(await destinations.first().locator("a").evaluate((link) => getComputedStyle(link).outlineStyle)).not.toBe("none");
	// Every link of the page lands.
	const hrefs = await content.locator("a[href^='/']").evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute("href") ?? ""))]);
	for (const href of hrefs) {
		const route = href.replace(/#.*$/, "");
		const response = await page.request.get(`${origin}${route.endsWith("/") ? route : `${route}/`}`);
		expect(response.status(), href).toBe(200);
	}
});

// The overview alone takes the outline's track too (docs/index.md, `wide`),
// where there is one: its title and sentence keep the reference's place and
// measure, and only the destinations run on to the end of that track.
// Narrower, it is the reference's column.
test("the overview's text starts and ends where the reference's does; only its cards widen", async ({ page }) => {
	for (const width of [1920, 1440, 1280, 1279, 1024, 1023, 768, 390, 320]) {
		await page.setViewportSize({ width, height: 900 });
		const read = () =>
			page.evaluate(() => {
				const box = (/** @type {string} */ selector) => {
					const element = document.querySelector(selector);
					if (!element) return null;
					const { left, right } = element.getBoundingClientRect();
					return [Math.round(left * 10) / 10, Math.round(right * 10) / 10];
				};
				return { title: box(".docs-content > h1"), lead: box(".docs-content > p"), content: box(".docs-content"), cards: box(".docs-destinations"), toc: box(".docs-toc") };
			});
		await page.goto(`${origin}/docs/`, { waitUntil: "domcontentloaded" });
		const docs = await read();
		await page.goto(`${origin}/reference/`, { waitUntil: "domcontentloaded" });
		const reference = await read();
		await page.goto(`${origin}/components/card/`, { waitUntil: "domcontentloaded" });
		const card = await read();
		expect(Math.abs((docs.title?.[0] ?? 0) - (reference.title?.[0] ?? 0)), `${width}px: title start`).toBeLessThanOrEqual(1);
		expect(Math.abs((docs.lead?.[1] ?? 0) - (reference.content?.[1] ?? 0)), `${width}px: sentence end`).toBeLessThanOrEqual(1);
		if (card.toc && card.toc[1] > card.toc[0]) {
			// The cards reach the end of the outline's track.
			expect(Math.abs((docs.cards?.[1] ?? 0) - card.toc[1]), `${width}px: cards end`).toBeLessThanOrEqual(1);
		} else {
			expect(docs.content, `${width}px: /docs/ against /reference/`).toEqual(reference.content);
		}
	}
});

test("an old link to the overview's reference list arrives on the Reference card", async ({ page, browserName }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${origin}/docs/#reference`, { waitUntil: "networkidle" });
	const card = page.locator("#reference");
	await expect(card.locator("a")).toHaveAttribute("href", "/reference/");
	// :target marks it, with no script: an accent edge twice the width.
	expect(await card.locator("a").evaluate((link) => getComputedStyle(link).boxShadow)).not.toBe("none");
	await expect(card).toBeInViewport();
	// The fragment moves where Tab starts from, with no script. Chromium and
	// WebKit stop next on the card's link; Firefox 151 starts after the
	// target and stops on the card that follows. Neither goes back up the page.
	await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
	const next = browserName === "firefox" ? page.locator(".docs-destinations > li").nth(2) : card;
	await expect(next.locator("a")).toBeFocused();
});

test("on a low window the old link still brings the whole Reference card into view", async ({ page }) => {
	for (const [width, height] of [[844, 390], [1280, 600], [390, 664]]) {
		await page.setViewportSize({ width, height });
		await page.goto(`${origin}/docs/#reference`, { waitUntil: "networkidle" });
		const card = await page.locator("#reference").boundingBox();
		const header = await page.locator(".docs-header").boundingBox();
		expect(card && header && card.y >= header.y + header.height - 0.5, `${width}x${height}: below the header`).toBe(true);
		expect(card && card.y + card.height <= height + 0.5, `${width}x${height}: whole card in view`).toBe(true);
	}
});

test("the reference index lists the reference groups of the sidebar, from nav.js", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${origin}/reference/`, { waitUntil: "networkidle" });
	const content = page.locator(".docs-content");
	await expect(content.locator(":scope > h1")).toHaveText("Reference");
	await expect(page.locator('.docs-sidebar a[aria-current="page"]')).toHaveText("Reference");
	const groups = nav.sidebar.filter((group) => group.reference);
	expect(groups.map((group) => group.text)).toEqual(["Text and data", "Forms", "Components", "Layout and composition", "Utilities"]);
	await expect(content.locator(":scope > h2")).toHaveText(groups.map((group) => new RegExp(`^${group.text}`)));
	const listed = await content.locator(":scope > ul.docs-reference-index").evaluateAll((lists) =>
		lists.map((list) => [...list.querySelectorAll("a")].map((link) => [link.textContent, link.getAttribute("href")])),
	);
	// Out of the sidebar's context, an "Overview" names its group.
	expect(listed).toEqual(groups.map((group) => group.items.map((item) => [item.text === "Overview" ? `${group.text} overview` : item.text, item.link])));
	// No second navigation landmark in the content.
	await expect(content.locator("nav:not(.docs-breadcrumb)")).toHaveCount(0);
	await expect(page.locator(".docs-toc a")).toHaveText(groups.map((group) => group.text));
});

test("on a phone the overview's destinations stack, readable, with nothing beside them", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto(`${origin}/docs/`, { waitUntil: "networkidle" });
	const boxes = await page.locator(".docs-destinations > li").evaluateAll((items) => items.map((item) => item.getBoundingClientRect()).map(({ left, width }) => ({ left: Math.round(left), width })));
	expect(new Set(boxes.map(({ left }) => left)).size).toBe(1);
	for (const { width } of boxes) expect(width).toBeGreaterThan(250);
	expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
	await expect(page.locator(".docs-toc-top")).toHaveCount(0);
});

test("without script the overview, the index and the pager still work", async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
	const page = await context.newPage();
	await page.goto(`${origin}/docs/`);
	await expect(page.locator(".docs-destinations a")).toHaveCount(6);
	await expect(page.locator(".docs-destinations a").first()).toBeVisible();
	await page.goto(`${origin}/foundations/borders/`);
	await expect(page.locator(".docs-sidebar .docs-nav-branch > details")).toHaveAttribute("open", "");
	await expect(page.locator('.docs-header nav[aria-label="main navigation"] a', { hasText: /^Docs$/ })).toHaveAttribute("aria-current", "true");
	await expect(page.locator(".docs-breadcrumb li")).toHaveText(["Foundations", "Borders and radii"]);
	await expect(page.locator(".docs-prev-next a")).toHaveCount(2);
	await context.close();
});

test("search finds a page by the words readers use for it", async ({ page }) => {
	await page.goto(`${origin}/docs/`, { waitUntil: "networkidle" });
	const dialog = page.locator("[data-docs-search-dialog]");
	const input = dialog.locator("[data-docs-search-input]");
	const status = dialog.locator("[data-docs-search-status]");
	await page.locator("[data-docs-search-trigger]").click();
	for (const [query, path] of [
		["modal", "/components/modal/"],
		// A word only the page's search terms hold.
		["lightbox", "/components/modal/"],
		["navbar", "/components/nav/"],
		["alert", "/components/notice/"],
		["dark mode", "/themes/"],
		["colour scheme", "/themes/"],
		["preset", "/presets/"],
	]) {
		await input.fill(query);
		await expect(status).toHaveText(/^\d+ results?\./);
		await expect(dialog.locator(`[data-docs-search-result][href$="${path}"]`), query).toBeVisible();
	}
});
