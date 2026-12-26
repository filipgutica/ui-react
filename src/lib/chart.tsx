import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import type { TooltipContentProps, TooltipContentType } from 'recharts';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '../components/table.js';

/**
 * One plotted series. Its slot sets its colour and line style: 1 accent solid, 2 success dashed, 3 warning
 * dotted. The slot defaults to the series' position; fix it when a filter can hide other series, so each
 * series keeps its look.
 */
export type ChartSeries<K extends string> = { key: K; label: string; slot?: 1 | 2 | 3 };

/** One point on the category axis, such as a week, with a value per series. `null` or a missing key is a gap; 0 is a value. */
export type ChartRow<K extends string> = { label: string } & { [P in K]?: number | null };

export type ChartBaseProps<K extends string> = {
  title: string;
  /** Heading level of the title. */
  headingLevel?: 2 | 3;
  data: ReadonlyArray<ChartRow<K>>;
  /** Up to three series. With none, or with no rows, the chart shows its title and "No data to show." */
  series: ReadonlyArray<ChartSeries<K>>;
  /** Formats values on the axis, legend, tooltip, and data table. */
  formatValue?: (value: number) => string;
  /** The unit, for the data table's caption, such as "Tokens". */
  unit?: string;
  /** One short sentence under the legend. */
  note?: ReactNode;
};

export const MAX_SERIES = 3;

/** Recharts sets a tick's fill as an inline style; currentColor hands the colour to styles.css. */
export const TICK = { fill: 'currentColor' } as const;

/** The category axis labels its first and last rows. A one-row chart labels its row once: Recharts keys ticks by value, so a repeat breaks. */
export const endTicks = (data: ReadonlyArray<{ label: string }>): string[] => {
  const [first, last] = [data[0]?.label, data.at(-1)?.label];
  return first && last ? [...new Set([first, last])] : [];
};

export const defaultFormat = (value: number): string => value.toLocaleString('en-US', { maximumFractionDigits: 2 });

/** Validates the series count once, at the component boundary. None is allowed: a filter can leave none. */
export const checkSeries = (series: ReadonlyArray<unknown>, component: string): void => {
  if (series.length > MAX_SERIES) {
    throw new RangeError(`${component} takes up to ${MAX_SERIES} series; got ${series.length}.`);
  }
};

/** True when there is nothing to plot: no series, such as after a filter, or no rows. */
export const isEmptyChart = (data: ReadonlyArray<unknown>, series: ReadonlyArray<unknown>): boolean => data.length === 0 || series.length === 0;

/** The series' slot: its own, else its 1-based position. */
export const slotOf = (item: { slot?: 1 | 2 | 3 | undefined }, index: number): number => item.slot ?? index + 1;

/** The class that colours a series' marks, by slot. */
export const seriesClass = (item: { slot?: 1 | 2 | 3 | undefined }, index: number): string => `ui-series-${slotOf(item, index)}`;

