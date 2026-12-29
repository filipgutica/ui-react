# @filipgutica/ui-react

> **Replaced by [`@filipgutica/react-ui`](https://github.com/filipgutica/react-ui).** Every component here has a counterpart there, and new work happens there. This package gets no new features.
>
> ```sh
> pnpm remove @filipgutica/ui-react
> pnpm add @filipgutica/react-ui recharts react-is
> ```
>
> `recharts` and `react-is` are only for the charts. [Moving from @filipgutica/ui-react](https://github.com/filipgutica/react-ui#moving-from-filipguticaui-react) maps each component to its replacement.

React components on [Base UI](https://base-ui.com), drawn with [`@filipgutica/design-system`](https://github.com/filipgutica/design-system) tokens. The components follow shadcn/ui's model: Base UI parts composed in this repository, then shipped as one versioned package. Charts wrap [Recharts](https://recharts.github.io).

The package ships compiled CSS, so an app needs no Tailwind. Every colour is a design-system token, so dark mode and themes follow the tokens. Nothing renders an inline `<style>` element. Base UI and Recharts set some styles through React's `style` prop, which a client-rendered page applies through the CSSOM, so client-rendered pages run under `style-src 'self'; style-src-attr 'none'`. Server rendering would turn those into `style` attributes, which that policy blocks.

## Install

```sh
pnpm add @filipgutica/ui-react @filipgutica/design-system react react-dom
```

Import the design system's stylesheets once, then this package's, then each component from its own entry point:

```tsx
import '@filipgutica/design-system/fonts.css';
import '@filipgutica/design-system/tokens.css';
import '@filipgutica/ui-react/styles.css';

import { AppShell } from '@filipgutica/ui-react/components/app-shell';
import { StatusLine } from '@filipgutica/ui-react/components/status-line';
```

`@filipgutica/design-system` is a peer dependency, not a dependency: the page loads `tokens.css` once, and every library on the page must read the same tokens. A copy nested inside this package would let two token versions disagree.

## Components

| Entry point | Exports | Use for |
| --- | --- | --- |
| `components/app-shell` | `AppShell` | The page frame: skip link, brand, a strip of 6 or fewer pages with the current one marked, and `main` |
| `components/section-header` | `SectionHeader` | A page (`level={1}`) or section title, with an optional status, one muted meta line, and controls on the title row |
| `components/status-line` | `StatusLine` | A view's status in one sentence, led by a named status icon |
| `components/badge` | `Badge` | A one- or two-word status or category on the exceptions |
| `components/segmented-control` | `SegmentedControl` | Two to five short options that apply at once, such as a filter |
| `components/select` | `Select`, `SelectLabel`, `SelectTrigger`, `SelectContent`, `SelectItem` | One choice from a longer list, such as a week |
| `components/dropdown-menu` | `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuSeparator` | Two or more secondary actions behind a "…" trigger |
| `components/table` | `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `TableCaption` | One-line data rows; at phone width text cells wrap and column gaps narrow so the table fits, and a table still too wide scrolls in its own keyboard-reachable region |
| `components/stat-tile` | `StatTile`, `StatGrid` | A few headline counts at the top of an overview, each with its label and a context line; `href` makes the whole tile a link to the records behind it |
| `components/sparkline` | `Sparkline` | A small trend in a stat tile, with its period written under it |
| `components/line-chart` | `LineChart` | A trend over a few periods, up to 3 series |
| `components/stacked-bar-chart` | `StackedBarChart` | Parts of a whole per period (`orientation="vertical"`) or per item with totals (`"horizontal"`), up to 3 series |

### Charts

`LineChart` and `StackedBarChart` are the chart API. There is no generic `Chart` entry point; each chart type gets its own entry when one is needed.

```tsx
<LineChart
  title="Review rounds per run"
  categoryLabel="Week"
  data={[
    { label: 'W48', desktop: 3.1, laptop: 2.7 },
    { label: 'W49', desktop: null, laptop: 2.5 },
  ]}
  series={[
    { key: 'desktop', label: 'desktop' },
    { key: 'laptop', label: 'laptop' },
  ]}
/>
```

- A series' slot sets its colour and line: 1 is the accent, solid; 2 is success, dashed; 3 is warning, dotted. The slot defaults to the series' position. Set `slot` when a filter can hide other series, so each keeps its look.
- `null` or a missing value is a gap; `0` is a value.
- With no series, such as after a filter, or no rows, the chart keeps its title and says "No data to show." More than 3 series throws.
- The key line under the chart shows each series' latest value, and its period when that is not the last one.
- Each chart is a named figure. Its plot takes Tab focus, and the arrow keys move between periods; the tooltip is a live region, so a screen reader hears each period's values. "View data" opens every value as a table.
- Nothing animates.

### Dashboards

```tsx
<StatGrid>
  <StatTile label="Completed" value={169} context="5 of 7 days recorded" href="/daily">
    <Sparkline values={[41, null, 37, null, 0, 43, 48]} label="Daily, Nov 28 – Dec 4" />
  </StatTile>
</StatGrid>
```

- A linked tile is one `<a>`, so its content must hold no link or button.
- In a sparkline, `null` is a gap that keeps its place, `0` is a value, and a value with a gap on both sides is a dot. Screen readers hear the label and how many values are missing.
- A sparkline shows no values. Put a `LineChart` or a table with the same numbers on the page.
- The docs' Dashboard (`#/dashboard`) combines the tiles with a period switch, a list of days that need attention, a `LineChart`, and the daily counts.

## Develop

Development needs Node 24 (`.nvmrc`); jsdom 30 and semantic-release need Node 22.22 or later, above the package's own `>=22.12` floor for consumers.

```sh
corepack enable
pnpm bootstrap   # install dependencies and Chromium for the browser tests; CI runs `pnpm bootstrap --with-deps`
pnpm dev     # docs at http://127.0.0.1:5173
pnpm check   # build, typecheck, lint, unit and browser tests, docs CSP and axe checks, pack, publint
```

`docs/` is a private workspace package that consumes the built package through its exports, as an app would. Its Hub preview (`#/hub/overview`) composes four application pages from illustrative fixture data.

`pnpm test:docs` serves the built docs with `vite preview` under the hub's Content-Security-Policy and fails on any CSP violation, axe violation, or sideways scroll of the page or any table at 390px. It also uses the skip link, every chart's plot and View data from the keyboard, the Overview filters that leave no series, and the Dashboard's links and period switch, which it also checks at 320px. `pnpm screenshots` also saves every docs page at 1200px light and 390px dark to `screenshots/`.

## Release

semantic-release publishes from `main` through npm trusted publishing: the Release workflow's OIDC token (`id-token: write`) authenticates it, so no npm token is stored, and npm signs provenance. `feat` releases a minor version, `fix` a patch, and a breaking change a major. Commits follow Conventional Commits, and CI checks them with commitlint (`pnpm lint:commits <before> <after>`; on the push that creates `main` it checks the whole history).

The first release is 0.1.0. The root commit, `chore: initialize repository`, carries the annotated tag `v0.0.0`, so semantic-release counts from 0.0.0 and the first `feat` makes 0.1.0. That tag is the one tag made by hand. Push it before `main`: the Release workflow runs on the push to `main`, and without the tag it would publish 1.0.0.

```sh
git push origin v0.0.0
git push -u origin main
```

## License

MIT
