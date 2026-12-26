import { render, screen } from '@testing-library/react';
import { commands, page, userEvent } from 'vitest/browser';
import { Sparkline } from '../../src/components/sparkline.js';
import { StatGrid, StatTile } from '../../src/components/stat-tile.js';
import { contrastOf } from './color.js';

const Tiles = () => (
  <StatGrid>
    <StatTile label="Created" value={291} context="29 more than the 7 days before" href="#daily">
      <Sparkline values={[4, 5, null, 3, null, 2, 4]} label="Daily, Nov 28 – Dec 4" />
    </StatTile>
    <StatTile label="Failed" value={0} context="A longer context line that wraps in a narrow column, so this tile is the taller one">
      <Sparkline values={[0, 0, 0]} label="Daily, Dec 2 – 4" />
    </StatTile>
    <StatTile label="Open" value={8} />
  </StatGrid>
);
const link = () => screen.getByRole('link');
const find = (selector: string) => document.querySelector(selector)!;

describe.each(['light', 'dark'] as const)('stat tile, %s theme', (scheme) => {
  it('keeps text at 4.5:1 and the trend at 3:1 at rest and on hover, when the fill changes', async () => {
    await commands.emulateColorScheme(scheme);
    render(<Tiles />);
    const check = (state: string) => {
      for (const part of ['label', 'value', 'context']) expect.soft(contrastOf(find(`a .ui-stat-${part}`)), `${state} ${part}`).toBeGreaterThanOrEqual(4.5);
      expect.soft(contrastOf(find('a .ui-sparkline-label')), `${state} period`).toBeGreaterThanOrEqual(4.5);
      for (const part of ['line', 'point']) expect.soft(contrastOf(find(`a .ui-sparkline-${part}`), 'stroke'), `${state} ${part}`).toBeGreaterThanOrEqual(3);
    };
    check('rest');
    const probe = document.body.appendChild(Object.assign(document.createElement('i'), { style: 'background: var(--color-row-hover)' }));
    const hoverFill = getComputedStyle(probe).backgroundColor;
    probe.remove();
    await userEvent.hover(link());
    await expect.poll(() => getComputedStyle(link()).backgroundColor).toBe(hoverFill);
    check('hover');
  });
});

it('shows the focus ring on a linked tile', async () => {
  render(<Tiles />);
  await userEvent.tab();
  expect(link()).toHaveFocus();
  const { outlineStyle, outlineWidth } = getComputedStyle(link());
  expect(`${outlineStyle} ${outlineWidth}`).toBe('solid 2px');
});

it('draws a border only in forced colors, where the trend takes the system text colour', async () => {
  render(<Tiles />);
  expect(getComputedStyle(link()).borderTopColor).toBe('rgba(0, 0, 0, 0)');
  await commands.emulateForcedColors('active');
  const text = getComputedStyle(document.body).color;
  expect(getComputedStyle(link()).borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
  expect(getComputedStyle(find('.ui-sparkline-line')).stroke).toBe(text);
  expect(getComputedStyle(find('.ui-sparkline-point')).stroke).toBe(text);
});

it('lines trends up across a row and drops to one column on a phone without sideways scroll', async () => {
  render(<Tiles />);
  const tops = (selector: string) => [...document.querySelectorAll(selector)].map((element) => Math.round(element.getBoundingClientRect().top));
  await page.viewport(700, 800);
  expect(new Set(tops('.ui-stat')).size).toBe(1);
  expect(new Set(tops('.ui-sparkline svg')).size).toBe(1);
  await page.viewport(320, 800);
  expect(new Set(tops('.ui-stat')).size).toBe(3);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
});
