// Application-first direction, 2026-12-04: what the current default build
// gives an application screen (specs/application-first-direction.md).
//   node tools/measure-current.cjs <tree>   (a copy with dist/ built)
const fs = require("node:fs"), path = require("node:path");
const tree = process.argv[2];
const pw = require(path.join(tree, "node_modules/@playwright/test"));
const css = fs.readFileSync(path.join(tree, "dist/cirth.min.css"), "utf8");
const html = `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"><style>${css}</style></head><body>
<main class="container" id="c">
<p id="p">Body text</p>
<button id="b">Save</button> <input id="i" type="text" value="x">
<select id="s"><option>A</option></select>
<label><input id="cb" type="checkbox"> Check</label>
<label><input id="sw" type="checkbox" role="switch"> Switch</label>
<table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr id="tr"><td>1</td><td><span class="badge" id="bd">Live</span></td></tr></tbody></table>
<section class="card" id="card"><p>Card</p></section>
<div id="after">A div after a card</div>
<nav><ul><li><a href="#" id="nl">Link</a></li></ul></nav>
<fieldset class="segmented" id="seg"><legend>View</legend><label><input type="radio" name="v" checked>List</label><label><input type="radio" name="v">Grid</label></fieldset>
<dialog id="d"><p>Dialog</p></dialog>
</main></body></html>`;
(async () => {
  const out = {};
  for (const [name, type] of [["chromium", pw.chromium], ["firefox", pw.firefox], ["webkit", pw.webkit]]) {
    const browser = await type.launch();
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.setContent(html);
    out[name] = { version: browser.version(), ...(await page.evaluate(() => {
      const r = (id) => document.getElementById(id).getBoundingClientRect();
      const cs = (id) => getComputedStyle(document.getElementById(id));
      const after = r("after").top - r("card").bottom;
      const root = getComputedStyle(document.documentElement);
      return {
        bodyFontSize: cs("p").fontSize, bodyLineHeight: cs("p").lineHeight,
        buttonHeight: r("b").height, buttonPaddingInline: cs("b").paddingInline, buttonFontSize: cs("b").fontSize,
        inputHeight: r("i").height, selectHeight: r("s").height,
        checkboxSize: r("cb").width, switchWidth: r("sw").width, switchHeight: r("sw").height,
        tableRowHeight: r("tr").height, badgeHeight: r("bd").height, badgeFontSize: cs("bd").fontSize,
        containerWidth: r("c").width, containerMax: root.getPropertyValue("--cirth-container-max-width").trim(),
        gapCardToDiv: after, navLinkHeight: r("nl").height, segmentedHeight: document.querySelector("#seg label").getBoundingClientRect().height,
        radiusControl: cs("b").borderTopLeftRadius, radiusCard: cs("card").borderTopLeftRadius,
        transition: root.getPropertyValue("--cirth-transition").trim(),
        buttonShadow: cs("b").boxShadow, cardShadow: cs("card").boxShadow, inputShadow: cs("i").boxShadow,
      };
    })) };
    await browser.close();
  }
  console.log(JSON.stringify(out, null, 1));
})();
