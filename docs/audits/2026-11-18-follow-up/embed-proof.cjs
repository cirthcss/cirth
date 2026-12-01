const fs = require('node:fs');
const path = require('node:path');
const { chromium, firefox, webkit } = require(require.resolve('@playwright/test', { paths: [process.cwd()] }));
const base = path.resolve(process.argv[3] || __dirname);
const work = path.resolve(process.argv[2] || path.join(__dirname, 'work'));
fs.mkdirSync(base, { recursive: true });
const css = fs.readFileSync(path.join(work, 'dist/cirth.min.css'), 'utf8');
(async () => {
  const results = [];
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch();
    const page = await browser.newPage();
    const data = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="80"%3E%3Crect width="80" height="80" fill="red"/%3E%3C/svg%3E';
    await page.setContent(`<!doctype html><html lang="en"><body><p>Hidden embeds</p><embed hidden class="card" id="empty"><embed hidden type="image/svg+xml" src='${data}' class="card" id="image"><p>End</p></body></html>`);
    const read = () => page.locator('embed').evaluateAll(nodes => nodes.map(node => { const r = node.getBoundingClientRect(); return { id: node.id, width: r.width, height: r.height }; }));
    await page.waitForTimeout(300);
    const before = await read();
    await page.addStyleTag({ content: css });
    await page.waitForTimeout(300);
    const after = await read();
    results.push({ browser: name, before, after });
    await page.screenshot({ path: path.join(base, name + '-embed-proof.png') });
    await browser.close();
  }
  fs.writeFileSync(path.join(base, 'embed-proof-results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
})().catch(error => { console.error(error); process.exitCode = 1; });
