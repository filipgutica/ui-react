import type { ReactNode } from 'react';

export type StatTileProps = {
  label: string;
  /** The headline count, in the text colour. Say good or bad in `context`, in words or with a Badge. */
  value: ReactNode;
  /** One line that says what the number means, such as "8 below reorder point". */
  context?: ReactNode;
  /** Opens the records behind the number. The whole tile becomes one link, so its content must hold no other control. */
  href?: string;
  /** A Sparkline, at the foot of the tile. */
  children?: ReactNode;
};

const isShown = (node: ReactNode): boolean => node !== undefined && node !== null && node !== false && node !== '';

/** Separates the parts of a linked tile's name, which reads as one string. */
const Pause = () => <span className="ui-sr-only">, </span>;

/** A headline count with its label and context. Put tiles in a StatGrid on the page, not in a card. */
export const StatTile = ({ label, value, context, href, children }: StatTileProps) => {
  if (href !== undefined) {
    return (
      <a data-slot="stat-tile" className="ui-stat" href={href}>
        <span className="ui-stat-label">{label}</span>
        <Pause />
        <span className="ui-stat-value">{value}</span>
        {isShown(context) ? (
          <>
            <Pause />
            <span className="ui-stat-context">{context}</span>
          </>
        ) : null}
        {isShown(children) ? (
          <>
            <Pause />
            <span className="ui-stat-trend">{children}</span>
          </>
        ) : null}
      </a>
    );
  }
  return (
    <div data-slot="stat-tile" className="ui-stat">
      <dl>
        <dt className="ui-stat-label">{label}</dt>
        <dd className="ui-stat-value">{value}</dd>
        {isShown(context) ? <dd className="ui-stat-context">{context}</dd> : null}
      </dl>
      {isShown(children) ? <div className="ui-stat-trend">{children}</div> : null}
    </div>
  );
};

/** Lays out a few StatTiles in equal columns that drop to one on a phone. */
export const StatGrid = ({ children }: { children: ReactNode }) => (
  <div data-slot="stat-grid" className="ui-stat-grid">
    {children}
  </div>
);
