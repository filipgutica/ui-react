import { render, screen, within } from '@testing-library/react';
import { LineChart } from '../src/components/line-chart.js';
import { StackedBarChart } from '../src/components/stacked-bar-chart.js';

const series = [
  { key: 'desktop', label: 'desktop' },
  { key: 'laptop', label: 'laptop' },
  { key: 'work', label: 'work laptop' },
] as const;
const data = [
  { label: 'W1', desktop: 2, laptop: 3, work: null },
  { label: 'W2', desktop: 0, laptop: null, work: null },
];

describe('LineChart', () => {
  it('names the figure and shows each series’ latest value, its period when older, or "no data"', () => {
    render(<LineChart title="Rounds per run" data={data} series={series} />);
    expect(screen.getByRole('figure', { name: 'Rounds per run' })).toBeInTheDocument();
    const key = within(screen.getByRole('list', { name: 'Key' })).getAllByRole('listitem');
    expect(key.map((item) => item.textContent)).toEqual(['desktop0', 'laptop3W1', 'work laptopno data']);
  });

  it('lists every value in View data, with gaps marked and zero kept', () => {
    render(<LineChart title="Rounds per run" data={data} series={series} categoryLabel="Week" />);
    const table = screen.getByRole('table', { hidden: true });
    const rows = within(table).getAllByRole('row', { hidden: true });
    expect(rows.map((row) => row.textContent)).toEqual(['Weekdesktoplaptopwork laptop', 'W123–', 'W20––']);
    expect(within(table).getAllByLabelText('no data')).toHaveLength(3);
  });

  it('rejects a fourth series', () => {
    const four = [...series, { key: 'phone', label: 'phone' }] as const;
    expect(() => render(<LineChart title="Too many" data={[]} series={four} />)).toThrow(/up to 3 series/);
  });

  it('says there is no data when a filter leaves no series, and plots again when one returns', () => {
    const none: ReadonlyArray<(typeof series)[number]> = [];
    const { rerender } = render(<LineChart title="Rounds per run" data={data} series={none} />);
    expect(screen.getByRole('figure', { name: 'Rounds per run' })).toHaveTextContent('No data to show.');
    expect(screen.queryByText('View data')).not.toBeInTheDocument();
    rerender(<LineChart title="Rounds per run" data={data} series={series} />);
    expect(screen.queryByText('No data to show.')).not.toBeInTheDocument();
    expect(screen.getByText('View data')).toBeInTheDocument();
  });
});

describe('StackedBarChart', () => {
  it('adds a total column to View data, counting gaps as zero', () => {
    render(
      <StackedBarChart
        title="Tokens"
        data={[{ label: 'W1', main: 1500, delegate: null }]}
        series={[
          { key: 'main', label: 'main' },
          { key: 'delegate', label: 'delegate' },
        ]}
      />,
    );
    const cells = within(screen.getByRole('table', { hidden: true })).getAllByRole('cell', { hidden: true });
    expect(cells.map((cell) => cell.textContent)).toEqual(['1,500', '–', '1,500']);
  });

  it('says there is no data when it has no rows', () => {
    render(<StackedBarChart title="Tokens" data={[]} series={[{ key: 'main', label: 'main' }]} orientation="horizontal" />);
    expect(screen.getByRole('figure', { name: 'Tokens' })).toHaveTextContent('No data to show.');
  });
});
