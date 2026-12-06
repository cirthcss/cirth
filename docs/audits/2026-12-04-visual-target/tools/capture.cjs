// Visual target, 2026-12-04: screens, frame strips and measurements.
//
//   node tools/capture.cjs <tree> [screens|motion|measure|all] [variant…]
//
// <tree> is a copy of the working tree with dist/ built (npm run build);
// its node_modules supplies Playwright. The pages are served from this
// repository, /dist/ from <tree>. Output goes to captures/ next to this
// folder. Chromium only, deviceScaleFactor 2.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const tree = path.resolve(process.argv[2]);
const mode = process.argv[3] || "all";
const only = process.argv.slice(4);
const here = path.resolve(__dirname, "..");
const repo = path.resolve(here, "../../..");
const out = path.join(here, "captures");
const pw = require(path.join(tree, "node_modules/@playwright/test"));
// C (layered) is the chosen target and current the "before"; bevel and
// flat are kept as sheets and can still be captured by name.
const variants = only.length ? only : ["current", "layered"];
const page = "/docs/audits/2026-12-04-visual-target/screen.html";
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png" };

const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const f = p.startsWith("/dist/") ? path.join(tree, p) : path.join(repo, p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return (res.statusCode = 404), res.end();
  res.setHeader("content-type", types[path.extname(f)] || "application/octet-stream");
  res.setHeader("cache-control", "no-store");
  res.end(fs.readFileSync(f));
});

const settle = (p) => p.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));

// Every interaction is triggered, every running animation is paused and
// seeked; the clip is fixed before the trigger, so an exit stays framed.
const times = [0, 50, 100, 150, 200, 300, 500];
const interactions = {
  "dialog-open": { clip: "#confirm-rollback > .card", pad: 48, run: (p) => p.evaluate(() => document.getElementById("confirm-rollback").showModal()) },
  "dialog-close": {
    clip: "#confirm-rollback > .card", pad: 48,
    before: async (p) => { await p.evaluate(() => document.getElementById("confirm-rollback").showModal()); await p.waitForTimeout(700); await settle(p); },
    run: (p) => p.evaluate(() => document.getElementById("confirm-rollback").close()),
  },
  "menu-open": { clip: "#bulk-menu", pad: 16, union: "#bulk-menu > ul", run: (p) => p.evaluate(() => (document.getElementById("bulk-menu").open = true)) },
  "popover-open": { clip: "#concurrency-help-button", pad: 16, union: "#concurrency-help", run: (p) => p.evaluate(() => document.getElementById("concurrency-help").showPopover()) },
  "button-hover": { clip: "#new-deployment", pad: 16, run: (p) => p.hover("#new-deployment") },
  "button-press": {
    clip: "#new-deployment", pad: 16,
    before: async (p) => { await p.hover("#new-deployment"); await p.waitForTimeout(600); },
    run: (p) => p.mouse.down(),
    after: (p) => p.mouse.up(),
  },
  "focus": {
    clip: "#settings-form .actions", pad: 16,
    before: (p) => p.evaluate(() => document.querySelector("#settings-form input[name=auto]").focus()),
    run: (p) => p.keyboard.press("Tab"),
  },
  "toast": { clip: "#toast", pad: 32, show: true, run: (p) => p.evaluate(() => window.__toast()) },
  "segmented": { clip: "fieldset.segmented", pad: 12, run: (p) => p.click("fieldset.segmented label:nth-of-type(3)") },
};

