import { Badge } from '@filipgutica/ui-react/components/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@filipgutica/ui-react/components/dropdown-menu';
import { LineChart } from '@filipgutica/ui-react/components/line-chart';
import { SectionHeader } from '@filipgutica/ui-react/components/section-header';
import { SegmentedControl } from '@filipgutica/ui-react/components/segmented-control';
import { Select, SelectContent, SelectItem, SelectLabel, SelectTrigger } from '@filipgutica/ui-react/components/select';
import { Sparkline } from '@filipgutica/ui-react/components/sparkline';
import { StackedBarChart } from '@filipgutica/ui-react/components/stacked-bar-chart';
import { StatGrid, StatTile } from '@filipgutica/ui-react/components/stat-tile';
import { StatusLine } from '@filipgutica/ui-react/components/status-line';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@filipgutica/ui-react/components/table';
import { useState, type ReactNode } from 'react';
import * as data from './hub/fixtures';
import { periodView } from './dashboard-data';

const week = periodView(7);
const completed = week.tiles.find((tile) => tile.metric === 'completed')!;

const Example = ({ id, name, children }: { id: string; name: string; children: ReactNode }) => (
  <section className="docs-example" aria-labelledby={id}>
    <SectionHeader id={id} title={name} meta={<code>@filipgutica/ui-react/components/{id}</code>} />
    {children}
  </section>
);

const sizes = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
] as const;

const regions = [
  { value: 'ca', label: 'Canada' },
  { value: 'de', label: 'Germany' },
  { value: 'jp', label: 'Japan' },
  { value: 'nz', label: 'New Zealand' },
  { value: 'pt', label: 'Portugal' },
  { value: 'za', label: 'South Africa' },
];

/** Every component, live, with the fixture data the hub preview uses. Labelled illustrative. */
export const Catalogue = () => {
  const [size, setSize] = useState<(typeof sizes)[number]['value']>('week');
  const [region, setRegion] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState('None yet.');
  return (
    <>
      <SectionHeader level={1} title="Components" meta="Illustrative data · React 19 · Base UI 1.9 · Recharts 3.11">
        <p className="docs-intro">
          Import the design system’s tokens.css once, then this library’s styles.css, then each component from its own entry point. The
          page frame around this text is AppShell; Dashboard and the Hub preview compose whole pages.
        </p>
      </SectionHeader>

      <Example id="status-line" name="StatusLine">
        <StatusLine tone="success">All three machines pushed in the last hour.</StatusLine>
        <StatusLine tone="warning">The work laptop is 3 changes behind and catches up within the hour.</StatusLine>
        <StatusLine tone="danger">Last night’s run failed: classify hit its daily cap.</StatusLine>
        <StatusLine tone="info">Charts show W49 so far.</StatusLine>
      </Example>

      <Example id="badge" name="Badge">
        <div className="docs-row">
          <Badge>revoked</Badge>
          <Badge tone="success">synced</Badge>
          <Badge tone="warning">behind</Badge>
          <Badge tone="danger">failed</Badge>
          <Badge tone="info">new</Badge>
        </div>
      </Example>

      <Example id="segmented-control" name="SegmentedControl">
        <div className="docs-row">
          <SegmentedControl label="Group by" options={sizes} value={size} onValueChange={setSize} />
          <SegmentedControl
            label="Disabled option"
            options={[
              { value: 'on', label: 'On' },
              { value: 'off', label: 'Off', disabled: true },
            ]}
            value="on"
            onValueChange={() => undefined}
          />
        </div>
      </Example>

      <Example id="select" name="Select">
        <div className="docs-row">
          <Select items={regions} value={region} onValueChange={setRegion}>
            <SelectLabel>Region</SelectLabel>
            <SelectTrigger placeholder="Pick a region" />
            <SelectContent>
              {regions.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select items={regions} defaultValue="ca" disabled>
            <SelectLabel>Disabled</SelectLabel>
            <SelectTrigger />
            <SelectContent />
          </Select>
        </div>
      </Example>

      <Example id="dropdown-menu" name="DropdownMenu">
        <div className="docs-row">
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="More actions for the W49 report" />
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setLastAction('Copy link')}>Copy link</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLastAction('Download Markdown')}>Download Markdown</DropdownMenuItem>
              <DropdownMenuItem disabled>Republish</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="danger" onClick={() => setLastAction('Delete')}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="hub-muted" aria-live="polite">
            Last action: {lastAction}
          </span>
        </div>
      </Example>

      <Example id="table" name="Table">
        <Table label="Nightly runs">
          <TableHeader>
            <TableRow>
              <TableHead>Night</TableHead>
              <TableHead numeric>Scored prompts</TableHead>
              <TableHead>Note</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.nightlyRuns.map((row) => (
              <TableRow key={row.night}>
                <TableCell>{row.night}</TableCell>
                <TableCell numeric>{row.scored}</TableCell>
                <TableCell wrap>
                  {row.failed ? <Badge tone="danger">failed</Badge> : null} {row.note}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Example>

      <Example id="section-header" name="SectionHeader">
        <SectionHeader
          title="Recent activity"
          meta="Last 7 days · 3 machines"
          actions={<SegmentedControl label="Show" options={sizes} value={size} onValueChange={setSize} />}
        />
      </Example>

      <Example id="stat-tile" name="StatTile">
        <StatGrid>
          <StatTile label="Created" value="291" context="+29 vs prior 7 days" href="#/dashboard/daily" />
          <StatTile label="Open" value="8" context={<Badge tone="warning">2 late</Badge>} />
          <StatTile label="Failed" value={0} context="No change vs prior 7 days" />
        </StatGrid>
      </Example>

      <Example id="sparkline" name="Sparkline">
        <StatGrid>
          <StatTile label="Completed with gaps" value={completed.value} context={completed.context} href="#/dashboard/daily">
            <Sparkline values={completed.values} label={`Daily, ${week.range}`} />
          </StatTile>
          <StatTile label="All zero" value={0}>
            <Sparkline values={[0, 0, 0, 0, 0, 0, 0]} label="Daily, Nov 28 – Dec 4" />
          </StatTile>
          <StatTile label="Nothing recorded" value="No data" context="0 of 7 days recorded" />
        </StatGrid>
      </Example>

      <Example id="line-chart" name="LineChart">
        <LineChart
          title="Review rounds per run"
          headingLevel={3}
          data={data.reviewRounds}
          series={data.machineSeries}
          categoryLabel="Week"
          note="A series with no values shows “no data” in the key."
        />
        <LineChart title="Corrections per 100 scored prompts" headingLevel={3} data={data.corrections} series={data.machineSeries} categoryLabel="Week" />
      </Example>

      <Example id="stacked-bar-chart" name="StackedBarChart">
        <StackedBarChart
          title="Tokens by week"
          headingLevel={3}
          data={data.tokensByWeek}
          series={data.tokenSeries}
          formatValue={data.formatTokens}
          unit="tokens"
          categoryLabel="Week"
        />
        <StackedBarChart
          title="Tokens by model"
          headingLevel={3}
          orientation="horizontal"
          data={data.tokensByModel}
          series={data.tokenSeries}
          formatValue={data.formatTokens}
          unit="tokens"
          categoryLabel="Model"
        />
      </Example>
    </>
  );
};
