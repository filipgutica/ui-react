// Serves the built docs with `vite preview` under the hub's Content-Security-Policy, then checks them in
// Chromium: no CSP violation while the select, menu, charts, and data tables are used; no axe violation; no
// sideways scroll at 390px; a visible focus ring. With --screenshots it also saves each page at 1200px light
// and 390px dark to screenshots/. One command starts the server and runs the browser, so it works in a
// sandbox whose commands cannot reach each other's servers.
import AxeBuilder from '@axe-core/playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const PORT = 4179;
const BASE = `http://127.0.0.1:${PORT}/`;
const screenshots = process.argv.includes('--screenshots');
const pages = [
  { name: 'components', hash: '#/' },
  { name: 'hub-overview', hash: '#/hub/overview' },
  { name: 'hub-log', hash: '#/hub/log' },
  { name: 'hub-reports', hash: '#/hub/reports' },
  { name: 'hub-memory', hash: '#/hub/memory' },
];
const modes = [
  { width: 1200, height: 900, scheme: 'light' },
  { width: 390, height: 844, scheme: 'dark' },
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
const exercise = async (page, name, shot) => {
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
  const chart = page.locator('.recharts-surface[tabindex="0"]').first();
  if (await chart.count()) {
    await chart.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    const outline = await chart.evaluate((element) => getComputedStyle(element).outlineStyle);
    if (outline !== 'solid') fail(`${name}: a focused chart shows no focus ring (outline-style ${outline})`);
    if (!(await page.locator('.ui-chart-tooltip').first().isVisible())) fail(`${name}: arrow keys on a chart showed no tooltip`);
    await page.locator('.ui-chart-data summary').first().click();
    if (!(await page.locator('.ui-chart-data[open] table').first().isVisible())) fail(`${name}: View data did not open its table`);
  }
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

  for (const { width, height, scheme } of modes) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, reducedMotion: 'reduce' });
    await context.addInitScript(recordViolations);
    for (const { name, hash } of pages) {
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

      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      for (const violation of axe.violations) fail(`${label}: axe ${violation.id} (${violation.nodes.length}): ${violation.nodes[0]?.target.join(' ')}`);

      // Open-state captures show the viewport around the floating layer.
      const shot = async (state) => {
        if (screenshots && name === 'components') await page.screenshot({ path: `screenshots/${name}-${state}-${width}-${scheme}.png` });
      };
      await exercise(page, name, shot);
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
