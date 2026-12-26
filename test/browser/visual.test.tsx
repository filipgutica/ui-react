import { render, screen } from '@testing-library/react';
import { commands, page, userEvent } from 'vitest/browser';
import { AppShell } from '../../src/components/app-shell.js';
import { Badge } from '../../src/components/badge.js';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../../src/components/dropdown-menu.js';
import { LineChart } from '../../src/components/line-chart.js';
import { SectionHeader } from '../../src/components/section-header.js';
import { StackedBarChart } from '../../src/components/stacked-bar-chart.js';
import { SegmentedControl } from '../../src/components/segmented-control.js';
import { Select, SelectContent, SelectItem, SelectLabel, SelectTrigger } from '../../src/components/select.js';
import { StatusLine } from '../../src/components/status-line.js';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../src/components/table.js';
import { contrastOf } from './color.js';

const series = [
  { key: 'a', label: 'desktop' },
  { key: 'b', label: 'laptop' },
  { key: 'c', label: 'work laptop' },
] as const;
const data = [
  { label: 'W1', a: 3, b: 2, c: 4 },
  { label: 'W2', a: 0, b: null, c: 5 },
  { label: 'W3', a: 2, b: 1, c: 3 },
];

const Page = () => (
  <AppShell
    brand="Hub"
    links={[
      { href: '#a', label: 'Overview', current: true },
      { href: '#b', label: 'Log' },
    ]}
  >
    <SectionHeader level={1} title="Overview" meta="W49 so far · 8 weeks">
      <StatusLine tone="warning">One machine is behind.</StatusLine>
    </SectionHeader>
    <SegmentedControl
      label="Machine"
      options={[
        { value: 'all', label: 'All' },
        { value: 'desktop', label: 'desktop' },
      ]}
      value="all"
      onValueChange={() => undefined}
    />
    <Select items={[{ value: 'w49', label: 'W49' }]} defaultValue="w49">
      <SelectLabel>Week</SelectLabel>
      <SelectTrigger />
      <SelectContent>
        <SelectItem value="w49">W49</SelectItem>
      </SelectContent>
    </Select>
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="More actions for W49" />
      <DropdownMenuContent>
        <DropdownMenuItem>Copy link</DropdownMenuItem>
        <DropdownMenuItem>Download</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <p>
      {(['neutral', 'success', 'warning', 'danger', 'info'] as const).map((tone) => (
        <Badge key={tone} tone={tone}>
          {tone}
        </Badge>
      ))}
    </p>
    <Table label="Machines">
      <TableHeader>
        <TableRow>
          <TableHead>Machine</TableHead>
          <TableHead>Note</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>work laptop</TableCell>
          <TableCell wrap>A long note that has to wrap on a phone rather than push the table wider than the screen.</TableCell>
        </TableRow>
      </TableBody>
    </Table>
    <LineChart title="Rounds per run" data={data} series={series} />
  </AppShell>
);

