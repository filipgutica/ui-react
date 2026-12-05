import { useId } from 'react';
import { Bar, BarChart, Tooltip, XAxis, YAxis } from 'recharts';
import {
  ChartDataTable,
  ChartLegend,
  ChartTitle,
  checkSeries,
  EmptyChart,
  isEmptyChart,
  defaultFormat,
  niceMax,
  TICK,
  rowTotal,
  seriesClass,
  type ChartBaseProps,
  type ChartRow,
  useChartTooltip,
} from '../lib/chart.js';

export type { ChartRow, ChartSeries } from '../lib/chart.js';

export type StackedBarChartProps<K extends string> = ChartBaseProps<K> & {
  /** "vertical": a column per category, such as weeks. "horizontal": a row per category, with its total at the end. */
  orientation?: 'vertical' | 'horizontal';
  /** Names the category column in the data table. */
  categoryLabel?: string;
};

const ROW_HEIGHT = 30;
const STACK = 'stack';

/**
 * Parts of a whole per category, stacked in series order. Colours come from the series' position; the
 * legend names the series; "View data" holds every value and the totals as a table. No animation.
 */
export const StackedBarChart = <K extends string>({
  title,
  headingLevel,
  data,
  series,
  formatValue = defaultFormat,
  unit,
  note,
  orientation = 'vertical',
  categoryLabel = orientation === 'vertical' ? 'Period' : 'Item',
}: StackedBarChartProps<K>) => {
  checkSeries(series, 'StackedBarChart');
  const titleId = useId();
  const tooltipParts = useChartTooltip(formatValue);
  if (isEmptyChart(data, series)) return <EmptyChart slot="stacked-bar-chart" titleId={titleId} title={title} headingLevel={headingLevel} />;
  const top = niceMax(Math.max(0, ...data.map((row) => rowTotal(row, series))));
  const horizontal = orientation === 'horizontal';
  const first = data[0]?.label;
  const last = data.at(-1)?.label;
  const desc = `Stacked bar chart, ${series.map((item) => item.label).join(' and ')}, ${data.length} ${categoryLabel.toLowerCase()}s. Use the arrow keys to move between them, or open View data.`;

  const bars = series.map((item, index) => (
    <Bar
      key={item.key}
      {...(horizontal ? { yAxisId: 'label' } : {})}
      className={`ui-bar ${seriesClass(item, index)}`}
      dataKey={item.key}
      name={item.label}
      stackId={STACK}
      isAnimationActive={false}
      maxBarSize={horizontal ? 10 : 36}
    />
  ));
  // Horizontal bars carry two category axes (labels and totals); the tooltip reads the label axis.
  const tooltip = <Tooltip isAnimationActive={false} content={tooltipParts.content} {...(horizontal ? { axisId: 'label' } : {})} />;

  return (
    <figure data-slot="stacked-bar-chart" data-orientation={orientation} className="ui-chart" aria-labelledby={titleId}>
      <ChartTitle id={titleId} level={headingLevel}>
        {title}
      </ChartTitle>
      <div className="ui-chart-plot" data-layout={orientation}>
        {horizontal ? (
          <BarChart
            responsive
            layout="vertical"
            style={{ width: '100%', height: data.length * ROW_HEIGHT + 8 }}
            data={[...data]}
            title={title}
            desc={desc}
            barCategoryGap={8}
            margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          >
            <XAxis type="number" domain={[0, 'dataMax']} hide />
            <YAxis yAxisId="label" type="category" dataKey="label" axisLine={false} tickLine={false} width="auto" tick={TICK} className="ui-axis-text" />
            {/* A function key reads the total without adding a field to the rows, where it could replace a series named "total". */}
            <YAxis yAxisId="total" type="category" dataKey={(row: ChartRow<K>) => formatValue(rowTotal(row, series))} orientation="right" axisLine={false} tickLine={false} width="auto" tick={TICK} className="ui-axis-text" />
            {tooltip}
            {bars}
          </BarChart>
        ) : (
          <BarChart
            responsive
            style={{ width: '100%', height: '100%' }}
            data={[...data]}
            title={title}
            desc={desc}
            margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
          >
            <XAxis dataKey="label" tick={TICK} ticks={first && last ? [first, last] : []} interval={0} tickLine={false} tickMargin={8} />
            <YAxis domain={[0, top]} tick={TICK} ticks={[0, top]} tickFormatter={formatValue} tickLine={false} axisLine={false} width="auto" />
            {tooltip}
            {bars}
          </BarChart>
        )}
      </div>
      {tooltipParts.region}
      <ChartLegend data={data} series={series} format={formatValue} withValues={false} shape="block" />
      {note ? <p className="ui-chart-note">{note}</p> : null}
      <ChartDataTable title={title} data={data} series={series} format={formatValue} unit={unit} categoryLabel={categoryLabel} withTotal />
    </figure>
  );
};
