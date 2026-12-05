import type { ReactNode } from 'react';
import { cn } from '../lib/cn.js';

export type SectionHeaderProps = {
  title: ReactNode;
  /** 1 for the page title, 2 for a section in it. */
  level?: 1 | 2;
  id?: string;
  /** Controls that act on the section, such as filters, at the end of the title row. */
  actions?: ReactNode;
  /** Shown between the title and the meta line, such as a StatusLine. */
  children?: ReactNode;
  /** One muted line of context, parts joined with " · ". */
  meta?: ReactNode;
  className?: string;
};

/** A page or section title with an optional status, one meta line, and controls on the title row. */
export const SectionHeader = ({ title, level = 2, id, actions, children, meta, className }: SectionHeaderProps) => {
  const Heading = level === 1 ? 'h1' : 'h2';
  return (
    <div data-slot="section-header" className={cn('ui-heading', className)}>
      <div className="ui-heading-row">
        <Heading id={id}>{title}</Heading>
        {actions ? <div className="ui-toolbar">{actions}</div> : null}
      </div>
      {children}
      {meta ? <p className="ui-meta">{meta}</p> : null}
    </div>
  );
};
