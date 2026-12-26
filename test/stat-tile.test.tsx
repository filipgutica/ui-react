import { render, screen } from '@testing-library/react';
import { Sparkline } from '../src/components/sparkline.js';
import { StatTile } from '../src/components/stat-tile.js';

describe('StatTile', () => {
  it('pairs the label with its value and context, and keeps a zero of either', () => {
    render(<StatTile label="Failed" value={0} context={0} />);
    expect(screen.getAllByRole('term').map((term) => term.textContent)).toEqual(['Failed']);
    expect(screen.getAllByRole('definition').map((definition) => definition.textContent)).toEqual(['0', '0']);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('is one link named by its label, value, context, and trend when it has an href', () => {
    render(
      <StatTile label="Completed" value={169} context="5 of 7 days recorded" href="#daily">
        <Sparkline values={[4, null, 2]} label="Daily, Dec 1 – 3" />
      </StatTile>,
    );
    const link = screen.getByRole('link', { name: /^Completed, ?169, ?5 of 7 days recorded, ?Daily, Dec 1 – 3, 1 of 3 without data$/ });
    expect(link).toHaveAttribute('href', '#daily');
    expect(link.querySelector('a, button, [tabindex]')).toBeNull();
  });

  it('leaves no trailing separator in the name when it has no context', () => {
    render(<StatTile label="Completed" value={169} href="#daily" />);
    expect(screen.getByRole('link', { name: /^Completed, ?169$/ })).toBeInTheDocument();
  });
});

describe('Sparkline', () => {
  const paths = (values: Array<number | null>) => {
    const { container } = render(<Sparkline values={values} label="Daily" />);
    const d = (part: string) => container.querySelector(`.ui-sparkline-${part}`)?.getAttribute('d') ?? null;
    return { base: d('base'), line: d('line'), points: d('point') };
  };

  it('breaks the line at a gap, keeps each value at its own place, and draws an isolated value as a point', () => {
    expect(paths([4, 2, null, 4, null, 0])).toEqual({ base: 'M0 24H100', line: 'M0 0L20 12', points: 'M60 0h0M100 24h0' });
  });

  it('draws zeros on the baseline, and nothing but the baseline when every value is missing', () => {
    expect(paths([0, 0, 0])).toEqual({ base: 'M0 24H100', line: 'M0 24L50 24L100 24', points: null });
    expect(paths([null, Number.NaN])).toEqual({ base: 'M0 24H100', line: null, points: null });
    expect(paths([])).toEqual({ base: 'M0 24H100', line: null, points: null });
  });

  it('centres a single value and moves the zero line up for negative values', () => {
    expect(paths([3])).toEqual({ base: 'M0 24H100', line: null, points: 'M50 0h0' });
    expect(paths([-1, 1])).toEqual({ base: 'M0 12H100', line: 'M0 24L100 0', points: null });
  });

  it('names the period and how many values are missing', () => {
    render(<Sparkline values={[1, null, 3]} label="Daily, Dec 1 – 3" />);
    expect(screen.getByRole('img', { name: 'Daily, Dec 1 – 3, 1 of 3 without data' })).toBeInTheDocument();
  });
});