async function clipOf(p, sel, { pad, extend = 0, widen = 0, show, union }) {
  return p.evaluate(({ sel, pad, extend, widen, show, union }) => {
    const el = document.querySelector(sel);
    let r;
    // A trigger and the overlay it opens, measured together at rest.
    if (union) {
      el.scrollIntoView({ block: "center" });
      const overlay = document.querySelector(union);
      const details = el.closest("details");
      if (details) details.open = true;
      else overlay.showPopover();
      for (const a of document.getAnimations()) a.finish();
      const [a, b] = [el.getBoundingClientRect(), overlay.getBoundingClientRect()];
      if (details) details.open = false;
      else overlay.hidePopover();
      const x = Math.min(a.left, b.left), y = Math.min(a.top, b.top);
      return { x: Math.max(0, x - pad), y: Math.max(0, y - pad), width: Math.max(a.right, b.right) - x + pad * 2, height: Math.max(a.bottom, b.bottom) - y + pad * 2 };
    }
    // Measured at rest: an entrance starts scaled down.
    const rest = () => { for (const a of document.getAnimations()) a.finish(); return el.getBoundingClientRect(); };
    if (show) {
      const message = el.querySelector("[role=status]");
      if (message) message.textContent = "Deployment started. checkout-api 4.19.0 is rolling out to production.";
      el.showPopover();
      r = rest();
      el.hidePopover();
    } else if (el.closest("dialog")) {
      const dialog = el.closest("dialog");
      dialog.showModal();
      r = rest();
      dialog.close();
    } else {
      el.scrollIntoView({ block: "center" });
      r = el.getBoundingClientRect();
    }
    return { x: Math.max(0, r.x - pad - widen), y: Math.max(0, r.y - pad), width: r.width + pad * 2 + widen, height: r.height + pad * 2 + extend };
  }, { sel, pad, extend, widen, show, union });
}

async function strip(browser, files, label) {
  const ctx = await browser.newContext({ viewport: { width: 1960, height: 800 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  // Frames were taken at deviceScaleFactor 2: show them at their CSS size,
  // in rows no wider than about 1900px.
  const frameWidth = fs.readFileSync(files[0]).readUInt32BE(16) / 2;
  const columns = Math.max(1, Math.min(files.length, Math.floor(1900 / (frameWidth + 8))));
  const imgs = files.map((f, i) => {
    const png = fs.readFileSync(f);
    const [w, h] = [png.readUInt32BE(16) / 2, png.readUInt32BE(20) / 2];
    return `<figure><img width="${w}" height="${h}" src="data:image/png;base64,${png.toString("base64")}"><figcaption>${times[i]} ms</figcaption></figure>`;
  }).join("");
  await p.setContent(`<body style="margin:0;font:12px system-ui;background:#fff"><p style="margin:8px">${label}</p><div style="display:grid;grid-template-columns:repeat(${columns},max-content);gap:8px;padding:0 8px 8px">${imgs}</div><style>figure{margin:0}img{display:block;border:1px solid #ddd}figcaption{padding-top:4px;color:#555}</style></body>`);
  const el = await p.$("body");
  const png = await el.screenshot();
  await ctx.close();
  return png;
}

async function screens(browser, origin) {
  for (const variant of variants)
    for (const theme of ["light", "dark"])
      for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]])
        for (const state of ["screen", "dialog"]) {
          const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: theme, hasTouch: mobile, isMobile: mobile });
          const p = await ctx.newPage();
          await p.goto(`${origin}${page}?variant=${variant}&theme=${theme}&state=${state}`, { waitUntil: "networkidle" });
          // The whole screen in one viewport, so fixed overlays (the toast)
          // sit where they would at the bottom of the page.
          if (state === "screen") {
            const full = await p.evaluate(() => document.documentElement.scrollHeight);
            await p.setViewportSize({ width: w, height: Math.max(h, full) });
          }
          await p.waitForTimeout(900);
          await settle(p);
          const file = path.join(out, "screens", `${variant}-${theme}-${w}-${state}.png`);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          await p.screenshot({ path: file });
          // The top bar over scrolled content, at 1440 only.
          if (state === "screen" && w === 1440) {
            await p.setViewportSize({ width: w, height: h });
            await p.evaluate(() => { document.getElementById("bulk-menu").open = false; document.getElementById("concurrency-help").hidePopover(); window.scrollTo(0, 230); });
            await p.waitForTimeout(500);
            await p.screenshot({ path: file.replace("-screen.png", "-scrolled.png"), clip: { x: 0, y: 0, width: w, height: 420 } });
          }
          await ctx.close();
          console.log(file);
        }
}

