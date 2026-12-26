// Serves the built docs with `vite preview` under the hub's Content-Security-Policy, then checks them in
// Chromium: no CSP violation while the select, menu, charts, and data tables are used; no axe violation; no
// sideways scroll of the page or any table at 390px; a visible focus ring; the skip link keeps the route; every
// chart's plot and View data work from the keyboard; a filter that leaves no series shows an empty chart; the
// dashboard's links and period switch work from the keyboard, also at 320px. With --screenshots it also saves each page at 1200px light
// and 390px dark to screenshots/. One command starts the server and runs the browser, so it works in a
// sandbox whose commands cannot reach each other's servers.
import AxeBuilder from '@axe-core/playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const PORT = 4179;
const BASE = `http://127.0.0.1:${PORT}/`;
const screenshots = process.argv.includes('--screenshots');
// `charts` is how many charts the page shows, so a chart that stops rendering fails the check.
const pages = [
  { name: 'components', hash: '#/', charts: 4 },
  { name: 'dashboard', hash: '#/dashboard', charts: 1 },
  { name: 'hub-overview', hash: '#/hub/overview', charts: 5 },
  { name: 'hub-log', hash: '#/hub/log', charts: 0 },
  { name: 'hub-reports', hash: '#/hub/reports', charts: 0 },
  { name: 'hub-memory', hash: '#/hub/memory', charts: 0 },
];
const modes = [
  { width: 1200, height: 900, scheme: 'light' },
  { width: 390, height: 844, scheme: 'dark' },
  { width: 320, height: 800, scheme: 'light', only: 'dashboard' },
];
const failures = [];
const fail = (message) => failures.push(message);

const server = spawn('../node_modules/.bin/vite', ['preview', '--port', String(PORT), '--strictPort'], { cwd: 'docs', stdio: ['ignore', 'pipe', 'inherit'] });
const ready = async () => {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const response = await fetch(BASE);
      if (response.ok) return response;
    } catch {
      // Not listening yet; try again.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`vite preview did not answer at ${BASE}`);
};

/** Records every CSP violation the page reports, from the first script on. */
const recordViolations = () => {
  window.__csp = [];
  document.addEventListener('securitypolicyviolation', (event) => {
    window.__csp.push(`${event.effectiveDirective}: ${event.blockedURI || 'inline'} ${event.sourceFile ?? ''}:${event.lineNumber ?? ''}`);
  });
};

/** Exercise the interactive parts, so any style or script they add runs under the policy. */
const exercise = async (page, { name, charts }, shot) => {
  if (name === 'hub-reports' || name === 'components') {
    const trigger = page.locator('[data-slot="select-trigger"]:not([disabled])').first();
    await trigger.click();
    const option = page.getByRole('option').nth(1);
    await option.waitFor();
    await option.hover();
    await shot('select-open');
    await option.click();
    await page.locator('[data-slot="dropdown-menu-trigger"]').first().focus();
    await page.keyboard.press('Enter');
    const focusedItem = await page
      .waitForFunction(() => document.activeElement?.getAttribute('role') === 'menuitem' && document.activeElement.textContent, null, { timeout: 2000 })
      .then((handle) => handle.jsonValue(), () => null);
    if (focusedItem !== 'Copy link') fail(`${name}: Enter on the menu trigger focused ${focusedItem}, not the first item`);
    await shot('menu-open');
    await page.keyboard.press('Escape');
    const returned = await page
      .waitForFunction(() => document.activeElement?.getAttribute('data-slot') === 'dropdown-menu-trigger', null, { timeout: 2000 })
      .then(() => true, () => false);
    if (!returned) fail(`${name}: Escape did not return focus to the menu trigger`);
  }
  const figures = page.locator('figure.ui-chart');
  const count = await figures.count();
  if (count !== charts) fail(`${name}: shows ${count} charts, expected ${charts}`);
  for (let index = 0; index < count; index += 1) {
    const figure = figures.nth(index);
    const title = await figure.locator('.ui-chart-title').textContent();
    const plot = figure.locator('.recharts-surface[tabindex="0"]');
    if ((await plot.count()) !== 1) {
      fail(`${name}: chart "${title}" has no focusable plot`);
    } else {
      await plot.focus();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      const outline = await plot.evaluate((element) => getComputedStyle(element).outlineStyle);
      if (outline !== 'solid') fail(`${name}: focused chart "${title}" shows no focus ring (outline-style ${outline})`);
      if (!(await figure.locator('.ui-chart-tooltip').isVisible())) fail(`${name}: arrow keys on chart "${title}" showed no tooltip`);
    }
    // View data by keyboard alone: Tab reaches the summary from the plot, Enter opens the table.
    await page.keyboard.press('Tab');
    const onSummary = await figure.locator('.ui-chart-data summary').evaluate((element) => element === document.activeElement);
    if (!onSummary) fail(`${name}: Tab from chart "${title}" did not reach View data`);
    await figure.locator('.ui-chart-data summary').focus();
    await page.keyboard.press('Enter');
    if (!(await figure.locator('.ui-chart-data[open] table').isVisible())) fail(`${name}: Enter on View data of "${title}" did not open its table`);
  }
};

