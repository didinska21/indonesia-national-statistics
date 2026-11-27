// Uses an existing Playwright installation and browser. It never installs or downloads a browser.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { indicators } from '../app/indicator-catalog.js';
import { provinces } from '../app/data-provinces.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const moduleName = process.env.PLAYWRIGHT_MODULE;
const { chromium } = await import(moduleName ? pathToFileURL(moduleName).href : 'playwright-core');
const capture = process.argv.includes('--capture');
const origin = 'http://127.0.0.1:4173';
const errors = [], externalRequests = [], failedRequests = [], checks = [];
const routeNames = ['home', 'population', 'economy', 'employment', 'prices', 'trade', 'regions', 'health'];
const routeLabels = ['Dashboard', 'Population', 'Economy', 'Employment', 'Prices', 'Trade', 'Regions', 'Health & education'];
await mkdir(join(root, '.verification'), { recursive: true });

const server = spawn(process.execPath, ['serve.ts', '--port', '4173'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
await new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error('Preview server did not start.')), 10000);
  server.stdout.once('data', () => { clearTimeout(timeout); resolve(); });
  server.once('error', reject);
  server.once('exit', code => { if (code) reject(new Error(`Preview server exited ${code}`)); });
});

let browser;
try {
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await context.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith(origin + '/')) return route.continue();
    externalRequests.push(url);
    return route.abort();
  });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('requestfailed', request => failedRequests.push(request.url()));
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  await page.goto(origin, { waitUntil: 'networkidle' });
  await page.waitForSelector('main[data-route="home"]');

  async function visit(name) {
    const index = routeNames.indexOf(name);
    await page.locator('#navigation').getByRole('link', { name: routeLabels[index], exact: true }).click();
    await page.waitForSelector(`main[data-route="${name}"]`);
    assert.equal(await page.locator('main h1').count(), 1, `${name} heading`);
    assert.ok(await page.locator('main svg.chart').count() >= 1, `${name} charts`);
    await assertLayout(page, name);
  }
  async function assertLayout(target, label) {
    const size = await target.evaluate(() => ({ viewport: innerWidth, body: document.documentElement.scrollWidth }));
    assert.ok(size.body <= size.viewport, `${label} horizontal overflow: ${size.body}/${size.viewport}`);
  }

  for (const route of routeNames) { await visit(route); checks.push(`desktop nav: ${route}`); }

  for (const route of routeNames) {
    await visit(route);
    const destinations = [...new Set(await page.locator('main a[href^="#"]').evaluateAll(links => links.map(link => link.hash.slice(1))))];
    for (const destination of destinations) {
      await page.locator(`main a[href="#${destination}"]`).first().click();
      await page.waitForSelector(`main[data-route="${destination}"]`);
      await visit(route);
      checks.push(`topic link: ${route} → ${destination}`);
    }
  }

  await visit('population');
  for (const [tab, text] of [['total', 'A growing population'], ['age', 'An age profile'], ['urban', 'The urban share']]) {
    await page.locator(`#tab-${tab}`).click();
    assert.equal(await page.locator(`#tab-${tab}`).getAttribute('aria-selected'), 'true');
    assert.ok((await page.locator('#tab-content').innerText()).includes(text));
    checks.push(`population tab: ${tab}`);
  }
  await page.locator('#tab-total').click();
  await page.locator('#tab-total').press('ArrowRight');
  assert.equal(await page.locator('#tab-age').getAttribute('aria-selected'), 'true');
  await page.locator('#tab-age').press('End');
  assert.equal(await page.locator('#tab-urban').getAttribute('aria-selected'), 'true');
  checks.push('population tab keyboard: arrows, Home/End');

  for (const route of ['home', 'economy', 'prices']) {
    await visit(route);
    const modes = route === 'economy' ? ['gdp', 'growth', 'sectors'] : [null];
    for (const mode of modes) {
      if (mode) await page.locator(`#tab-${mode}`).click();
      const values = new Set();
      for (const year of [2020, 2021, 2022, 2023, 2024, 2025]) {
        await page.locator('#year-select').selectOption(String(year));
        const kpi = await page.locator('.kpi').first().innerText();
        values.add(kpi);
        assert.ok(kpi.includes(String(year)), `${route} KPI source year ${year}`);
        if (mode !== 'sectors') {
          const chart = page.locator('main svg.chart').first();
          assert.ok((await chart.textContent()).includes(String(year)), `${route} chart end year ${year}`);
        } else {
          assert.ok((await page.locator('#tab-content').innerText()).includes(String(year)));
        }
        checks.push(`${route}${mode ? '/' + mode : ''} reference year: ${year}`);
      }
      assert.equal(values.size, 6, `${route} each year's KPI text differs`);
    }
    await page.locator('#year-select').selectOption('2024');
    if (route === 'economy') await page.locator('#tab-gdp').click();
  }

  for (const route of ['economy', 'employment', 'prices']) {
    await visit(route);
    const details = page.locator('details');
    for (let i = 0; i < await details.count(); i++) {
      await details.nth(i).locator('summary').click();
      assert.ok(await details.nth(i).getAttribute('open') !== null);
      assert.ok(await details.nth(i).locator('tbody tr').count() > 0);
      await details.nth(i).locator('summary').click();
    }
    checks.push(`${route}: expandable chart table`);
  }

  await visit('regions');
  assert.equal(await page.locator('#province-table tbody tr').count(), 10);
  for (const metric of ['population', 'density', 'grdp']) {
    await page.locator('#region-sort').selectOption(metric);
    const expected = [...provinces].sort((a, b) => b[metric] - a[metric]);
    assert.equal(await page.locator('.province-name').first().innerText(), expected[0].name);
    assert.ok((await page.locator('.region-layout svg.chart title').first().textContent()).toLowerCase().includes(metric === 'grdp' ? 'grdp' : metric));
    await page.locator('#sort-direction').click();
    assert.equal(await page.locator('.province-name').first().innerText(), expected.at(-1).name);
    await page.locator('#sort-direction').click();
    checks.push(`regions: ${metric} ascending and descending`);
  }
  for (const metric of ['density', 'population', 'grdp']) {
    await page.locator(`[data-sort="${metric}"]`).click();
    assert.equal(await page.locator('#region-sort').inputValue(), metric);
    await page.locator(`[data-sort="${metric}"]`).click();
    checks.push(`regions: table heading ${metric}`);
  }
  for (const [query, count] of [['java', 5], ['jawa', 3], ['sumatra', 3], ['BALI', 1], ['  west java  ', 1], ['no-such-province', 0], ['<img src=x onerror=alert(1)>', 0]]) {
    await page.locator('#province-search').fill(query);
    assert.equal(await page.locator('#province-table tbody tr').count(), count, `province query ${query}`);
    assert.equal(await page.locator('.region-layout svg.chart g').count(), count, 'chart rows follow filter');
    if (!count) assert.ok((await page.locator('.empty-results').innerText()).includes('No provinces match'));
    assert.equal(await page.locator('#region-output img').count(), 0, 'query is escaped');
    checks.push(`regions filter: ${query}`);
  }
  await page.locator('#reset-regions').click();
  assert.equal(await page.locator('#province-search').inputValue(), '');
  assert.equal(await page.locator('#region-sort').inputValue(), 'population');
  assert.equal(await page.locator('#province-table tbody tr').count(), 10);
  checks.push('regions: reset restores all rows, order and metric');

  for (const [label, route] of indicators) {
    await page.locator('#indicator-search').fill(label);
    const result = page.locator('#search-results a').filter({ has: page.getByText(label, { exact: true }) });
    await result.click();
    await page.waitForSelector(`main[data-route="${route}"]`);
    assert.equal(await page.locator('#search-results').isVisible(), false);
    checks.push(`indicator search: ${label} → ${route}`);
  }
  await page.locator('#indicator-search').fill('zzzz-invalid');
  assert.ok((await page.locator('#search-results').innerText()).includes('No indicators found'));
  await page.locator('#indicator-search').press('Escape');
  assert.equal(await page.locator('#search-results').isVisible(), false);
  await page.keyboard.press('Control+k');
  await page.keyboard.type('GDP');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForSelector('main[data-route="economy"]');
  checks.push('indicator search: no results, Escape, Ctrl+K, arrows, Enter');

  for (const selector of ['.rail-source', '.site-footer button']) {
    await page.locator(selector).click();
    assert.equal(await page.locator('dialog').evaluate(dialog => dialog.open), true);
    assert.equal(await page.locator('.source-entry').count(), 6);
    await page.locator('#close-sources').click();
    assert.equal(await page.locator('dialog').evaluate(dialog => dialog.open), false);
    checks.push(`sources dialog: ${selector}`);
  }
  await page.locator('.site-footer button').click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog').evaluate(dialog => dialog.open), false);
  await page.goto(`${origin}/#unknown`);
  await page.waitForSelector('main[data-route="home"]');
  assert.equal(new URL(page.url()).hash, '#home');
  await page.locator('.brand').click();
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('main').evaluate(element => document.activeElement === element), true);
  checks.push('unknown route fallback and brand home link');
  await page.goto(`${origin}/#main`, { waitUntil: 'networkidle' });
  await page.waitForSelector('main[data-route="home"]');
  assert.equal(await page.locator('main h1').count(), 1);
  checks.push('direct skip-link hash renders a complete dashboard');

  // Capture only live browser viewports. No image post-processing is performed.
  for (const [route, filename] of [['home', '01-cover-dashboard.png'], ['economy', '02-economy.png'], ['regions', '03-regions.png']]) {
    await visit(route);
    if (await page.locator('#year-select').count()) await page.locator('#year-select').selectOption('2024');
    if (route === 'economy') await page.locator('#tab-gdp').click();
    if (route === 'regions') await page.locator('#reset-regions').click();
    await page.locator('h1').click();
    await page.screenshot({ path: join(root, capture ? 'screenshots' : '.verification', filename), animations: 'disabled' });
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${origin}/#home`, { waitUntil: 'networkidle' });
  await page.waitForSelector('main[data-route="home"]');
  for (const route of routeNames) {
    await page.locator('#menu-toggle').click();
    assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'), 'true');
    const index = routeNames.indexOf(route);
    await page.locator('#navigation').getByRole('link', { name: routeLabels[index], exact: true }).click();
    await page.waitForSelector(`main[data-route="${route}"]`);
    assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'), 'false', 'mobile nav closes after selection');
    await assertLayout(page, `phone ${route}`);
    checks.push(`phone nav and layout: ${route}`);
  }
  await page.locator('#menu-toggle').click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'), 'false');
  await page.locator('#menu-toggle').click();
  await page.locator('#nav-backdrop').click({ position: { x: 300, y: 500 } });
  assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'), 'false');
  checks.push('phone menu: Escape and backdrop close');
  for (const route of ['population', 'economy', 'prices', 'regions']) {
    await page.locator('#menu-toggle').click();
    await page.locator(`#navigation a[href="#${route}"]`).click();
    await page.waitForSelector(`main[data-route="${route}"]`);
    if (route === 'population' || route === 'economy') {
      const tabs = await page.locator('[role="tab"]').evaluateAll(buttons => buttons.map(button => button.id));
      for (const id of tabs) {
        await page.locator(`#${id}`).click();
        await assertLayout(page, `phone ${id}`);
      }
    }
    if (route === 'economy' || route === 'prices') {
      for (const year of ['2020', '2025', '2024']) await page.locator('#year-select').selectOption(year);
    }
    if (route === 'regions') {
      await page.locator('#province-search').fill('jawa');
      assert.equal(await page.locator('#province-table tbody tr').count(), 3);
      await page.locator('#region-sort').selectOption('density');
      await page.locator('#sort-direction').click();
      await page.locator('#reset-regions').click();
    }
    checks.push(`phone topic controls: ${route}`);
  }
  await page.locator('.site-footer button').click();
  assert.equal(await page.locator('dialog').evaluate(dialog => dialog.open), true);
  await page.locator('#close-sources').click();
  checks.push('phone sources dialog');
  await page.locator('#indicator-search').fill('wage');
  await page.locator('#search-results a').click();
  await page.waitForSelector('main[data-route="employment"]');
  await page.locator('#menu-toggle').click();
  await page.locator('#navigation').getByRole('link', { name: 'Dashboard', exact: true }).click();
  await page.waitForSelector('main[data-route="home"]');
  await page.locator('#year-select').selectOption('2024');
  await page.locator('h1').click();
  await page.screenshot({ path: join(root, capture ? 'screenshots' : '.verification', '04-phone.png'), animations: 'disabled' });
  checks.push('phone indicator search');

  assert.deepEqual(externalRequests, [], 'no requests to external origins');
  assert.deepEqual(failedRequests, [], 'all requested local files load');
  assert.deepEqual(errors, [], 'no browser or console errors');
  const report = { checks: checks.length, passed: checks, externalRequests, failedRequests, errors, viewports: ['1280x800', '390x844'], screenshots: capture ? 'screenshots/' : '.verification/' };
  await writeFile(join(root, '.verification', 'browser-report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser?.close();
  server.kill('SIGTERM');
}
