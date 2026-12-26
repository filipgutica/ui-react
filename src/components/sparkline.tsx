export type SparklineProps = {
  /** One value per period, oldest first. `null` is a gap that keeps its place; 0 is a value. */
  values: ReadonlyArray<number | null>;
  /** The period the line covers, such as "Daily, Dec 1 – 7". Shown under the line, and names it for screen readers. */
  label: string;
};

const WIDTH = 100;
const HEIGHT = 24;

const isValue = (value: number | null | undefined): value is number => typeof value === 'number' && Number.isFinite(value);

/** Path data for the runs of two or more values, and for the values with a gap on both sides. The scale includes zero. */
const plot = (values: ReadonlyArray<number | null>) => {
  const present = values.filter(isValue);
  const low = Math.min(0, ...present);
  const span = Math.max(0, ...present) - low || 1;
  const y = (value: number) => Number((HEIGHT - ((value - low) / span) * HEIGHT).toFixed(2));
  const x = (index: number) => (values.length > 1 ? Number(((index / (values.length - 1)) * WIDTH).toFixed(2)) : WIDTH / 2);

  let line = '';
  let points = '';
  values.forEach((value, index) => {
    if (!isValue(value)) return;
    const afterValue = isValue(values[index - 1]);
    if (afterValue || isValue(values[index + 1])) line += `${afterValue ? 'L' : 'M'}${x(index)} ${y(value)}`;
    else points += `M${x(index)} ${y(value)}h0`;
  });
  return { line, points, zero: y(0) };
};

/**
 * A small trend for a stat tile, with its period written under it. It takes no focus and shows no values, so pair it
 * with a LineChart or a table that does. No animation.
 */
export const Sparkline = ({ values, label }: SparklineProps) => {
  const { line, points, zero } = plot(values);
  const gaps = values.filter((value) => !isValue(value)).length;
  return (
    <span data-slot="sparkline" className="ui-sparkline">
      <svg role="img" aria-label={gaps ? `${label}, ${gaps} of ${values.length} without data` : label} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none">
        <path className="ui-sparkline-base" d={`M0 ${zero}H${WIDTH}`} />
        {line ? <path className="ui-sparkline-line" d={line} /> : null}
        {points ? <path className="ui-sparkline-point" d={points} /> : null}
      </svg>
      <span className="ui-sparkline-label" aria-hidden="true">
        {label}
      </span>
    </span>
  );
};
