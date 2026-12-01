// Design review, 2026-12-01: the library as it renders today.
//
//   node capture-current.cjs <tree> <out>
//
// <tree> is a copy of the working tree with dist/ and docs/dist/ built.
// Captures: the recipes and the specimen at 1280px, light and dark; an
// internal-tool screen made only of the docs' demo fragments; and frame
// strips of a dialog, a dropdown and a popover opening, read by pausing
// every running animation and seeking it.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const tree = path.resolve(process.argv[2]);
const out = path.resolve(process.argv[3]);
const pw = require(path.join(tree, "node_modules/@playwright/test"));
fs.mkdirSync(out, { recursive: true });
const site = path.join(tree, "docs/dist");
const css = fs.readFileSync(path.join(tree, "dist/cirth.css"), "utf8");
const demo = (name) => fs.readFileSync(path.join(tree, "docs/src/content/demos", `${name}.html`), "utf8");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json" };

const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p === "/cirth.css") return res.setHeader("content-type", "text/css"), res.end(css);
  let f = path.join(site, p);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) return (res.statusCode = 404), res.end();
  res.setHeader("content-type", types[path.extname(f)] || "application/octet-stream");
  res.end(fs.readFileSync(f));
});

// An internal tool as a backend developer would assemble it from the docs:
// a header, a line of actions, a table in a card, a form in a card,
// messages. Layout beyond the library is one inline grid, marked as such.
const tool = (theme) => `<!doctype html><html lang="en" data-theme="${theme}"><head><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/cirth.css"><title>Tool</title></head><body>
<header class="container">${demo("nav")}</header>
<main class="container">
<h1>Orders</h1>
${demo("notice")}
<div class="actions">${demo("buttons").split("\n").slice(0, 4).join("\n")}</div>
${demo("table-card")}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;align-items:start">${demo("card-form")}<div>${demo("badge-card")}</div></div>
</main></body></html>`;

const frames = async (page, open, selector, times) => {
  await page.evaluate(open);
  await page.evaluate(() => { window.__held = document.getAnimations(); for (const a of window.__held) a.pause(); });
  const held = await page.evaluate(() => window.__held.map((a) => ({ property: a.transitionProperty || a.animationName, target: a.effect?.target?.tagName, duration: a.effect?.getComputedTiming().duration })));
  const shots = [];
  for (const t of times) {
    await page.evaluate((t) => { for (const a of window.__held) a.currentTime = t; }, t);
    shots.push(await page.locator(selector).first().screenshot({ animations: "allow" }).catch(() => null));
  }
  return { held, shots };
};

server.listen(0, async () => {
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await pw.chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const report = { animations: {} };
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme, deviceScaleFactor: 2 });
    const page = await context.newPage();
    for (const slug of ["data-table", "sidebar", "sign-in", "pricing", "profile"]) {
      await page.goto(`${origin}/lab/recipes/${slug}/default/default/`, { waitUntil: "networkidle" });
      await page.screenshot({ path: path.join(out, `recipe-${slug}-${theme}.png`) });
    }
    await page.setContent(tool(theme).replace('href="/cirth.css"', `href="${origin}/cirth.css"`), { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(out, `tool-${theme}.png`), fullPage: true });
    await context.close();
  }
  // Motion: what an opening looks like at 0, 50, 100, 150 and 200ms.
  const context = await browser.newContext({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const times = [0, 50, 100, 150, 200];
  const cases = [
    ["dialog", demo("modal"), () => document.querySelector("dialog").showModal(), "dialog"],
    ["dropdown", demo("dropdown"), () => (document.querySelector("details").open = true), "details.dropdown"],
    ["popover", demo("popover"), () => document.querySelector("[popover]").showPopover(), "[popover]"],
  ];
  for (const [name, body, open, selector] of cases) {
    await page.setContent(`<!doctype html><html lang="en"><head><link rel="stylesheet" href="${origin}/cirth.css"></head><body><main class="container" style="padding-block:4rem">${body}</main></body></html>`, { waitUntil: "networkidle" });
    const { held, shots } = await frames(page, open, selector, times);
    report.animations[name] = held;
    shots.forEach((png, i) => png && fs.writeFileSync(path.join(out, `motion-${name}-${times[i]}ms.png`), png));
  }
  fs.writeFileSync(path.join(out, "motion.json"), JSON.stringify(report, null, 1));
  await browser.close();
  server.close();
  console.log(JSON.stringify(report.animations, null, 1));
});