/** Machine → desktop, then Source → Work, leaves no series; the charts must say so rather than crash the page. */
const emptyFilter = async (page, label) => {
  await page.getByRole('group', { name: 'Machine' }).getByRole('button', { name: 'desktop' }).click();
  await page.getByRole('group', { name: 'Source' }).getByRole('button', { name: 'Work' }).click();
  if (!(await page.locator('main h1').isVisible())) {
    fail(`${label}: the page unmounted after Machine desktop, Source Work`);
    return;
  }
  const empty = await page.locator('figure.ui-chart[data-empty]').count();
  if (empty !== 3) fail(`${label}: Machine desktop, Source Work shows ${empty} empty line charts, expected 3`);
};

/** On the dashboard, links reach the rows behind a number, and the period changes every part at once. Keyboard only. */
const dashboardLinks = async (page, label) => {
  const state = () =>
    page.evaluate(() => ({ id: document.activeElement?.id, outline: getComputedStyle(document.activeElement).outlineStyle, hash: window.location.hash, inView: document.activeElement.getBoundingClientRect().top < window.innerHeight }));
  const follow = async (link, id) => {
    await link.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction((expected) => document.activeElement?.id === expected, id, { timeout: 2000 }).catch(() => undefined);
    const now = await state();
    if (now.id !== id || now.outline !== 'solid' || now.hash !== `#/dashboard/${id}` || !now.inView) fail(`${label}: a link to #${id} left ${JSON.stringify(now)}`);
  };
  const completed = page.getByRole('link', { name: /^Completed ?, 169/ });
  await follow(completed, 'daily');
  await page.goBack();
  await page.waitForURL('**/#/dashboard');
  await page.locator('.ui-stat:focus').waitFor();
  if (!(await completed.evaluate((element) => element === document.activeElement))) fail(`${label}: Back focused the wrong tile`);
  const gap = page.getByRole('link', { name: 'Dec 1: no completion data' });
  await follow(gap, 'dec-1');
  // The address changes before the hashchange handler runs.
  await Promise.all([
    page.evaluate(() => new Promise((resolve) => window.addEventListener('hashchange', () => resolve(true), { once: true }))),
    page.getByRole('link', { name: 'Dashboard', exact: true }).press('Enter'),
  ]);
  await page.locator('nav a[aria-current="page"]:focus').waitFor();
  await follow(gap, 'dec-1');
  await follow(gap, 'dec-1'); // The hash is unchanged the second time.
  await follow(page.getByRole('link', { name: /^Completed ?, 169 ?, 5 of 7 days recorded ?, Daily, Nov 28 – Dec 4, 2 of 7 without data$/ }), 'daily');

  const longer = page.getByRole('button', { name: '14 days' });
  await longer.focus();
  await page.keyboard.press('Space');
  await page.waitForURL('**/#/dashboard/14');
  await page.getByRole('status').filter({ hasText: 'Nov 21 – Dec 4' }).waitFor();
  const range = await page.getByRole('status').filter({ hasText: 'Nov 21 – Dec 4' }).count();
  const tiles = await page.locator('.ui-stat').filter({ hasText: 'Daily, Nov 21 – Dec 4' }).count();
  const rows = await page.locator('#daily tbody tr').count();
  const kept = await longer.evaluate((element) => element === document.activeElement);
  if (range !== 1 || tiles !== 3 || rows !== 14 || !kept) fail(`${label}: 14 days shows ${range} ranges, ${tiles} tiles, ${rows} rows; focus kept: ${kept}`);
  await page.getByRole('link', { name: 'Nov 24: no completion data' }).press('Enter');
  await page.locator('#nov-24:focus').waitFor();
  await page.reload();
  await page.locator('#nov-24:focus').waitFor();
  await page.goBack();
  await page.locator('a[href="#/dashboard/14/nov-24"]:focus').waitFor();
  const box = await page.locator('a:focus').boundingBox();
  if (!box || box.y < 0 || box.y >= page.viewportSize().height) fail(`${label}: Back left the originating link out of view`);
};

