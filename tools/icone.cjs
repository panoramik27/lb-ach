const puppeteer = require('puppeteer-core'); const fs = require('fs');
const font = fs.readFileSync(__dirname + '/../static/fonts/manrope-latin-800-normal.woff2').toString('base64');
const font7 = fs.readFileSync(__dirname + '/../static/fonts/manrope-latin-700-normal.woff2').toString('base64');
// plein = fond jusqu'aux bords (icône adaptative Android, contenu dans la zone sûre) ; sinon coins arrondis
const page = (size, plein) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:M;font-weight:800;src:url(data:font/woff2;base64,${font})}
@font-face{font-family:M;font-weight:700;src:url(data:font/woff2;base64,${font7})}
html,body{margin:0;background:transparent}
.i{width:${size}px;height:${size}px;background:#1E5A48;border-radius:${plein ? 0 : size * 0.22}px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:M;line-height:1}
.lb{font-weight:800;font-size:${size * (plein ? 0.34 : 0.42)}px;color:#fff;letter-spacing:-.02em}
.ach{font-weight:700;font-size:${size * (plein ? 0.125 : 0.155)}px;color:#BFE0D1;letter-spacing:.16em;margin-top:${size * 0.045}px;padding-left:.16em}
</style><div class="i"><div class="lb">LB</div><div class="ach">ACH</div></div>`;
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage();
  for (const [name, size, plein] of [['icon-512', 512, false], ['icon-192', 192, false], ['icon-maskable-512', 512, true], ['apple-touch-icon', 180, true]]) {
    await p.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
    await p.setContent(page(size, plein), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: __dirname + '/../static/icons/' + name + '.png', omitBackground: true });
  }
  await b.close(); console.log('icônes faites');
})();
