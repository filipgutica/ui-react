import { checkSeries, endTicks, latestValue, niceMax } from '../src/lib/chart.js';

describe('latestValue', () => {
  it('skips gaps but counts zero as a value', () => {
    const data = [
      { label: 'W1', a: 4 },
      { label: 'W2', a: 0 },
      { label: 'W3', a: null },
    ];
    expect(latestValue(data, 'a')).toEqual({ value: 0, label: 'W2' });
  });

  it('is null when a series has no values', () => {
    expect(latestValue([{ label: 'W1', a: null }, { label: 'W2' }], 'a')).toBeNull();
  });
});

describe('endTicks', () => {
  it('labels the first and last rows, a lone row once, and no rows with nothing', () => {
    expect(endTicks([{ label: 'W1' }, { label: 'W2' }, { label: 'W3' }])).toEqual(['W1', 'W3']);
    expect(endTicks([{ label: 'W1' }])).toEqual(['W1']);
    expect(endTicks([])).toEqual([]);
  });
});

describe('niceMax', () => {
  it.each([
    [36.84, 37],
    [0.74, 1],
    [4, 4],
    [0, 1],
    [99_000_000, 100_000_000],
    [120, 200],
    [230, 250],
  ])('rounds %d up to %d', (max, expected) => {
    expect(niceMax(max)).toBe(expected);
  });
});

describe('checkSeries', () => {
  it('accepts up to three series, none included, and rejects more at the boundary', () => {
    expect(() => checkSeries([1], 'LineChart')).not.toThrow();
    expect(() => checkSeries([1, 2, 3], 'LineChart')).not.toThrow();
    expect(() => checkSeries([], 'LineChart')).not.toThrow();
    expect(() => checkSeries([1, 2, 3, 4], 'LineChart')).toThrow(/got 4/);
  });
});
