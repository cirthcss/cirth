const path = require("node:path"), fs = require("node:fs"), http = require("node:http");
// Visual target, 2026-12-05: checks of the corrections made to variant C
// after the audit (rows, toast, breadcrumb, popover, link targets, axes,
// badge on a selected row, the group outline) and, from 2026-12-07, D18:
// no pixel between the items of the sidebar or the pagination that belongs
// to no item.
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
      // An open menu lays a layer over the page that closes it on a press
      // outside: the hit tests below run with every menu closed.
      for (const d of document.querySelectorAll("details[open]")) d.open = false;
      await new Promise((r) => setTimeout(r, 100));
      // A link's target: the element found 18px above and below its centre.
      const link = document.querySelector("tbody th a"), lr = link.getBoundingClientRect();
      const hit = (dy) => { const e = document.elementFromPoint(lr.left + 4, lr.top + lr.height / 2 + dy); return e === link || link.contains(e); };
      // Before anything scrolls the page: the rectangle above is the link's.
      const linkHit18 = [hit(-18), hit(18)];
      // D18: pixels between two items that belong to no item or to the
      // wrong one, along the sidebar (a column, a row under 48rem) and the
      // pagination; only the gaps inside the viewport.
      const dead = async (sel) => {
        const l = [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length);
        l[0].scrollIntoView({ block: "center" });
        await new Promise((r) => setTimeout(r, 100));
        const row = l[1].getBoundingClientRect().top === l[0].getBoundingClientRect().top;
        let n = 0;
        for (let i = 1; i < l.length; i++) {
          const a = l[i - 1].getBoundingClientRect(), b = l[i].getBoundingClientRect();
          if (row) for (let x = Math.ceil(a.right); x < b.left && x < innerWidth - 20; x++) { const e = document.elementFromPoint(x + 0.5, b.top + b.height / 2); if (!e || e.closest("a") !== l[i]) n++; }
          else for (let y = Math.ceil(a.bottom); y < b.top; y++) { const e = document.elementFromPoint(b.left + 20, y + 0.5); if (!e || e.closest("a") !== l[i]) n++; }
        }
        return n;
      };
      const deadSpace = { sidebar: await dead("body > aside nav a"), pagination: await dead(".card > footer nav a") };
      // Toast versus the last control, scrolled to the end.
      scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((r) => setTimeout(r, 200));
      const add = [...document.querySelectorAll(".card.empty button")].pop().getBoundingClientRect(), toast = r("#toast");
      const axis = { title: r("main h1").left, crumb: r("nav.breadcrumb a").left, cardInner: document.querySelector("#deployments-title").closest(".card").getBoundingClientRect().left + 17, checkbox: r("tbody td.selection input").left, brandIcon: r(".brand svg").left, navIcon: r("aside nav a svg").left };
      return { rows, popLeft: pop.left, crumbVisible: r("nav.breadcrumb").height > 0, linkHit18, badges, toastGap: toast.top - add.bottom, axis, groupEdges: [getComputedStyle(document.querySelector(".group input")).borderTopColor, getComputedStyle(document.querySelector(".group button")).borderTopColor], deadSpace };
    });
    await ctx.close();
  }
  console.log(JSON.stringify(out, null, 1)); await b.close(); server.close();
});
