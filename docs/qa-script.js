/* eslint-disable */
const { chromium } = require('playwright-core'); // npm i playwright-core; set executablePath to your Chrome
const SECRET = 'RAHASIA-SURAT-xyz Ya Allah semoga aku istiqamah';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const report = [];
  for (const [w, h] of [[360, 740], [390, 844], [430, 932], [1280, 800]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, acceptDownloads: true, hasTouch: w < 500, isMobile: w < 500 });
    const page = await ctx.newPage();
    const reqs = []; const errs = [];
    page.on('request', r => reqs.push(r.url() + ' ' + (r.postData() || '')));
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', e => errs.push(String(e)));
    const r = { w, overflow: [], smallTargets: new Set() };
    const check = async (name) => {
      await page.waitForTimeout(650);
      const o = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      if (o) r.overflow.push(name);
      const small = await page.evaluate(() => [...document.querySelectorAll('button,a,input,textarea,summary')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.height < 44) && getComputedStyle(e).display !== 'none'; }).map(e => (e.innerText || e.getAttribute('aria-label') || e.tagName).slice(0, 30) + ':' + Math.round(e.getBoundingClientRect().height)));
      small.forEach(s => r.smallTargets.add(name + '>' + s));
      await page.screenshot({ path: `/home/user/qa/shots/${w}-${name}.png`, fullPage: true });
    };
    await page.goto('http://localhost:3100/'); await page.evaluate(() => document.fonts.ready);
    await check('01-welcome');
    await page.getByRole('button', { name: 'Write Your Letter' }).click(); await check('02-reflection');
    await page.getByRole('radio').nth(0).click(); await check('02b-reflection-selected');
    await page.getByRole('button', { name: 'Continue' }).click(); await check('03-editor-empty');
    r.previewDisabledWhenEmpty = await page.getByRole('button', { name: 'Preview My Letter' }).isDisabled();
    await page.fill('#letter', SECRET + '\nBaris kedua.\n\nParagraf ketiga yang lebih panjang untuk menguji auto resize textarea di layar kecil. ' .repeat(3));
    await check('03b-editor-filled');
    await page.fill('#letter', 'x'.repeat(2100));
    r.maxLen = (await page.inputValue('#letter')).length;
    await page.fill('#letter', SECRET + '\nBaris kedua.\n\nParagraf ketiga.');
    await page.getByRole('button', { name: 'Preview My Letter' }).click(); await check('04-preview');
    r.lineBreaks = await page.evaluate(() => getComputedStyle(document.querySelector('article [data-private]')).whiteSpace);
    await page.getByRole('button', { name: 'Edit My Letter' }).click();
    r.editKeepsText = (await page.inputValue('#letter')).startsWith(SECRET);
    await page.getByRole('button', { name: 'Preview My Letter' }).click();
    await page.getByRole('button', { name: 'Continue' }).click(); await check('05-privacy');
    r.createDisabledBeforeConsent = await page.getByRole('button', { name: 'Create My Card' }).isDisabled();
    r.consentPreselected = await page.isChecked('input[type=checkbox]');
    await page.check('input[type=checkbox]');
    await page.getByRole('button', { name: 'Create My Card' }).click();
    await page.waitForSelector('img[alt^="Kartu"]', { timeout: 10000 }); await check('06-card');
    await page.fill('input[placeholder^="Misalnya"]', 'A.R.'); await page.waitForTimeout(900); await check('06b-card-signature');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download My Card' }).click()]);
    const p = `/home/user/qa/shots/card-${w}.png`; await dl.saveAs(p);
    r.cardFile = p;
    await page.getByRole('button', { name: 'Share My Card' }).click(); await page.waitForTimeout(500);
    r.shareStatus = await page.getByRole('status').innerText();
    await page.getByRole('button', { name: 'Selesai' }).click(); await check('07-completion');
    r.taglineVisible = (await page.content()).includes('Berangkat dengan Tenang');
    // browser back goes to previous step
    await page.goBack(); await page.waitForTimeout(400);
    r.backToCard = await page.getByRole('button', { name: 'Download My Card' }).isVisible().catch(() => false);
    r.letterInRequests = reqs.filter(x => x.includes('RAHASIA') || x.includes('istiqamah') || x.includes('A.R.'));
    r.externalRequests = reqs.filter(x => !x.startsWith('http://localhost:3100') && !x.startsWith('blob:') && !x.startsWith('data:'));
    r.consoleErrors = errs;
    r.storage = await page.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage) + document.cookie);
    r.smallTargets = [...r.smallTargets];
    report.push(r);
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 1));
})();
