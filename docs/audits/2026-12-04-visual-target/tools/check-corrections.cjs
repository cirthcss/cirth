const path = require("node:path"), fs = require("node:fs"), http = require("node:http");
// Visual target, 2026-12-05: checks of the corrections made to variant C
// after the audit (rows, toast, breadcrumb, popover, link targets, axes,
// badge on a selected row, the group outline).
//   node tools/check-corrections.cjs <tree>   (a copy with dist/ built)
const tree = process.argv[2], repo = path.resolve(__dirname, "../../../..");
const pw = require(path.join(tree, "node_modules/@playwright/test"));
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); const f = p.startsWith("/dist/") ? path.join(tree, p) : path.join(repo, p); if (!fs.existsSync(f)) return (res.statusCode = 404), res.end(); res.setHeader("content-type", p.endsWith(".css") ? "text/css" : p.endsWith(".js") ? "text/javascript" : "text/html"); res.end(fs.readFileSync(f)); });
server.listen(0, async () => {
  const b = await pw.chromium.launch(); const out = {};
  for (const [w, h, touch, theme] of [[390, 844, true, "light"], [1440, 900, false, "light"], [1440, 900, false, "dark"]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, colorScheme: theme });
    const p = await ctx.newPage();
    await p.goto(`http://127.0.0.1:${server.address().port}/docs/audits/2026-12-04-visual-target/screen.html?variant=layered&theme=${theme}&state=screen`);
    await p.waitForTimeout(1200);
    out[`${w}-${theme}`] = await p.evaluate(async () => {
      for (const a of document.getAnimations()) a.finish();
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const rows = [...document.querySelectorAll("tbody tr")].map((t) => t.getBoundingClientRect().height);
      const pop = r("#concurrency-help");
      // Live badge fill in the selected row and in an unselected one.
      const badges = [...document.querySelectorAll(".badge.success")].map((e) => getComputedStyle(e).backgroundColor);
      // A link's target: the element found 18px above and below its centre.
      const link = document.querySelector("tbody th a"), lr = link.getBoundingClientRect();
      const hit = (dy) => { const e = document.elementFromPoint(lr.left + 4, lr.top + lr.height / 2 + dy); return e === link || link.contains(e); };
      // Toast versus the last control, scrolled to the end.
      scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((r) => setTimeout(r, 200));
      const add = [...document.querySelectorAll(".card.empty button")].pop().getBoundingClientRect(), toast = r("#toast");
      const axis = { title: r("main h1").left, crumb: r("nav.breadcrumb a").left, cardInner: document.querySelector("#deployments-title").closest(".card").getBoundingClientRect().left + 17, checkbox: r("tbody td.selection input").left, brandIcon: r(".brand svg").left, navIcon: r("aside nav a svg").left };
      return { rows, popLeft: pop.left, crumbVisible: r("nav.breadcrumb").height > 0, linkHit18: [hit(-18), hit(18)], badges, toastGap: toast.top - add.bottom, axis, groupEdges: [getComputedStyle(document.querySelector(".group input")).borderTopColor, getComputedStyle(document.querySelector(".group button")).borderTopColor] };
    });
    await ctx.close();
  }
  console.log(JSON.stringify(out, null, 1)); await b.close(); server.close();
});
