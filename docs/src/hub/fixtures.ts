// Illustrative data for the hub preview. Every value is invented; the machine labels are generic.
import type { ChartRow } from '@filipgutica/ui-react/components/line-chart';

export type Machine = 'desktop' | 'laptop' | 'work';
export const machineLabel: Record<Machine, string> = { desktop: 'desktop', laptop: 'laptop', work: 'work laptop' };
export const machineSeries = (['desktop', 'laptop', 'work'] as const).map((key, index) => ({ key, label: machineLabel[key], slot: (index + 1) as 1 | 2 | 3 }));

const weeks = ['W42', 'W43', 'W44', 'W45', 'W46', 'W47', 'W48', 'W49 so far'];
const series = (values: Record<Machine, Array<number | null>>): Array<ChartRow<Machine>> =>
  weeks.map((label, index) => ({
    label,
    desktop: values.desktop[index] ?? null,
    laptop: values.laptop[index] ?? null,
    work: values.work[index] ?? null,
  }));

export const corrections = series({
  desktop: [null, null, null, null, null, null, null, 31.6],
  laptop: [9.4, 8.1, 8.6, 6.9, 7.3, 5.8, 6.4, 4.7],
  work: [null, null, null, null, null, null, null, null],
});

export const followUps = series({
  desktop: [null, null, null, null, null, null, null, 0.41],
  laptop: [0.62, 0.58, 0.55, 0.51, 0.53, 0.44, 0.43, 0.39],
  work: [0.78, 0.75, 0.71, 0.66, 0.68, 0.62, 0.61, 0.57],
});

export const reviewRounds = series({
  desktop: [null, null, null, null, null, null, null, 2.9],
  laptop: [3.6, 3.3, 3.4, 3.0, 2.8, 2.7, 2.9, 2.5],
  work: [3.9, 3.7, 3.4, 3.6, 3.1, 3.0, 2.8, 3.0],
});

type TokenSplit = 'main' | 'delegate';
export const tokenSeries = [
  { key: 'main', label: 'main' },
  { key: 'delegate', label: 'delegate' },
] as const satisfies ReadonlyArray<{ key: TokenSplit; label: string }>;

export const tokensByWeek: Array<ChartRow<TokenSplit>> = weeks.map((label, index) => ({
  label,
  main: [33e6, 37e6, 40e6, 36e6, 46e6, 44e6, 50e6, 47e6][index] ?? null,
  delegate: [29e6, 32e6, 37e6, 40e6, 43e6, 47e6, 48e6, 52e6][index] ?? null,
}));

export const tokensByModel: Array<ChartRow<TokenSplit>> = [
  { label: 'Opus 5.5', main: 36.2e6, delegate: 21.9e6 },
  { label: 'Sol 6.2', main: 6.1e6, delegate: 17.4e6 },
  { label: 'Fable 5.2', main: 1.9e6, delegate: 2.8e6 },
  { label: 'Sonnet 5.5', main: 0.6e6, delegate: 4.4e6 },
  { label: 'Haiku 5.5', main: 0, delegate: 3.1e6 },
];

export const formatTokens = (value: number): string =>
  value >= 1e6 ? `${Number((value / 1e6).toFixed(1))}M` : value >= 1e3 ? `${Number((value / 1e3).toFixed(1))}K` : String(value);

export const machines = [
  { machine: 'desktop', version: 'v6.58.0', commit: '1a2b3c4', scored: '21 of 40', push: '08:00', older: false },
  { machine: 'laptop', version: 'v6.58.0', commit: '1a2b3c4', scored: '96 of 131', push: '07:56', older: false },
  { machine: 'work laptop', version: 'v6.57.2', commit: '9f8e7d6', scored: '0 of 142', push: '07:38', older: true },
];

export type ActivityKind = 'Correction' | 'Review round' | 'Delegate' | 'Session';
export const activity: Array<{ when: string; machine: string; kind: ActivityKind; detail: string; countsOnly?: boolean }> = [
  { when: 'Dec\u00a04 07:52', machine: 'work laptop', kind: 'Session', detail: '28 prompts · 5 delegates · 1 review round', countsOnly: true },
  { when: 'Dec\u00a04 07:40', machine: 'laptop', kind: 'Correction', detail: 'The agent renamed a public prop that the brief said to keep.' },
  { when: 'Dec\u00a04 07:15', machine: 'work laptop', kind: 'Review round', detail: 'Run 5d1e · round 2 · 0 blockers, 1 should', countsOnly: true },
  { when: 'Dec\u00a04 06:58', machine: 'laptop', kind: 'Delegate', detail: 'Implementation · 1 follow-up' },
  { when: 'Dec\u00a04 06:02', machine: 'laptop', kind: 'Session', detail: '14 prompts · 2 delegates · 1 correction' },
  { when: 'Dec\u00a03 22:11', machine: 'desktop', kind: 'Correction', detail: 'The user asked for the release notes in the order the changes shipped.' },
  { when: 'Dec\u00a03 21:24', machine: 'desktop', kind: 'Correction', detail: 'The agent ran the slow test suite when one file had changed.' },
  { when: 'Dec\u00a03 15:08', machine: 'desktop', kind: 'Delegate', detail: 'Review' },
  { when: 'Dec\u00a03 14:22', machine: 'desktop', kind: 'Delegate', detail: 'Implementation' },
  { when: 'Dec\u00a03 13:30', machine: 'work laptop', kind: 'Delegate', detail: 'Review', countsOnly: true },
];