describe.each(['light', 'dark'] as const)('%s theme', (scheme) => {
  beforeEach(async () => {
    await commands.emulateColorScheme(scheme);
  });

  it('keeps text at 4.5:1 on its own fill: nav, segmented, badges, meta, table head, chart ticks, and key', async () => {
    render(<Page />);
    await expect.poll(() => document.querySelectorAll('.recharts-cartesian-axis-tick-value').length).toBeGreaterThan(0);
    const text = [
      screen.getByRole('link', { name: 'Overview' }),
      screen.getByRole('link', { name: 'Log' }),
      screen.getByRole('button', { name: 'All' }),
      screen.getByRole('button', { name: 'desktop' }),
      ...['neutral', 'success', 'warning', 'danger', 'info'].map((tone) => screen.getByText(tone)),
      screen.getByText('W49 so far · 8 weeks'),
      screen.getByRole('columnheader', { name: 'Machine' }),
      screen.getByText('Week'),
      ...screen.getByRole('list', { name: 'Key' }).querySelectorAll('li'),
    ];
    for (const element of text) expect.soft(contrastOf(element), element.textContent ?? '').toBeGreaterThanOrEqual(4.5);
    for (const tick of document.querySelectorAll('.recharts-cartesian-axis-tick-value')) {
      expect.soft(contrastOf(tick, 'fill'), `tick ${tick.textContent}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('draws each series in its own token colour at 3:1, with dashes for the second and dots for the third', async () => {
    render(<Page />);
    await expect.poll(() => document.querySelectorAll('.recharts-line-curve').length).toBe(3);
    const curves = [...document.querySelectorAll('.recharts-line-curve')];
    const strokes = curves.map((curve) => getComputedStyle(curve).stroke);
    expect(new Set(strokes).size).toBe(3);
    for (const curve of curves) expect.soft(contrastOf(curve, 'stroke')).toBeGreaterThanOrEqual(3);
    expect(curves.map((curve) => getComputedStyle(curve).strokeDasharray)).toEqual(['none', '6px, 3px', '1.5px, 3px']);
    const swatches = [...document.querySelectorAll('.ui-swatch')].map((swatch) => getComputedStyle(swatch));
    expect(swatches.map((style) => style.borderTopStyle)).toEqual(['solid', 'dashed', 'dotted']);
    expect(swatches.map((style) => style.borderTopColor)).toEqual(strokes);
    // Zero is a point; a gap is not.
    expect(document.querySelectorAll('.ui-series-1.ui-dot')).toHaveLength(3);
    expect(document.querySelectorAll('.ui-series-2.ui-dot')).toHaveLength(2);
  });
});

it('follows the tokens into dark mode without dark styles of its own', async () => {
  render(<Page />);
  const status = screen.getByRole('img', { name: 'Warning' });
  const light = { page: getComputedStyle(document.body).backgroundColor, icon: getComputedStyle(status).color };
  await commands.emulateColorScheme('dark');
  expect(getComputedStyle(document.body).backgroundColor).not.toBe(light.page);
  expect(getComputedStyle(status).color).not.toBe(light.icon);
});

it('shows the focus ring on keyboard focus: nav link, segmented option, chart, and menu item', async () => {
  render(<Page />);
  const ring = (element: Element) => {
    const style = getComputedStyle(element);
    return `${style.outlineStyle} ${style.outlineWidth}`;
  };
  screen.getByRole('link', { name: 'Log' }).focus();
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
  expect(ring(screen.getByRole('link', { name: 'Overview' }))).toBe('solid 2px');

  screen.getByRole('button', { name: 'All' }).focus();
  await userEvent.tab();
  expect(ring(screen.getByRole('button', { name: 'desktop' }))).toBe('solid 2px');

  await expect.poll(() => document.querySelector('.recharts-surface[tabindex="0"]')).not.toBeNull();
  const chart = document.querySelector('.recharts-surface[tabindex="0"]')!;
  (chart as SVGElement).focus();
  await userEvent.keyboard('{ArrowRight}');
  expect(ring(chart)).toBe('solid 2px');

  screen.getByRole('button', { name: 'More actions for W49' }).focus();
  await userEvent.keyboard('{Enter}');
  await expect.poll(() => document.activeElement?.textContent).toBe('Copy link');
  expect(ring(document.activeElement!)).toBe('solid 2px');
  await userEvent.keyboard('{Escape}');
});

it('opens the select and the menu without adding a <style> element', async () => {
  render(<Page />);
  const before = document.querySelectorAll('style').length;
  await userEvent.click(screen.getByRole('combobox'));
  await expect.poll(() => screen.queryByRole('option', { name: 'W49' })).not.toBeNull();
  await userEvent.keyboard('{Escape}');
  await userEvent.click(screen.getByRole('button', { name: 'More actions for W49' }));
  await expect.poll(() => screen.queryByRole('menuitem', { name: 'Copy link' })).not.toBeNull();
  expect(document.querySelectorAll('style').length).toBe(before);
});

describe('at 390px', () => {
  beforeEach(async () => {
    await page.viewport(390, 844);
  });

  it('grows touch targets to 44px (segmented options to 40px inside the track) and keeps the page from scrolling sideways', async () => {
    render(<Page />);
    const height = (element: Element) => element.getBoundingClientRect().height;
    expect(height(screen.getByRole('link', { name: 'Overview' }))).toBeGreaterThanOrEqual(44);
    expect(height(screen.getByRole('button', { name: 'All' }))).toBeGreaterThanOrEqual(40);
    expect(height(screen.getByRole('combobox'))).toBeGreaterThanOrEqual(44);
    expect(height(screen.getByRole('button', { name: 'More actions for W49' }))).toBeGreaterThanOrEqual(44);
    await userEvent.click(screen.getByRole('button', { name: 'More actions for W49' }));
    await expect.poll(() => screen.queryByRole('menuitem', { name: 'Copy link' })).not.toBeNull();
    expect(height(screen.getByRole('menuitem', { name: 'Copy link' }))).toBeGreaterThanOrEqual(44);
    await userEvent.keyboard('{Escape}');
    expect(height(screen.getByText('View data'))).toBeGreaterThanOrEqual(44);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
  });

  it('wraps a long table cell instead of widening the table', () => {
    render(<Page />);
    const cell = screen.getByText(/A long note/);
    expect(getComputedStyle(cell).whiteSpace).toBe('normal');
    expect(cell.getBoundingClientRect().height).toBeGreaterThan(40);
  });
});

describe('charts', () => {
  const rects = (slot: number) => [...document.querySelectorAll(`.ui-bar.ui-series-${slot} .recharts-rectangle`)].map((rect) => rect.getBoundingClientRect());

  it('breaks a line at a gap in the middle into two segments', async () => {
    const gap = [
      { label: 'W1', a: 1 },
      { label: 'W2', a: 2 },
      { label: 'W3', a: null },
      { label: 'W4', a: 3 },
      { label: 'W5', a: 2 },
    ];
    render(<LineChart title="Gap" data={gap} series={[{ key: 'a', label: 'desktop' }]} />);
    await expect.poll(() => document.querySelector('.recharts-line-curve')?.getAttribute('d')).toBeTruthy();
    const path = document.querySelector('.recharts-line-curve')!.getAttribute('d')!;
    expect(path.match(/M/g), path).toHaveLength(2);
  });

  it.each([
    ['LineChart', LineChart],
    ['StackedBarChart', StackedBarChart],
  ])('%s labels the only period of a one-row chart once, without a duplicate-key error', async (_, Chart) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(<Chart title="One day" data={[{ label: 'Dec 4', a: 2 }]} series={[{ key: 'a', label: 'desktop' }]} />);
    const labels = () => [...document.querySelectorAll('.recharts-xAxis-tick-labels .recharts-cartesian-axis-tick-value')].map((tick) => tick.textContent);
    await expect.poll(labels).not.toHaveLength(0);
    expect(labels()).toEqual(['Dec 4']);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  const parts = [
    { key: 'main', label: 'main' },
    { key: 'delegate', label: 'delegate' },
  ] as const;
  const stack = [
    { label: 'W1', main: 2, delegate: 1 },
    { label: 'W2', main: 1, delegate: 1 },
  ];

  it('stacks columns with the first series at the base', async () => {
    render(<StackedBarChart title="Tokens" data={stack} series={parts} />);
    await expect.poll(() => rects(2).length).toBe(2);
    const [base, top] = [rects(1)[0]!, rects(2)[0]!];
    expect(base.top).toBeGreaterThan(top.top);
    expect(top.bottom).toBeCloseTo(base.top, 0);
  });

  it('stacks rows with the first series at the start', async () => {
    render(<StackedBarChart title="Tokens" data={stack} series={parts} orientation="horizontal" />);
    await expect.poll(() => rects(2).length).toBe(2);
    const [start, end] = [rects(1)[0]!, rects(2)[0]!];
    expect(start.left).toBeLessThan(end.left);
    expect(end.left).toBeCloseTo(start.right, 0);
  });

  it('plots a series keyed "total" from its own values, with the row total at the end', async () => {
    render(
      <StackedBarChart
        title="Tokens"
        orientation="horizontal"
        data={[{ label: 'opus', total: 1500, other: 500 }]}
        series={[
          { key: 'total', label: 'cached' },
          { key: 'other', label: 'other' },
        ]}
      />,
    );
    await expect.poll(() => rects(2).length).toBe(1);
    expect(rects(1)[0]!.width / rects(2)[0]!.width).toBeCloseTo(3, 1);
    expect([...document.querySelectorAll('.recharts-cartesian-axis-tick-value')].map((tick) => tick.textContent)).toContain('2,000');
  });

  it('keeps a live region a screen reader can find before any value shows, and fills it from the arrow keys', async () => {
    render(<LineChart title="Rounds per run" data={data} series={series} />);
    await expect.poll(() => document.querySelector('.recharts-surface[tabindex="0"]')).not.toBeNull();
    // Found by role while the tooltip is still hidden, so the first value is announced.
    const status = screen.getByRole('status');
    expect(status.textContent).toBe('');
    (document.querySelector('.recharts-surface[tabindex="0"]') as SVGElement).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(() => status.textContent).toBe('W2: desktop 0, work laptop 5');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => status.textContent).toBe('');
  });

  it('announces the row label and values of a horizontal stacked bar chart', async () => {
    render(
      <StackedBarChart
        title="Tokens by model"
        orientation="horizontal"
        data={[
          { label: 'Opus 5.5', main: 30, delegate: 20 },
          { label: 'Sol 6.2', main: 5, delegate: 15 },
        ]}
        series={[
          { key: 'main', label: 'main' },
          { key: 'delegate', label: 'delegate' },
        ]}
      />,
    );
    await expect.poll(() => document.querySelector('.recharts-surface[tabindex="0"]')).not.toBeNull();
    const status = page.getByRole('status').element();
    (document.querySelector('.recharts-surface[tabindex="0"]') as SVGElement).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(() => status.textContent).toMatch(/^(Opus 5\.5: main 30, delegate 20|Sol 6\.2: main 5, delegate 15)$/);
  });

  it('clears the announcement when Escape dismisses a hovered tooltip while focus is elsewhere', async () => {
    render(
      <>
        <button type="button">elsewhere</button>
        <LineChart title="Rounds per run" data={data} series={series} />
      </>,
    );
    await expect.poll(() => document.querySelector('.recharts-surface[tabindex="0"]')).not.toBeNull();
    const status = page.getByRole('status').element();
    await userEvent.hover(document.querySelector('.recharts-surface') as Element);
    await expect.poll(() => status.textContent).not.toBe('');
    (page.getByRole('button', { name: 'elsewhere' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => status.textContent).toBe('');
  });
});
