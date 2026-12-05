# ui-react

`@filipgutica/ui-react`: React components on Base UI, styled by `@filipgutica/design-system`. The package is the repository root; `docs/` is the catalogue and hub preview, consuming the built package.

## Commands

- Set up: `pnpm bootstrap` (installs dependencies and Chromium; CI runs `pnpm bootstrap --with-deps`). Not `pnpm setup`, which is pnpm's own command.
- Docs on loopback: `pnpm dev` (builds the package, then serves `docs/` at http://127.0.0.1:5173).
- Everything CI runs: `pnpm check`.
- One test file: `pnpm exec vitest run test/charts.test.tsx`; browser tests: `pnpm build && pnpm exec vitest run --project browser`.
- Screenshots of every docs page at 1200 light and 390 dark: `pnpm screenshots` (writes `screenshots/`, gitignored).

## Rules the code cannot tell you

- Hub pages are client-rendered under `style-src 'self'; style-src-attr 'none'; connect-src 'none'`. Never render `<style>`, `dangerouslySetInnerHTML`, or HTML `style` attributes; React's `style` prop is applied through the CSSOM on the client and is allowed (server rendering would break it). Wrap any new Base UI root that renders a `<style>` in `CSPProvider disableStyleElements` and put its CSS in `src/styles.css`. `pnpm test:docs` fails on any CSP violation.
- Colours come from design-system tokens only; dark mode follows the tokens. No `dark:` variants, colour-scheme queries, or compiled selectors outside `.ui-*` (`pnpm lint` fails on them; it reads `dist/`, so build first).
- Component looks follow the design system's `language/components.md`; read the component's section before changing it.
- One entry point per component under `src/components/`; no root index. Pin dependencies exactly.
- Releases run only from `main` through CI (`semantic-release`). Never publish, tag, or force-push by hand. The one exception is the `v0.0.0` baseline tag on the root commit; the README's Release section says how it is pushed.