export const nightlyRuns = [
  { night: 'Dec\u00a04', scored: '52 of 110', requests: 2, pushed: '3 of 3', failed: false, note: '' },
  { night: 'Dec\u00a03', scored: '44 of 101', requests: 3, pushed: '3 of 3', failed: false, note: '' },
  { night: 'Dec\u00a02', scored: '0 of 88', requests: 4, pushed: '2 of 3', failed: true, note: 'Classify hit the daily cap; the night’s prompts stay unscored' },
  { night: 'Dec\u00a01', scored: '35 of 35', requests: 1, pushed: '1 of 3', failed: false, note: 'Work laptop offline' },
];

export const excluded = [
  { reason: 'Outside sources', desktop: 2, laptop: 1, work: 0 },
  { reason: 'Launched by an agent', desktop: 0, laptop: 3, work: 6 },
];

export const reports = [
  {
    day: 'Thursday, Dec 4',
    meta: 'Published 02:00 · desktop, laptop, work laptop',
    lines: [
      'Nothing was changed.',
      'Corrections yesterday: desktop 6; laptop 2. Work laptop: 52 typed prompts, counted only.',
      'Delegates yesterday: desktop 41, 5 with follow-ups; laptop 12, 2 with follow-ups; work laptop 19, 4 with follow-ups.',
    ],
    proposed: ['Prefer one focused test file over the full suite while iterating.', 'Keep release notes in shipping order.'],
  },
  {
    day: 'Wednesday, Dec 3',
    meta: 'Published 02:00 · desktop, laptop, work laptop',
    lines: ['Nothing was changed. Nothing new proposed.', 'Corrections yesterday: laptop 3. Work laptop: 40 typed prompts, counted only.'],
    proposed: [],
  },
  {
    day: 'Tuesday, Dec 2',
    meta: 'Published 02:00 · laptop, work laptop',
    lines: ['Classify hit the daily cap of 4 requests. The night’s 88 prompts stay unscored. Nothing was changed.'],
    proposed: [],
  },
];

export const memoryMachines = [
  { machine: 'desktop', sync: '08:00', revision: 318, behind: false, projects: 'a1f0, b2e4, c3d9' },
  { machine: 'laptop', sync: '07:58', revision: 318, behind: false, projects: 'a1f0, b2e4, d4c1' },
  { machine: 'work laptop', sync: '07:40', revision: 315, behind: true, projects: 'b2e4, work e5b7, work f6a2' },
];

export const memoryChanges = [
  { when: 'Dec\u00a04 07:10', change: 'Added', subject: 'test-scope', guidance: 'Run one focused test file while iterating.', from: 'laptop' },
  { when: 'Dec\u00a04 06:35', change: 'Added', subject: 'release-notes', guidance: 'List changes in the order they shipped.', from: 'desktop' },
  { when: 'Dec\u00a03 18:02', change: 'Trigger added', subject: 'public-api', guidance: 'Keep public prop names unless the brief changes them.', from: 'laptop' },
  { when: 'Dec\u00a03 13:45', change: 'Withdrawn', subject: 'commit-size', guidance: 'Earlier wording; replaced the same minute.', from: 'desktop' },
  { when: 'Dec\u00a03 08:46', change: 'Superseded', subject: 'review-loop', guidance: 'Stop a review loop after three rounds without progress and ask…', from: 'desktop' },
];

export const confirmations = [
  { when: 'Dec\u00a03 08:24', subject: 'release-notes', guidance: 'List changes in the order they shipped.', on: 'desktop', revoked: false },
  { when: 'Dec\u00a02 19:40', subject: 'public-api', guidance: 'Keep public prop names unless the brief changes them.', on: 'laptop', revoked: false },
  { when: 'Nov\u00a029 16:12', subject: 'commit-size', guidance: 'Earlier commit-size rule.', on: 'laptop', revoked: true },
];
