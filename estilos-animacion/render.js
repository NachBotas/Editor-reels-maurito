// node render.js <style> [fps] [seconds] -> frames/<style>/0000.png
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [style, fps = 30, secs = 2, hd = ''] = process.argv.slice(2);
  const dir = `${__dirname}/frames/${style}`; fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 720, height: 1280 } });
  p.on('pageerror', e => console.error('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.error('CONSOLE', m.text()));
  await p.goto(`http://127.0.0.1:8765/index.html?s=${style}${hd ? '&hd=1' : ''}`);
  await p.waitForFunction('window.ready === true', null, { timeout: 30000 });
  const n = Math.round(fps * secs);
  for (let i = 0; i < n; i++) {
    const url = await p.evaluate(t => window.renderFrame(t), i / fps);
    fs.writeFileSync(`${dir}/${String(i).padStart(4, '0')}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close(); console.log(style, n, 'frames');
})();