const valueOf = <K extends string>(row: ChartRow<K>, key: K): number | null => {
  const value = row[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
};

/** The last row with a value for `key`, so a legend shows the latest available value and where it came from. */
export const latestValue = <K extends string>(data: ReadonlyArray<ChartRow<K>>, key: K): { value: number; label: string } | null => {
  for (let index = data.length - 1; index >= 0; index -= 1) {
    const row = data[index];
    if (!row) continue;
    const value = valueOf(row, key);
    if (value !== null) return { value, label: row.label };
  }
  return null;
};

/** A round top for the value axis, such as 37 for 36.84 or 100M for 92M: the first of 1, 2, 2.5, 5, or 10 times a power of ten at or above max. */
export const niceMax = (max: number): number => {
  if (max <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(max));
  if (max < 100) return Math.ceil(max);
  const step = [1, 2, 2.5, 5, 10].find((multiple) => multiple * power >= max) ?? 10;
  return step * power;
};

export const ChartTitle = ({ id, level = 2, children }: { id: string; level?: 2 | 3 | undefined; children: ReactNode }) => {
  const Heading = level === 3 ? 'h3' : 'h2';
  return (
    <Heading id={id} className="ui-chart-title">
      {children}
    </Heading>
  );
};

/** The figure for a chart with nothing to plot: its title and one muted sentence, so a page around it keeps its layout. */
export const EmptyChart = ({ slot, titleId, title, headingLevel }: { slot: string; titleId: string; title: string; headingLevel?: 2 | 3 | undefined }) => (
  <figure data-slot={slot} data-empty="" className="ui-chart" aria-labelledby={titleId}>
    <ChartTitle id={titleId} level={headingLevel}>
      {title}
    </ChartTitle>
    <p className="ui-chart-empty">No data to show.</p>
  </figure>
);

type LegendProps<K extends string> = {
  data: ReadonlyArray<ChartRow<K>>;
  series: ReadonlyArray<ChartSeries<K>>;
  format: (value: number) => string;
  /** Show each series' latest value after its label. */
  withValues: boolean;
  shape: 'line' | 'block';
};

/** One key line: a swatch drawn like the series' marks, its label, and its latest value. */
export const ChartLegend = <K extends string>({ data, series, format, withValues, shape }: LegendProps<K>) => {
  const last = data.at(-1)?.label;
  return (
    <ul className="ui-legend" aria-label="Key">
      {series.map((item, index) => {
        const latest = withValues ? latestValue(data, item.key) : null;
        return (
          <li key={item.key}>
            <span className="ui-swatch" data-series={slotOf(item, index)} data-shape={shape === 'block' ? 'block' : undefined} aria-hidden="true" />
            <span>{item.label}</span>
            {withValues && latest ? (
              <>
                <b>{format(latest.value)}</b>
                {latest.label !== last ? <span className="ui-meta">{latest.label}</span> : null}
              </>
            ) : null}
            {withValues && !latest ? <span className="ui-meta">no data</span> : null}
          </li>
        );
      })}
    </ul>
  );
};

type DataTableProps<K extends string> = {
  title: string;
  data: ReadonlyArray<ChartRow<K>>;
  series: ReadonlyArray<ChartSeries<K>>;
  format: (value: number) => string;
  unit?: string | undefined;
  categoryLabel: string;
  withTotal: boolean;
};

/** A native disclosure holding every value as a table, for keyboard and screen-reader users. */
export const ChartDataTable = <K extends string>({ title, data, series, format, unit, categoryLabel, withTotal }: DataTableProps<K>) => {
  const captionId = useId();
  return (
    <details className="ui-chart-data">
      <summary>View data</summary>
      <Table label={`${title}, data`} aria-describedby={captionId}>
        <TableCaption id={captionId}>{unit ? `${title} (${unit})` : title}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>{categoryLabel}</TableHead>
            {series.map((item) => (
              <TableHead key={item.key} numeric>
                {item.label}
              </TableHead>
            ))}
            {withTotal ? <TableHead numeric>Total</TableHead> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow key={row.label}>
              <TableHead scope="row">{row.label}</TableHead>
              {series.map((item) => {
                const value = valueOf(row, item.key);
                return (
                  <TableCell key={item.key} numeric>
                    {value === null ? <span aria-label="no data">–</span> : format(value)}
                  </TableCell>
                );
              })}
              {withTotal ? <TableCell numeric>{format(rowTotal(row, series))}</TableCell> : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </details>
  );
};

export const rowTotal = <K extends string>(row: ChartRow<K>, series: ReadonlyArray<ChartSeries<K>>): number =>
  series.reduce((sum, item) => sum + (valueOf(row, item.key) ?? 0), 0);

/**
 * Tooltip content drawn as the design system's floating layer. Recharts hides its wrapper while inactive, so the
 * layer is hidden from screen readers and reports its values to `onAnnounce` for a live region outside it.
 */
export const ChartTooltip = ({
  active,
  payload,
  label,
  format,
  onAnnounce,
}: Pick<TooltipContentProps<number, string>, 'active' | 'payload' | 'label'> & {
  format: (value: number) => string;
  onAnnounce: (text: string) => void;
}) => {
  const shown = active && payload?.length ? payload : null;
  const valueText = (value: unknown) => (typeof value === 'number' ? format(value) : '–');
  const announcement = shown ? `${String(label)}: ${shown.map((entry) => `${entry.name} ${valueText(entry.value)}`).join(', ')}` : '';
  useEffect(() => onAnnounce(announcement), [announcement, onAnnounce]);
  return (
    <div className="ui-popup ui-chart-tooltip" aria-hidden="true">
      {shown ? (
        <>
          <span className="ui-meta">{label}</span>
          {shown.map((entry) => (
            <span key={String(entry.dataKey)}>
              {entry.name} <b>{valueText(entry.value)}</b>
            </span>
          ))}
        </>
      ) : null}
    </div>
  );
};

/**
 * The tooltip content for a chart and the always-present live region that announces the values it shows. The region
 * empties when Escape dismisses the tooltip, which Recharts does without changing the tooltip's `active` prop.
 */
export const useChartTooltip = (format: (value: number) => string) => {
  const [announcement, setAnnouncement] = useState('');
  // A stable content function keeps Recharts from remounting the tooltip, which would announce a dismissed value again.
  const content = useMemo<TooltipContentType>(() => (props) => <ChartTooltip {...props} format={format} onAnnounce={setAnnouncement} />, [format]);
  const region = (
    <p className="ui-sr-only" role="status">
      {announcement}
    </p>
  );
  // Recharts dismisses a tooltip on Escape anywhere in the document, focus in the plot or not.
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setAnnouncement('');
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);
  return { content, region };
};
