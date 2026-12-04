import '@filipgutica/design-system/fonts.css';
import '@filipgutica/design-system/tokens.css';
import '@filipgutica/ui-react/styles.css';
import './docs.css';
import { AppShell } from '@filipgutica/ui-react/components/app-shell';
import { StrictMode, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Catalogue } from './catalogue';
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
    const onChange = () => {
      setHash(window.location.hash);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
};

/** Hash routes: `#/` is the catalogue; `#/hub/<page>` composes a hub page from fixture data. */
const App = () => {
  const hash = useHash();
  const hubMatch = /^#\/hub\/(\w+)/.exec(hash);
  const hubKey = hubMatch?.[1] && hubMatch[1] in hubPages ? hubMatch[1] : null;

  useEffect(() => {
    document.title = hubKey ? `${hubPages[hubKey]?.label} · Hub preview` : 'ui-react';
  }, [hubKey]);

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
        { href: '#/', label: 'Components', current: true },
        { href: '#/hub/overview', label: 'Hub preview' },
      ]}
    >
      <Catalogue />
    </AppShell>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