try {
  await ready();
  const browser = await chromium.launch();
  if (screenshots) mkdirSync('screenshots', { recursive: true });
  const csp = (await fetch(BASE)).headers.get('content-security-policy');
  if (!csp?.includes("style-src-attr 'none'")) fail(`preview served no strict CSP header: ${csp}`);

  // Negative control: an inline <style> must register as a violation, or the check below proves nothing.
  {
    const page = await browser.newPage();
    await page.addInitScript(recordViolations);
    await page.goto(BASE);
    await page.locator('main h1').waitFor();
    await page.evaluate(() => document.head.append(Object.assign(document.createElement('style'), { textContent: 'p{}' })));
    await page.waitForTimeout(100);
    if (!(await page.evaluate(() => window.__csp.length))) fail('the CSP recorder missed an inline <style>; the CSP check cannot be trusted');
    await page.close();
  }

  for (const { width, height, scheme, only } of modes) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, reducedMotion: 'reduce' });
    // A missing element fails in seconds, not Playwright's default 30.
    context.setDefaultTimeout(5000);
    await context.addInitScript(recordViolations);
    for (const pageSpec of pages.filter((spec) => !only || spec.name === only)) {
      const { name, hash } = pageSpec;
      const page = await context.newPage();
      const consoleErrors = [];
      page.on('console', (message) => message.type() === 'error' && consoleErrors.push(message.text()));
      page.on('pageerror', (error) => consoleErrors.push(error.message));
      await page.goto(BASE + hash);
      await page.locator('main h1').waitFor();
      await page.waitForTimeout(300);
      const label = `${name} ${width} ${scheme}`;

      if (screenshots) await page.screenshot({ path: `screenshots/${name}-${width}-${scheme}.png`, fullPage: true });

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) fail(`${label}: page scrolls sideways by ${overflow}px`);

      // The first Tab shows the skip link with the focus ring.
      await page.keyboard.press('Tab');
      const skip = await page.evaluate(() => {
        const element = document.activeElement;
        const style = element ? getComputedStyle(element) : null;
        return { text: element?.textContent, outline: style?.outlineStyle, top: element?.getBoundingClientRect().top };
      });
      if (skip.text !== 'Skip to content' || skip.outline !== 'solid' || (skip.top ?? -1) < 0) fail(`${label}: first Tab does not show the skip link with a ring: ${JSON.stringify(skip)}`);
      // Enter on the skip link moves focus to main and leaves the route alone.
      const heading = await page.locator('main h1').textContent();
      await page.keyboard.press('Enter');
      const skipped = await page.evaluate(() => ({ hash: window.location.hash, focus: document.activeElement?.id }));
      const headingAfter = await page.locator('main h1').textContent().catch(() => null);
      if (skipped.hash !== hash || skipped.focus !== 'main' || headingAfter !== heading) {
        fail(`${label}: the skip link went to ${skipped.hash} with focus on #${skipped.focus} and h1 "${headingAfter}", expected ${hash}, #main, "${heading}"`);
        await page.goto(BASE + hash);
        await page.locator('main h1').waitFor();
      }

      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      for (const violation of axe.violations) fail(`${label}: axe ${violation.id} (${violation.nodes.length}): ${violation.nodes[0]?.target.join(' ')}`);

      // Open-state captures show the viewport around the floating layer.
      const shot = async (state) => {
        if (screenshots && name === 'components') await page.screenshot({ path: `screenshots/${name}-${state}-${width}-${scheme}.png` });
      };
      await exercise(page, pageSpec, shot);

      // Every table, the opened View data tables included, fits its column: no column hides off the edge.
      const wide = await page.$$eval('.ui-table-scroll', (regions) =>
        regions.filter((region) => region.scrollWidth > region.clientWidth).map((region) => `${region.getAttribute('aria-label')} by ${region.scrollWidth - region.clientWidth}px`),
      );
      for (const table of wide) fail(`${label}: table ${table} scrolls sideways`);
      if (name === 'hub-overview') await emptyFilter(page, label);
      if (name === 'components' && !(await page.locator('a[href="#/dashboard/daily"] .ui-sparkline').count())) fail(`${label}: the sample trend has no link to its values`);
      if (name === 'dashboard') await dashboardLinks(page, label);
      const violations = await page.evaluate(() => window.__csp);
      for (const violation of violations) fail(`${label}: CSP violation ${violation}`);
      for (const error of consoleErrors) fail(`${label}: console error ${error}`);
      console.log(`checked ${label}: axe ${axe.violations.length}, CSP ${violations.length}, overflow ${Math.max(0, overflow)}px`);
      await page.close();
    }
    await context.close();
  }
  await browser.close();
} finally {
  server.kill();
}

if (failures.length) {
  console.error(`\n${failures.length} docs check failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(screenshots ? 'docs checks passed; screenshots in screenshots/' : 'docs checks passed');
