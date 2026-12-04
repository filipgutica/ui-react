import { checkSeries, latestValue, niceMax } from '../src/lib/chart.js';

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
  it('accepts one to three series and rejects the rest at the boundary', () => {
    expect(() => checkSeries([1], 'LineChart')).not.toThrow();
    expect(() => checkSeries([1, 2, 3], 'LineChart')).not.toThrow();
    expect(() => checkSeries([], 'LineChart')).toThrow(/1 to 3 series; got 0/);
    expect(() => checkSeries([1, 2, 3, 4], 'LineChart')).toThrow(/got 4/);
  });
});
