import assert from 'node:assert/strict';

const {chromium, devices} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PREVIEW_ORIGIN || 'http://127.0.0.1:5173';
const browser = await chromium.launch({headless: true, channel: process.env.BROWSER_CHANNEL || undefined});
const family = 'Nanum YetHangul';
const samples = ['ᄒᆞᆫ', 'ᄀᆞᇀ', 'ᄆᆞ', 'ᄋᆞᆷ', 'ᄄᆞᆯ'];

try {
  const desktop = await browser.newContext({permissions: ['clipboard-read', 'clipboard-write']});
  const page = await desktop.newPage();
  const fontRequests = [];
  const errors = [];
  page.on('request', request => {
    if (request.resourceType() === 'font') fontRequests.push(request.url());
  });
  page.on('pageerror', error => errors.push(error.message));
  for (const route of ['/', '/ko/', '/ga/']) {
    await page.goto(origin + route);
    await page.locator('#full-date').waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    assert.equal(fontRequests.length, 0);
    assert.match(await page.locator('.brand').evaluate(element => getComputedStyle(element).fontFamily), /Georgia/);
  }

  await page.goto(origin + '/');
  await page.locator('#language').selectOption('jje');
  await page.waitForFunction(() => document.documentElement.lang === 'jje');
  assert.equal(new URL(page.url()).pathname, '/jje/');
  assert.equal(await page.evaluate(() => localStorage.getItem('guide-language')), 'jje');
  assert.equal(await page.locator('#language option:checked').textContent(), '제주어');
  assert.deepEqual(await page.locator('.language-notice p').evaluateAll(lines => lines.map(line => line.lang)), ['ko', 'jje']);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  assert.equal(fontRequests.length, 1);
  assert.ok(await page.evaluate(family => [...document.fonts].some(face => face.family.includes(family) && face.status === 'loaded'), family));

  const shaping = await page.evaluate(({samples, family}) => {
    const canvas = document.createElement('canvas').getContext('2d');
    canvas.font = `40px "${family}"`;
    const modern = canvas.measureText('한').width;
    return samples.map(text => ({
      text, modern, actual: canvas.measureText(text).width,
      separated: canvas.measureText([...text].join(' ')).width,
    }));
  }, {samples, family});
  for (const {text, modern, actual, separated} of shaping) {
    assert.ok(Math.abs(actual - modern) < 1 && separated > actual, text);
  }
  const exact = 'ᄀᆞᇀ은';
  const notice = await page.locator('.language-notice p[lang=jje]').textContent();
  assert.ok(notice.includes(exact));
  await page.evaluate(text => navigator.clipboard.writeText(text), exact);
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), exact);

  await page.locator('#dismiss-language-notice').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.language-notice').count(), 0);
  assert.equal(await page.locator('#language').evaluate(element => element === document.activeElement), true);
  await page.reload();
  await page.locator('#full-date').waitFor();
  assert.equal(await page.locator('.language-notice').count(), 0);
  for (const [route, selector] of [
    ['about', '.about-page h1'], ['privacy', '.legal-copy'], ['terms', '.legal-copy'],
    ['complete', '.reference h1'], ['item/holiday-music?date=2026-12-10', '.item-overview'],
    ['feedback', '.information'], ['unknown', '.information'],
  ]) {
    await page.goto(`${origin}/jje/#${route}`);
    const element = page.locator(selector);
    await element.waitFor();
    assert.match(await element.textContent(), /[가-힣]/u, route);
  }
  await page.locator('#open-update-log').click();
  await page.locator('#update-log[open]').waitFor();
  assert.match(await page.locator('#update-log').textContent(), /제주어로도 볼 수 이수다/);
  await page.keyboard.press('Escape');
  await page.locator('#update-log').waitFor({state: 'hidden'});
  assert.deepEqual(errors, []);
  await desktop.close();

  for (const model of ['iPhone 13', 'iPad Mini', 'Pixel 7']) {
    const {defaultBrowserType, ...device} = devices[model];
    const mobile = await browser.newContext(device);
    const page = await mobile.newPage();
    await page.route('**/*.woff2', route => route.abort());
    await page.goto(origin + '/jje/');
    await page.waitForFunction(() => [...document.fonts].some(face => face.status === 'error'));
    await page.locator('#appearance').selectOption('dark');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.locator('#appearance').selectOption('light');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    assert.equal(await page.locator('.language-notice p').count(), 2);
    assert.match(await page.locator('.language-notice p').first().textContent(), /제대로 표시되지 않을 수 있습니다/);
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('#dismiss-language-notice').click();
    await page.reload();
    await page.locator('#full-date').waitFor();
    assert.equal(await page.locator('.language-notice').count(), 0);
    await mobile.close();
    console.log(`${model} emulation in Chromium passed dark/light, font-blocked notice, and larger text.`);
  }
  console.log('Desktop Chrome passed font requests, loaded face, syllable metrics, Unicode clipboard, routing, localized pages, and notice focus and persistence.');
} finally {
  await browser.close();
}