// Forced colors (emulated in Chromium): the borders must survive the loss of
// shadows and fills. Not a substitute for Windows contrast themes.
async function forced(browser, origin) {
  for (const variant of variants) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, forcedColors: "active" });
    const p = await ctx.newPage();
    await p.goto(`${origin}${page}?variant=${variant}&theme=light&state=screen`, { waitUntil: "networkidle" });
    const full = await p.evaluate(() => document.documentElement.scrollHeight);
    await p.setViewportSize({ width: 1440, height: full });
    await p.waitForTimeout(900);
    const file = path.join(out, "forced", `${variant}-forced-1440.png`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    await p.screenshot({ path: file });
    await ctx.close();
    console.log(file);
  }
}

// The states screen.html does not show: checked x disabled, invalid and
// valid; the switch; a segmented group left to right and right to left.
async function states(browser, origin) {
  for (const variant of variants)
    for (const [theme, forced] of [["light", false], ["dark", false], ["light", true]]) {
      const ctx = await browser.newContext({ viewport: { width: 900, height: 400 }, deviceScaleFactor: 2, colorScheme: theme, forcedColors: forced ? "active" : "none" });
      const p = await ctx.newPage();
      await p.goto(`${origin}${page.replace("screen.html", "states.html")}?variant=${variant}&theme=${theme}`, { waitUntil: "networkidle" });
      await p.waitForTimeout(400);
      const file = path.join(out, "states", `${variant}-${forced ? "forced" : theme}.png`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      await p.locator(".card").screenshot({ path: file });
      await ctx.close();
      console.log(file);
    }
}

async function motion(browser, origin) {
  const tmp = path.join(out, ".frames");
  // Motion in the light scheme only: the sequences judge timing and
  // amplitude, which the scheme does not change.
  for (const variant of variants)
    for (const theme of ["light"]) {
      for (const [name, it] of Object.entries(interactions)) {
        const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: theme });
        const p = await ctx.newPage();
        await p.goto(`${origin}${page}?variant=${variant}&theme=${theme}&state=none`, { waitUntil: "networkidle" });
        await p.waitForTimeout(500);
        const clip = await clipOf(p, it.clip, it);
        // Measuring opened the overlay once; a details menu animates only on
        // its first opening (see README), so the sequence starts from a
        // fresh page, scrolled as the measurement left it.
        if (it.union) {
          const y = await p.evaluate(() => scrollY);
          await p.reload({ waitUntil: "networkidle" });
          await p.evaluate((y) => scrollTo(0, y), y);
        }
        await p.waitForTimeout(400);
        await settle(p);
        if (it.before) await it.before(p);
        await it.run(p);
        await p.evaluate(() => { window.__held = document.getAnimations(); for (const a of window.__held) a.pause(); });
        const held = await p.evaluate(() => window.__held.map((a) => ({ property: a.transitionProperty || a.animationName, target: (a.effect?.target?.id || a.effect?.target?.tagName || "") + (a.effect?.pseudoElement || ""), duration: a.effect?.getComputedTiming().duration, easing: a.effect?.getComputedTiming().easing })));
        const files = [];
        for (const t of times) {
          await p.evaluate((t) => { for (const a of window.__held) a.currentTime = t; }, t);
          const f = path.join(tmp, `${variant}-${theme}-${name}-${t}.png`);
          fs.mkdirSync(tmp, { recursive: true });
          await p.screenshot({ path: f, clip, animations: "allow" });
          files.push(f);
        }
        if (it.after) await it.after(p);
        const file = path.join(out, "motion", `${variant}-${theme}-${name}.png`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, await strip(browser, files, `${variant} · ${theme} · ${name} · ${held.length} animations: ${[...new Set(held.map((h) => `${h.property} ${Math.round(h.duration)}ms`))].join(", ") || "none"}`));
        fs.writeFileSync(file.replace(/\.png$/, ".json"), JSON.stringify(held, null, 1));
        await ctx.close();
        console.log(file);
      }
    }
  fs.rmSync(tmp, { recursive: true, force: true });
}

