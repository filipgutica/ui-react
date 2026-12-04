import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { AppShell } from '../src/components/app-shell.js';
import { SegmentedControl } from '../src/components/segmented-control.js';
import { StatusLine } from '../src/components/status-line.js';
import { Table, TableBody, TableCell, TableRow } from '../src/components/table.js';

describe('AppShell', () => {
  it('puts the skip link first, marks the current page, and gives main the skip target', async () => {
    render(
      <AppShell
        brand="Hub"
        links={[
          { href: '/a', label: 'Overview', current: true },
          { href: '/b', label: 'Log' },
        ]}
      >
        <h1>Overview</h1>
      </AppShell>,
    );
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Log' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();
  });

  it('moves focus to main from the skip link without changing the URL, which a hash router reads as a route', async () => {
    window.location.hash = '#/hub/overview';
    render(
      <AppShell brand="Hub" links={[{ href: '#/hub/overview', label: 'Overview', current: true }]}>
        <h1>Overview</h1>
      </AppShell>,
    );
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('main')).toHaveFocus();
    expect(window.location.hash).toBe('#/hub/overview');
  });
});

describe('SegmentedControl', () => {
  const Filter = ({ onChange }: { onChange: (value: string) => void }) => {
    const [value, setValue] = useState<'all' | 'desktop'>('all');
    return (
      <SegmentedControl
        label="Machine"
        options={[
          { value: 'all', label: 'All' },
          { value: 'desktop', label: 'desktop' },
        ]}
        value={value}
        onValueChange={(next) => {
          onChange(next);
          setValue(next);
        }}
      />
    );
  };

  it('is a named group of pressed buttons, each its own Tab stop, that always keeps one pressed', async () => {
    const changes: string[] = [];
    render(<Filter onChange={(value) => changes.push(value)} />);
    expect(screen.getByRole('group', { name: 'Machine' })).toBeInTheDocument();
    const all = screen.getByRole('button', { name: 'All' });
    const desktop = screen.getByRole('button', { name: 'desktop' });
    expect(all).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(all);
    expect(changes).toEqual([]);
    expect(all).toHaveAttribute('aria-pressed', 'true');

    // The click left focus on All; one Tab reaches the next option, which is its own Tab stop.
    expect(all).toHaveFocus();
    await userEvent.tab();
    expect(desktop).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(changes).toEqual(['desktop']);
    expect(desktop).toHaveAttribute('aria-pressed', 'true');
    expect(all).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('StatusLine', () => {
  it('names its icon with the tone, so colour is not the only signal', () => {
    render(<StatusLine tone="warning">Two machines are behind.</StatusLine>);
    expect(screen.getByRole('img', { name: 'Warning' })).toBeInTheDocument();
    expect(screen.getByText('Two machines are behind.')).toBeInTheDocument();
  });
});

describe('Table', () => {
  it('names its scroll region', () => {
    render(
      <Table label="Machines">
        <TableBody>
          <TableRow>
            <TableCell>desktop</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(screen.getByRole('region', { name: 'Machines' })).toContainElement(screen.getByRole('table'));
  });
});
