import { LineChart } from '@filipgutica/ui-react/components/line-chart';
import { SectionHeader } from '@filipgutica/ui-react/components/section-header';
import { SegmentedControl } from '@filipgutica/ui-react/components/segmented-control';
import { Sparkline } from '@filipgutica/ui-react/components/sparkline';
import { StatGrid, StatTile } from '@filipgutica/ui-react/components/stat-tile';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@filipgutica/ui-react/components/table';
import { useEffect } from 'react';
import { periodView } from './dashboard-data';

const periods = [
  { value: '7', label: '7 days' },
  { value: '14', label: '14 days' },
] as const;

type Period = (typeof periods)[number]['value'];
const route = (period: Period) => period === '14' ? '#/dashboard/14' : '#/dashboard';

/** Moves focus to the part of the page a link names. The hash is the route, so the browser does not do it. */
const reveal = (id: string) => {
  const target = document.getElementById(id);
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: 'start' });
};

const useReveal = (target: string | undefined) => {
  useEffect(() => {
    // Only a return to the saved history entry restores a link. Three tiles
    // share one destination, so the hash alone cannot identify the source.
    const links = () => Array.from(document.querySelectorAll<HTMLAnchorElement>('main a[href^="#/dashboard/"]'));
    const source = history.state?.dashboardLink;
    if (typeof source === 'number') {
      const link = links()[source];
      link?.focus();
      link?.scrollIntoView({ block: 'nearest' });
    } else if (target) reveal(target);
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const index = links().indexOf(link);
      if (index < 0) return;
      if (target && link.hash === window.location.hash) reveal(target);
      else history.replaceState({ ...history.state, dashboardLink: index }, '');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [target]);
};

const count = (value: number | null) => value ?? <span className="hub-muted">no data</span>;

/** A dashboard recipe: headline counts, what needs attention, the trend, and the daily counts behind them all. */
export const Dashboard = ({ period, target }: { period: Period; target?: string | undefined }) => {
  const hrefTo = (id: string) => `${route(period)}/${id}`;
  const setPeriod = (value: Period) => { window.location.hash = route(value); };
  const { rows, range, tiles, attention } = periodView(period === '7' ? 7 : 14);
  useReveal(target);
  return (
    <>
      <SectionHeader
        level={1}
        title="Queue activity"
        meta={
          <>
            <span role="status">{range}</span> · Illustrative data
          </>
        }
        actions={<SegmentedControl label="Period" options={periods} value={period} onValueChange={setPeriod} />}
      />
      <StatGrid>
        {tiles.map((tile) => (
          <StatTile key={tile.metric} label={tile.label} value={tile.value} context={tile.context} href={hrefTo('daily')}>
            <Sparkline values={tile.values} label={`Daily, ${range}`} />
          </StatTile>
        ))}
      </StatGrid>
      <div className="dash-body">
        <LineChart
          title="Created and completed"
          data={rows}
          series={[
            { key: 'created', label: 'created' },
            { key: 'completed', label: 'completed' },
          ]}
          categoryLabel="Day"
        />
        <section className="hub-section" aria-labelledby="attention">
          <SectionHeader id="attention" title="Needs attention" />
          <ul className="dash-attention">
            {attention.map((item) => (
              <li key={item.id}>
                <a href={hrefTo(item.id)}>{item.text}</a>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section id="daily" tabIndex={-1} className="hub-section dash-target" aria-labelledby="daily-title">
        <SectionHeader id="daily-title" title="Daily counts" />
        <Table label="Daily counts">
          <TableHeader>
            <TableRow>
              <TableHead>Day</TableHead>
              <TableHead numeric>Created</TableHead>
              <TableHead numeric>Completed</TableHead>
              <TableHead numeric>Failed</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableHead scope="row" id={row.id} tabIndex={-1} className="dash-target">
                  {row.label}
                </TableHead>
                <TableCell numeric>{count(row.created)}</TableCell>
                <TableCell numeric>{count(row.completed)}</TableCell>
                <TableCell numeric>{count(row.failed)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </>
  );
};
