/**
 * End-to-end check for /before-the-journey. Needs Playwright with Chromium.
 *   npm run build && npx next start -p 3100
 *   node docs/qa-journey.js [baseUrl] [outputDir]
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.argv[2] || 'http://localhost:3100';
const OUT = process.argv[3] || '/tmp/qa-journey';
const SECRET = 'RAHASIAxyz';
const JOURNAL = `Hari ini aku belajar bersyukur untuk hal kecil yang sering luput. ${SECRET} kalimat ini hanya untukku.\nSemoga aku bisa menjaganya.`;
const VIEWPORTS = [[360, 740], [390, 844], [430, 932], [1280, 800]];

fs.mkdirSync(OUT, { recursive: true });

async function run(browser, [width, height]) {
  const results = [];
  const check = (name, ok, detail = '') => results.push({ name, ok: !!ok, detail });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: width === 390 ? 2 : 1, isMobile: width < 700, hasTouch: width < 700, acceptDownloads: true });
  const page = await context.newPage();
  const requests = [];
  const errors = [];
  page.on('request', (r) => requests.push(`${r.url()} ${r.postData() || ''}`));
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/_vercel|404|interest-cohort/.test(m.text() + m.location().url) && errors.push(m.text()));
  const button = (name) => page.getByRole('button', { name, exact: true });

  const screen = async (name) => {
    await page.waitForTimeout(550);
    const layout = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      small: [...document.querySelectorAll('main button, main a')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5); }).map((e) => e.textContent.trim()),
    }));
    check(`${name}: no horizontal scroll`, layout.overflow <= 0, String(layout.overflow));
    check(`${name}: tap targets >= 44 px`, layout.small.length === 0, layout.small.join(', '));
    if (width === 390 || width === 1280) await page.screenshot({ path: path.join(OUT, `${name}-${width}.png`), fullPage: true });
  };
  const designsReady = () => page.waitForFunction(() => document.querySelectorAll('img[alt^="Desain"]').length === 4, null, { timeout: 30000 });

  await page.goto(`${BASE}/before-the-journey`);
  await screen('01-cover');
  await button('Start Your Journey').click();
  await screen('02-journey');
  await button('Explore Reflection').click();
  await screen('03-categories');
  await button('Preparation').click();
  check('switch journey shows 4 preparation categories', (await page.locator('main li').count()) === 4);
  await button('Reflection').click();
  await page.getByRole('button', { name: /My Gratitude/ }).click();
  check('save disabled while empty', await button('Save My Reflection').isDisabled());
  await page.locator('#journal').fill(JOURNAL);
  await screen('04-write');

  // Unsaved writing survives a reload
  await page.reload();
  await button('Start Your Journey').click();
  await button('Explore Reflection').click();
  await page.getByRole('button', { name: /My Gratitude/ }).click();
  check('draft restored after reload', (await page.locator('#journal').inputValue()) === JOURNAL);

  await button('Save My Reflection').click();
  await designsReady();
  check('suggested text is one unchanged sentence', await page.getByText('Hari ini aku belajar bersyukur untuk hal kecil yang sering luput.', { exact: true }).isVisible());
  check('choose disabled until a design is selected', await button('Choose This Design').isDisabled());
  await page.locator('img[alt="Desain Kain Sulam"]').click();
  await screen('05-designs');

  // Edit text: limit is enforced by the user, never by cutting
  await button('Edit Text').click();
  await page.locator('#story-text').fill('a '.repeat(200) + 'b');
  check('over-long text blocks and is kept whole', (await button('Use This Text').isDisabled()) && (await page.locator('#story-text').inputValue()).length === 401);
  await page.getByRole('button', { name: 'Semoga aku bisa menjaganya.' }).click();
  await page.locator('#story-title').fill('Hari ini');
  await screen('06-edit');
  await button('Use This Text').click();
  await designsReady();
  const before = await page.locator('img[alt="Desain Kain Sulam"]').getAttribute('src');
  await button('Generate Again').click();
  await page.waitForFunction((b) => { const i = document.querySelector('img[alt="Desain Kain Sulam"]'); return i && i.src !== b; }, before);
  await designsReady();
  await button('Choose This Design').click();
  await screen('07-final');

  const [file] = await Promise.all([page.waitForEvent('download'), button('Download Story').click()]);
  const png = fs.readFileSync(await file.path());
  check('PNG is 1080 x 1920', png.toString('ascii', 1, 4) === 'PNG' && png.readUInt32BE(16) === 1080 && png.readUInt32BE(20) === 1920, file.suggestedFilename());

  // Share: file goes to the share sheet when supported, otherwise it is downloaded
  await page.evaluate(() => { navigator.canShare = () => true; navigator.share = async (d) => { window.__shared = d.files[0].name; }; });
  await button('Share to Instagram').click();
  await page.waitForTimeout(150);
  check('share passes the PNG file', (await page.evaluate(() => window.__shared)) === 'before-the-journey-kain.png');
  await page.evaluate(() => { navigator.canShare = () => false; });
  const [fallback] = await Promise.all([page.waitForEvent('download'), button('Share to Instagram').click()]);
  check('share falls back to download', !!fallback);

  await button('Choose Another Design').click();
  check('choose another returns to the four designs', (await page.locator('img[alt^="Desain"]').count()) === 4);

  // History: revisit after reload, edit, delete
  await page.reload();
  await button('Buka jurnalku').click();
  check('entry persists after reload', (await page.locator('main li').count()) === 1);
  await page.locator('main li button').first().click();
  await screen('08-history');
  await button('Edit').click();
  await page.locator('#journal').fill(`${JOURNAL} Tambahan.`);
  await button('Save Changes').click();
  await designsReady();
  await button('Jurnalku').click();
  check('edit updates the same entry', (await page.locator('main li').count()) === 1 && (await page.locator('main li').innerText()).includes('Tambahan'));
  await button('Hapus').click();
  await button('Ya, hapus').click();
  check('delete removes the entry', (await page.getByText('Belum ada tulisan di browser ini.').count()) === 1);
  check('nothing of the entry stays in storage', !(await page.evaluate(() => JSON.stringify(localStorage))).includes(SECRET));
  await screen('09-empty');

  // A single sentence longer than a Story goes to the editor, whole
  await button('Mulai menulis').click();
  await button('Start Preparing').click();
  await page.getByRole('button', { name: /My Questions/ }).click();
  const long = `Aku ${'ingin tahu '.repeat(40)}semuanya.`;
  await page.locator('#journal').fill(long);
  await button('Save My Reflection').click();
  check('over-long sentence opens the editor uncut', (await page.locator('#story-text').inputValue()) === long);

  // Storage refused by the browser: say so, keep the flow working
  await page.reload();
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('blocked'); }; });
  await button('Start Your Journey').click();
  await button('Explore Reflection').click();
  await page.getByRole('button', { name: /My Intention/ }).click();
  await page.locator('#journal').fill('Tetap bisa dibuat.');
  await button('Save My Reflection').click();
  await designsReady();
  check('blocked storage is reported, Story still works', await page.getByText(/tidak mengizinkan penyimpanan/).isVisible());

  await page.goto(`${BASE}/before-the-journey/privasi`);
  await screen('10-privasi');

  check('journal text in no network request', !requests.some((r) => r.includes(SECRET) || decodeURIComponent(r.split(' ')[0]).includes('bersyukur')));
  check('no third-party requests', requests.every((r) => r.startsWith(BASE) || r.startsWith('blob:') || r.startsWith('data:')), requests.filter((r) => !r.startsWith(BASE) && !/^(blob|data):/.test(r)).join(' | ').slice(0, 200));
  check('no console or page errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  await context.close();
  return { viewport: `${width}x${height}`, results };
}

(async () => {
  const browser = await chromium.launch();
  const all = await Promise.allSettled(VIEWPORTS.map((v) => run(browser, v)));
  await browser.close();
  let failed = 0;
  all.forEach((r, i) => {
    if (r.status === 'rejected') { failed++; console.log(`${VIEWPORTS[i].join('x')}: CRASHED ${r.reason.message}`); return; }
    const bad = r.value.results.filter((x) => !x.ok);
    failed += bad.length;
    console.log(`${r.value.viewport}: ${r.value.results.length - bad.length}/${r.value.results.length} passed`);
    bad.forEach((b) => console.log(`  FAIL ${b.name} ${b.detail}`));
  });
  process.exit(failed ? 1 : 0);
})();
