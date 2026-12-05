import { useRef, type ReactNode } from 'react';

export type AppShellLink = {
  href: string;
  label: string;
  /** Marks the link to the page on screen with aria-current="page". */
  current?: boolean;
};

export type AppShellProps = {
  /** The product name, at the start of the header. */
  brand: ReactNode;
  brandHref?: string;
  /** The primary pages, 6 or fewer. */
  links: AppShellLink[];
  /** Names the primary navigation landmark; screen readers add "navigation". */
  navLabel?: string;
  children: ReactNode;
};

/**
 * The page frame: a skip link, a header with the brand and a strip of primary pages, and `main`.
 * Links are plain anchors, so each page has its own URL.
 */
export const AppShell = ({ brand, brandHref = '/', links, navLabel = 'Primary', children }: AppShellProps) => {
  const mainRef = useRef<HTMLElement>(null);
  return (
    <>
      {/* The skip link focuses main itself: following #main would change the URL, which a hash router reads as a route. */}
      <a
        className="ui-skip"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="ui-shell-header">
        <div className="ui-shell-bar">
          <a className="ui-shell-brand" href={brandHref}>
            {brand}
          </a>
          <nav className="ui-nav" aria-label={navLabel}>
            {links.map((link) => (
              <a key={link.href} href={link.href} data-label={link.label} aria-current={link.current ? 'page' : undefined}>
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      {/* tabIndex -1 lets the skip link move focus here. */}
      <main ref={mainRef} id="main" tabIndex={-1} className="ui-shell-main">
        {children}
      </main>
    </>
  );
};
