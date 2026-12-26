import '@filipgutica/design-system/fonts.css';
import '@filipgutica/design-system/tokens.css';
import '@filipgutica/ui-react/styles.css';
import './docs.css';
import { AppShell } from '@filipgutica/ui-react/components/app-shell';
import { StrictMode, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Catalogue } from './catalogue';
import { Dashboard } from './dashboard';
import { Log, Memory, Overview, Reports } from './hub/pages';

const hubPages: Record<string, { label: string; page: () => ReactNode }> = {
  overview: { label: 'Overview', page: Overview },
  log: { label: 'Log', page: Log },
  reports: { label: 'Reports', page: Reports },
  memory: { label: 'Memory', page: Memory },
};

const useHash = () => {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = (event: HashChangeEvent) => {
      setHash(new URL(event.newURL).hash);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
};

/** Hash routes: `#/` is the catalogue; `#/dashboard/14/<part>` is the dashboard, focused on a part; `#/hub/<page>` composes a hub page from fixture data. */
const App = () => {
  const hash = useHash();
  const hubMatch = /^#\/hub\/(\w+)/.exec(hash);
  const hubKey = hubMatch?.[1] && hubMatch[1] in hubPages ? hubMatch[1] : null;
  const dashboard = /^#\/dashboard(?:\/(14))?(?:\/([\w-]+))?$/.exec(hash);
  const title = hubKey ? `${hubPages[hubKey]?.label} · Hub preview` : dashboard ? 'Dashboard · ui-react' : 'ui-react';

  useEffect(() => {
    document.title = title;
  }, [title]);

  if (hubKey) {
    const Page = hubPages[hubKey]!.page;
    return (
      <AppShell
        brand="Field Guide"
        brandHref="#/hub/overview"
        navLabel="Hub"
        links={Object.entries(hubPages).map(([key, { label }]) => ({ href: `#/hub/${key}`, label, current: key === hubKey }))}
      >
        <Page />
      </AppShell>
    );
  }

  return (
    <AppShell
      brand="ui-react"
      brandHref="#/"
      navLabel="Docs"
      links={[
        { href: '#/', label: 'Components', current: !dashboard },
        { href: '#/dashboard', label: 'Dashboard', current: dashboard !== null },
        { href: '#/hub/overview', label: 'Hub preview' },
      ]}
    >
      {dashboard ? <Dashboard period={dashboard[1] ? '14' : '7'} target={dashboard[2]} /> : <Catalogue />}
    </AppShell>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
