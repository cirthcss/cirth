const fs = require('node:fs');
const path = require('node:path');
const base = path.resolve(process.argv[3] || __dirname);
const work = path.resolve(process.argv[2] || path.join(__dirname, 'work'));
fs.mkdirSync(base, { recursive: true });
const { chromium, firefox, webkit } = require(require.resolve('@playwright/test', { paths: [process.cwd()] }));
const { createServer, startServer } = require(path.join(work, 'scripts/lib/docs-site'));
const result = { embeds: [], overview: [], controls: [] };
(async () => {
  const server = createServer(); const origin = await startServer(server);
  try {
    for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
      const browser = await engine.launch({ headless: true });
      const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
      for (const file of ['cirth.min.css', 'cirth.scoped.min.css', 'cirth.classless.min.css', 'cirth.classless.scoped.min.css']) {
        const css = fs.readFileSync(path.join(work, 'dist', file), 'utf8');
        const scoped = file.includes('.scoped');
        await page.setContent(`<!doctype html><html lang="en"><head><style>${css}</style></head><body>${scoped ? '<div class="cirth">' : ''}<p>Hidden embed audit</p><embed hidden id="plain"><embed hidden class="card" id="card"><embed hidden class="container" id="container"><embed hidden class="badge" id="badge">${scoped ? '</div>' : ''}</body></html>`);
        result.embeds.push({ browser: name, file, nodes: await page.locator('embed').evaluateAll(nodes => nodes.map(node => {
          const r = node.getBoundingClientRect(), s = getComputedStyle(node);
          return { id: node.id, width: r.width, height: r.height, display: s.display, padding: s.padding, border: s.borderWidth };
        })) });
        if (file === 'cirth.min.css') await page.screenshot({ path: path.join(base, name + '-embeds.png') });
      }
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(origin + '/docs/');
        result.overview.push({ browser: name, width, state: await page.evaluate(() => {
          const cards = [...document.querySelectorAll('.docs-destinations a, .docs-overview a.card, .docs-content .grid > a.card')];
          return { cards: cards.map(a => ({ height: a.getBoundingClientRect().height, name: a.getAttribute('aria-labelledby') || a.textContent.trim() })), overflow: document.documentElement.scrollWidth > innerWidth };
        }) });
        if (name === 'chromium') await page.screenshot({ path: path.join(base, `overview-${width}.png`), fullPage: width < 500 });
      }
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.goto(origin + '/forms/checkbox-radio-switch/');
      await page.locator('[data-explorer]').first().waitFor();
      result.controls.push({ browser: name, state: await page.locator('[data-explorer]').first().evaluate(node => {
        const fieldset = node.querySelector('[data-explorer-view]');
        const copy = node.querySelector('[data-explorer-copy]');
        return { viewHeight: fieldset.getBoundingClientRect().height, copyHeight: copy.getBoundingClientRect().height,
          optionHeights: [...fieldset.querySelectorAll('label')].map(n => n.getBoundingClientRect().height) };
      }) });
      await browser.close();
    }
  } finally { await new Promise(resolve => server.close(resolve)); }
  fs.writeFileSync(path.join(base, 'edge-and-docs-results.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
})().catch(error => { console.error(error); process.exitCode = 1; });
