import { Badge } from '@filipgutica/ui-react/components/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@filipgutica/ui-react/components/dropdown-menu';
import { LineChart } from '@filipgutica/ui-react/components/line-chart';
import { SectionHeader } from '@filipgutica/ui-react/components/section-header';
import { SegmentedControl } from '@filipgutica/ui-react/components/segmented-control';
import { Select, SelectContent, SelectItem, SelectLabel, SelectTrigger } from '@filipgutica/ui-react/components/select';
import { StackedBarChart } from '@filipgutica/ui-react/components/stacked-bar-chart';
import { StatusLine } from '@filipgutica/ui-react/components/status-line';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@filipgutica/ui-react/components/table';
import { useState } from 'react';
import * as data from './fixtures';

const machineOptions = [
  { value: 'all', label: 'All' },
  { value: 'desktop', label: 'desktop' },
  { value: 'laptop', label: 'laptop' },
  { value: 'work', label: 'work laptop' },
] as const;
type MachineFilter = (typeof machineOptions)[number]['value'];

export const Overview = () => {
  const [machine, setMachine] = useState<MachineFilter>('all');
  const [source, setSource] = useState<'all' | 'personal' | 'work'>('all');
  const series = data.machineSeries.filter(
    (item) => (machine === 'all' || item.key === machine) && (source === 'all' || (source === 'work') === (item.key === 'work')),
  );
  return (
    <>
      <SectionHeader level={1} title="Overview" meta="W49 so far · Nov 30 – Dec 4 · 8 weeks">
        <StatusLine tone="success">All three machines pushed in the last hour. 58% of this week’s typed prompts are unscored, mostly work sessions that send counts only.</StatusLine>
      </SectionHeader>
      <div className="hub-toolbar">
        <SegmentedControl label="Machine" options={machineOptions} value={machine} onValueChange={setMachine} />
        <SegmentedControl
          label="Source"
          options={[
            { value: 'all', label: 'All' },
            { value: 'personal', label: 'Personal' },
            { value: 'work', label: 'Work' },
          ]}
          value={source}
          onValueChange={setSource}
        />
      </div>
      <div className="hub-charts">
        <LineChart
          title="Corrections per 100 scored prompts"
          data={data.corrections}
          series={series}
          categoryLabel="Week"
          note="Work sessions send counts only, so the work laptop has no scored prompts."
        />
        <LineChart title="Follow-ups per work delegate" data={data.followUps} series={series} categoryLabel="Week" />
        <LineChart
          title="Review rounds per run"
          data={data.reviewRounds}
          series={series}
          categoryLabel="Week"
          note="Escaped fixes in W49: desktop 2 of 9 PRs, laptop 1 of 5, work laptop 1 of 8."
        />
        {machine !== 'all' ? (
          <p className="ui-meta">Token charts cover all machines. Choose All to see them.</p>
        ) : (
        <div className="hub-stack">
          <StackedBarChart title="Tokens by week" data={data.tokensByWeek} series={data.tokenSeries} formatValue={data.formatTokens} unit="tokens" categoryLabel="Week" />
          <StackedBarChart
            title="Tokens by model, W49 so far"
            headingLevel={3}
            orientation="horizontal"
            data={data.tokensByModel}
            series={data.tokenSeries}
            formatValue={data.formatTokens}
            unit="tokens"
            categoryLabel="Model"
          />
        </div>
        )}
      </div>
      <section className="hub-section" aria-labelledby="machines">
        <SectionHeader id="machines" title="Machines" />
        <Table label="Machines">
          <TableHeader>
            <TableRow>
              <TableHead>Machine</TableHead>
              <TableHead>Guidance</TableHead>
              <TableHead numeric>Scored prompts, W49</TableHead>
              <TableHead numeric>Last push</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.machines.map((row) => (
              <TableRow key={row.machine}>
                <TableCell>{row.machine}</TableCell>
                <TableCell>
                  {row.version} · <code>{row.commit}</code>
                  {row.older ? <Badge tone="warning">older</Badge> : null}
                </TableCell>
                <TableCell numeric>{row.scored}</TableCell>
                <TableCell numeric>{row.push}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </>
  );
};

const kindFilter = {
  all: null,
  corrections: 'Correction',
  reviews: 'Review round',
  delegates: 'Delegate',
  sessions: 'Session',
} as const;

export const Log = () => {
  const [kind, setKind] = useState<keyof typeof kindFilter>('all');
  const rows = data.activity.filter((row) => kindFilter[kind] === null || row.kind === kindFilter[kind]);
  return (
    <>
      <SectionHeader level={1} title="Log">
        <StatusLine tone="success">Last night’s run finished: 52 of 110 typed prompts scored; the other 58 came from work sessions and were counted only.</StatusLine>
      </SectionHeader>
      <section className="hub-section" aria-labelledby="activity">
        <SectionHeader
          id="activity"
          title="Recent activity"
          actions={
            <SegmentedControl
              label="Show"
              options={[
                { value: 'all', label: 'All' },
                { value: 'corrections', label: 'Corrections' },
                { value: 'reviews', label: 'Reviews' },
                { value: 'delegates', label: 'Delegates' },
                { value: 'sessions', label: 'Sessions' },
              ]}
              value={kind}
              onValueChange={setKind}
            />
          }
        />
        <Table label="Recent activity">
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead>
              <TableHead>Machine</TableHead>
              <TableHead>Kind</TableHead>
              <TableHead>Detail</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={`${row.when}-${row.detail}`}>
                <TableCell>{row.when}</TableCell>
                <TableCell>{row.machine}</TableCell>
                <TableCell>{row.kind}</TableCell>
                <TableCell wrap>
                  {row.detail}
                  {row.countsOnly ? <span className="hub-muted"> · counts only</span> : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
      <section className="hub-section" aria-labelledby="nightly">
        <SectionHeader id="nightly" title="Nightly runs" />
        <Table label="Nightly runs">
          <TableHeader>
            <TableRow>
              <TableHead>Night</TableHead>
              <TableHead numeric>Scored prompts</TableHead>
              <TableHead numeric>Classify requests</TableHead>
              <TableHead numeric>Machines pushed</TableHead>
              <TableHead>Note</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.nightlyRuns.map((row) => (
              <TableRow key={row.night}>
                <TableCell>{row.night}</TableCell>
                <TableCell numeric>{row.scored}</TableCell>
                <TableCell numeric>{row.requests}</TableCell>
                <TableCell numeric>{row.pushed}</TableCell>
                <TableCell wrap>
                  {row.failed ? <Badge tone="danger">failed</Badge> : null} {row.note}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="hub-muted">A night with no note finished.</p>
      </section>
      <section className="hub-section" aria-labelledby="excluded">
        <SectionHeader id="excluded" title="Excluded sessions, last 7 days" />
        <Table label="Excluded sessions, last 7 days">
          <TableHeader>
            <TableRow>
              <TableHead>Reason</TableHead>
              <TableHead numeric>desktop</TableHead>
              <TableHead numeric>laptop</TableHead>
              <TableHead numeric>work laptop</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.excluded.map((row) => (
              <TableRow key={row.reason}>
                <TableCell>{row.reason}</TableCell>
                <TableCell numeric>{row.desktop}</TableCell>
                <TableCell numeric>{row.laptop}</TableCell>
                <TableCell numeric>{row.work}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </>
  );
};

const weeks = [
  { value: 'W49', label: 'W49 · Nov 30 – Dec 6' },
  { value: 'W48', label: 'W48 · Nov 23 – Nov 29' },
  { value: 'W47', label: 'W47 · Nov 16 – Nov 22' },
];

export const Reports = () => {
  const [week, setWeek] = useState('W49');
  return (
    <>
      <SectionHeader level={1} title="Reports">
        <StatusLine tone="success">The Dec 4 report proposes 2 captures. Nothing was changed.</StatusLine>
      </SectionHeader>
      <div className="hub-toolbar">
        <Select items={weeks} value={week} onValueChange={(value) => value && setWeek(value)}>
          <SelectLabel>Week</SelectLabel>
          <SelectTrigger />
          <SelectContent>
            {weeks.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label={`More actions for ${week}`} />
          <DropdownMenuContent>
            <DropdownMenuItem>Copy link</DropdownMenuItem>
            <DropdownMenuItem>Download Markdown</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {data.reports.map((report) => (
        <article key={report.day} className="hub-report" aria-labelledby={report.day}>
          <SectionHeader id={report.day} title={report.day} meta={report.meta} />
          <div className="hub-lines">
            {report.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          {report.proposed.length ? (
            <>
              <h3 className="hub-subhead">Proposed</h3>
              <ul className="hub-list">
                {report.proposed.map((item) => (
                  <li key={item}>
                    {item} <span className="hub-muted">· capture, shared, from desktop</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </article>
      ))}
    </>
  );
};

export const Memory = () => (
  <>
    <SectionHeader level={1} title="Memory">
      <StatusLine tone="warning">Desktop and laptop hold revision 318. The work laptop synced at 07:40, before the 3 latest changes, and catches up within the hour.</StatusLine>
    </SectionHeader>
    <section className="hub-section" aria-labelledby="memory-machines">
      <SectionHeader id="memory-machines" title="Machines" />
      <Table label="Machines">
        <TableHeader>
          <TableRow>
            <TableHead>Machine</TableHead>
            <TableHead numeric>Last sync</TableHead>
            <TableHead numeric>Receipt revision</TableHead>
            <TableHead>Subscribed projects</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.memoryMachines.map((row) => (
            <TableRow key={row.machine}>
              <TableCell>{row.machine}</TableCell>
              <TableCell numeric>{row.sync}</TableCell>
              <TableCell numeric>
                {row.revision}
                {row.behind ? <Badge tone="warning">behind</Badge> : null}
              </TableCell>
              <TableCell wrap>{row.projects}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="hub-muted">A receipt with no mark matches the hub’s revision and digest.</p>
    </section>
    <section className="hub-section" aria-labelledby="changes">
      <SectionHeader id="changes" title="Recent changes" />
      <Table label="Recent changes">
        <TableHeader>
          <TableRow>
            <TableHead>When</TableHead>
            <TableHead>Change</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead>Guidance</TableHead>
            <TableHead>From</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.memoryChanges.map((row) => (
            <TableRow key={`${row.when}-${row.subject}-${row.change}`}>
              <TableCell>{row.when}</TableCell>
              <TableCell>{row.change}</TableCell>
              <TableCell>{row.subject}</TableCell>
              <TableCell wrap>{row.guidance}</TableCell>
              <TableCell>{row.from}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
    <section className="hub-section" aria-labelledby="confirmations">
      <SectionHeader id="confirmations" title="Confirmations" />
      <Table label="Confirmations">
        <TableHeader>
          <TableRow>
            <TableHead>When</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead>Guidance</TableHead>
            <TableHead>Confirmed on</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.confirmations.map((row) => (
            <TableRow key={`${row.when}-${row.subject}`}>
              <TableCell>{row.when}</TableCell>
              <TableCell>{row.subject}</TableCell>
              <TableCell wrap>
                {row.guidance}
                {row.revoked ? <Badge>revoked</Badge> : null}
              </TableCell>
              <TableCell>{row.on}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  </>
);