// A label's contrast on its text box: the text is made transparent, the
// content box is captured, and the label color is compared with every
// painted pixel under it (gradients, highlights, translucent panels).
async function labels(p) {
  const cases = [
    ["primary", "#new-deployment"],
    ["neutral", "main > .toolbar .secondary"],
    ["danger", "#confirm-rollback .danger", () => document.getElementById("confirm-rollback").showModal()],
    ["menuItem", "#bulk-menu > ul > li:first-child > button", () => (document.getElementById("bulk-menu").open = true)],
  ];
  const out = {};
  for (const [name, sel, open] of cases) {
    if (open) { await p.evaluate(open); await p.evaluate(() => document.getAnimations().forEach((a) => a.finish())); }
    const { ink, box } = await p.evaluate((sel) => {
      const el = document.querySelector(sel);
      el.scrollIntoView({ block: "center" });
      const c = getComputedStyle(el), r = el.getBoundingClientRect();
      const ink = c.color;
      el.style.setProperty("color", "transparent", "important");
      el.style.setProperty("transition", "none", "important");
      const t = parseFloat(c.paddingTop) + parseFloat(c.borderTopWidth), l = parseFloat(c.paddingLeft) + parseFloat(c.borderLeftWidth);
      return { ink, box: { x: r.x + l, y: r.y + t, width: r.width - l * 2, height: r.height - t * 2 } };
    }, sel);
    const png = (await p.screenshot({ clip: box })).toString("base64");
    out[name] = await p.evaluate(async ({ png, ink, sel }) => {
      document.querySelector(sel).style.removeProperty("color");
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const cv = document.createElement("canvas");
      [cv.width, cv.height] = [img.width, img.height];
      const ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, img.width, img.height).data;
      ctx.fillStyle = ink; ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      const lum = (r, g, b) => [r, g, b].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
      const li = lum(r, g, b);
      let min = Infinity, max = 0;
      for (let i = 0; i < data.length; i += 4) {
        const lb = lum(data[i], data[i + 1], data[i + 2]);
        const k = (Math.max(li, lb) + 0.05) / (Math.min(li, lb) + 0.05);
        min = Math.min(min, k); max = Math.max(max, k);
      }
      return { min: Math.round(min * 100) / 100, max: Math.round(max * 100) / 100 };
    }, { png, ink, sel });
    if (open) await p.evaluate(() => { document.getElementById("confirm-rollback").close(); document.getElementById("bulk-menu").open = false; });
  }
  return out;
}

// Geometry and contrast, read from the rendered page.
async function measure(browser, origin) {
  const results = {};
  for (const variant of variants)
    for (const theme of ["light", "dark"])
      // Width and pointer vary apart: 1440 fine, 390 coarse, and the two
      // crossings (a tablet held wide, a narrow window with a mouse).
      for (const [w, touch, key] of [[1440, false, "1440"], [390, true, "390"], [1440, true, "1440-coarse"], [390, false, "390-fine"]]) {
        const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme, hasTouch: touch, isMobile: touch && w < 600, deviceScaleFactor: 2 });
        const p = await ctx.newPage();
        await p.goto(`${origin}${page}?variant=${variant}&theme=${theme}&state=none`, { waitUntil: "networkidle" });
        await p.waitForTimeout(400);
        await p.addScriptTag({ path: path.join(__dirname, "contrast.js") });
        const r = await p.evaluate(() => window.__measure());
        if (key === "1440") r.labels = await labels(p);
        results[`${variant}-${theme}-${key}`] = r;
        await ctx.close();
      }
  fs.writeFileSync(path.join(out, "measures.json"), JSON.stringify(results, null, 1));
  console.log(path.join(out, "measures.json"));
}

server.listen(0, async () => {
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await pw.chromium.launch();
  console.log("chromium", browser.version());
  if (mode === "screens" || mode === "all") await screens(browser, origin);
  if (mode === "motion" || mode === "all") await motion(browser, origin);
  if (mode === "measure" || mode === "all") await measure(browser, origin);
  if (mode === "forced" || mode === "all") await forced(browser, origin);
  if (mode === "states" || mode === "all") await states(browser, origin);
  if (mode === "serve") { console.log(origin + page); return; }
  await browser.close();
  server.close();
});
