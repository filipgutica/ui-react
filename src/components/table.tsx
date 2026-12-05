import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { cn } from '../lib/cn.js';

export type TableProps = ComponentProps<'table'> & {
  /** Names the scroll region, such as the section heading's text. */
  label: string;
};

/**
 * A data table of one-line rows. At phone width, text cells and headers wrap so the table fits; numbers
 * stay on one line. A table still wider than its column scrolls inside its own region, which then takes a
 * Tab stop so a keyboard can scroll it.
 */
export const Table = ({ label, className, ...props }: TableProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const overflows = useOverflow(scrollRef);
  return (
    <div
      ref={scrollRef}
      data-slot="table-container"
      className="ui-table-scroll"
      role="region"
      aria-label={label}
      tabIndex={overflows ? 0 : undefined}
    >
      <table data-slot="table" className={cn('ui-table', className)} {...props} />
    </div>
  );
};

/** True while the element is wider inside than out. */
const useOverflow = (ref: React.RefObject<HTMLElement | null>): boolean => {
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setOverflows(element.scrollWidth > element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [ref]);
  return overflows;
};

export const TableCaption = (props: ComponentProps<'caption'>) => <caption data-slot="table-caption" {...props} />;
export const TableHeader = (props: ComponentProps<'thead'>) => <thead data-slot="table-header" {...props} />;
export const TableBody = (props: ComponentProps<'tbody'>) => <tbody data-slot="table-body" {...props} />;
export const TableRow = (props: ComponentProps<'tr'>) => <tr data-slot="table-row" {...props} />;

type Numeric = {
  /** A number column: aligned to the end so digits line up. */
  numeric?: boolean;
};

export const TableHead = ({ numeric, scope = 'col', ...props }: ComponentProps<'th'> & Numeric) => (
  <th data-slot="table-head" data-numeric={numeric || undefined} scope={scope} {...props} />
);

export type TableCellProps = ComponentProps<'td'> &
  Numeric & {
    /** Long text: cut with an ellipsis at 32rem on wide screens; it wraps in full at phone width. */
    wrap?: boolean;
    /** Secondary text, in the muted colour. */
    muted?: boolean;
  };

export const TableCell = ({ numeric, wrap, muted, ...props }: TableCellProps) => (
  <td data-slot="table-cell" data-numeric={numeric || undefined} data-wrap={wrap || undefined} data-muted={muted || undefined} {...props} />
);
