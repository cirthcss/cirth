const fs = require('node:fs');
const path = require('node:path');
const base = path.resolve(process.argv[3] || __dirname);
const work = path.resolve(process.argv[2] || path.join(__dirname, 'work'));
fs.mkdirSync(base, { recursive: true });
const { chromium, firefox, webkit } = require(require.resolve('@playwright/test', { paths: [process.cwd()] }));
const css = fs.readFileSync(path.join(work, 'dist/cirth.min.css'), 'utf8');
const output = { browsers: {}, validation: [], contrast: [], direction: [] };
const group = (id, attrs = '') => `<fieldset class="segmented" id="${id}"><legend>${id}</legend><label><input type="radio" name="${id}" checked ${attrs}> Monthly</label><label><input type="radio" name="${id}" ${attrs}> Yearly</label><label><input type="radio" name="${id}" disabled> Lifetime</label></fieldset>`;
const markup = `<main class="container"><h1>Segmented audit</h1>${group('normal')}${group('invalid', 'aria-invalid="true"')}${group('valid', 'aria-invalid="false"')}<p><label><input type="radio" checked aria-invalid="true" name="plain-invalid"> Native invalid radio</label></p><div class="actions">${group('actions')}<button>Apply</button></div><p><input type="checkbox" role="switch" checked style="direction: rtl" aria-label="RTL by CSS" id="css-rtl"></p></main>`;
const html = extra => `<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><style>${css}${extra}</style></head><body>${markup}</body></html>`;
(async () => {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch({ headless: true });
    output.browsers[name] = browser.version();
    const page = await browser.newPage({ viewport: { width: 1024, height: 1000 }, reducedMotion: 'reduce' });
    await page.setContent(html(''));
    output.validation.push({ browser: name, states: await page.evaluate(() => ['normal', 'invalid', 'valid'].map(id => {
      const label = document.querySelector('#' + id + ' label');
      const input = label.querySelector('input');
      return { id, text: getComputedStyle(label).color, border: getComputedStyle(label, '::before').borderColor,
        fill: getComputedStyle(label, '::before').backgroundColor, inputColor: getComputedStyle(input).backgroundColor,
        inputOpacity: getComputedStyle(input).opacity };
    })) });
    output.direction.push({ browser: name, state: await page.locator('#css-rtl').evaluate(node => ({
      direction: getComputedStyle(node).direction, semanticRTL: node.matches(':dir(rtl)'), translate: getComputedStyle(node, '::before').translate,
    })) });
    for (const preset of ['default', 'plain', 'material', 'metro']) {
      const extra = preset === 'default' ? '' : fs.readFileSync(path.join(work, 'dist/presets/' + preset + '.min.css'), 'utf8');
      await page.setContent(html(extra));
      for (const scheme of ['light', 'dark']) {
        await page.evaluate(value => document.documentElement.dataset.theme = value, scheme);
        output.contrast.push({ browser: name, preset, scheme, result: await page.evaluate(() => {
          const label = document.querySelector('#normal label:nth-of-type(2)');
          const ctx = document.createElement('canvas').getContext('2d');
          const rgb = color => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = color; ctx.fillRect(0, 0, 1, 1); return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3); };
          const lum = values => values.map(v => { const c = v / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
          const ink = rgb(getComputedStyle(label).color); const fill = rgb(getComputedStyle(label).backgroundColor);
          const l1 = lum(ink), l2 = lum(fill);
          return { ink, fill, ratio: (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05), weight: getComputedStyle(label).fontWeight };
        }) });
      }
    }
    await page.setContent(html(''));
    await page.screenshot({ path: path.join(base, name + '-normal.png'), fullPage: true });
    await page.emulateMedia({ forcedColors: 'active' });
    await page.locator('#normal input').nth(1).focus();
    await page.screenshot({ path: path.join(base, name + '-forced.png'), fullPage: true });
    await browser.close();
  }
  fs.writeFileSync(path.join(base, 'probe-results.json'), JSON.stringify(output, null, 2));
  console.log(JSON.stringify({ browsers: output.browsers, validation: output.validation, lowContrast: output.contrast.filter(x => x.result.ratio < 4.5), minRatio: Math.min(...output.contrast.map(x => x.result.ratio)), direction: output.direction }, null, 2));
})().catch(error => { console.error(error); process.exitCode = 1; });
