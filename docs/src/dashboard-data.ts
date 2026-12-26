// Illustrative queue counts for the dashboard. Every value is invented. `null` is a day with no data; 0 is a count.
type Metric = 'created' | 'completed' | 'failed';
export type Day = { label: string; id: string } & Record<Metric, number | null>;

// Four weeks, so the 14-day view has 14 days to compare with.
const created = [38, 41, 22, 19, 40, 43, 37, 42, 39, 24, 18, 41, 45, 40, 43, 40, 26, 20, 44, 42, 47, 44, 48, 23, 41, 39, 46, 50];
const completed = [36, 40, 21, 18, 37, 41, 38, 40, 38, 22, 19, 39, 44, 37, 41, 38, 25, null, 42, 40, 45, 41, null, 37, null, 0, 43, 48];
const failed = [1, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0];

const days: Day[] = created.map((count, index) => {
  const date = new Date(Date.UTC(2025, 10, 7 + index));
  const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return { label, id: label.toLowerCase().replace(' ', '-'), created: count, completed: completed[index] ?? null, failed: failed[index] ?? null };
});

const total = (rows: Day[], metric: Metric): number => rows.reduce((sum, row) => sum + (row[metric] ?? 0), 0);
const isComplete = (rows: Day[], metric: Metric): boolean => rows.every((row) => row[metric] !== null);

/** Compares only two full periods, because a missing day would read as a fall. */
const comparison = (now: Day[], before: Day[], metric: Metric): string => {
  if (!isComplete(now, metric)) return `${now.filter((row) => row[metric] !== null).length} of ${now.length} days recorded`;
  if (!isComplete(before, metric)) return `The ${before.length} days before are incomplete`;
  const change = total(now, metric) - total(before, metric);
  const delta = change === 0 ? 'No change' : `${change > 0 ? '+' : '−'}${Math.abs(change)}`;
  return `${delta} vs prior ${before.length} days`;
};

/** Everything the dashboard shows for the latest `length` days, derived from one set of rows so the parts agree. */
export const periodView = (length: 7 | 14) => {
  const rows = days.slice(-length);
  const before = days.slice(-2 * length, -length);
  return {
    rows,
    range: `${rows[0]?.label} – ${rows.at(-1)?.label}`,
    tiles: (['created', 'completed', 'failed'] as const).map((metric) => ({
      metric,
      label: metric[0]!.toUpperCase() + metric.slice(1),
      value: total(rows, metric),
      context: comparison(rows, before, metric),
      values: rows.map((row) => row[metric]),
    })),
    attention: rows
      .filter((row) => !row.completed)
      .map((row) => ({ id: row.id, text: `${row.label}: ${row.completed === null ? 'no completion data' : '0 completed'}` })),
  };
};
