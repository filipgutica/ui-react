import type { ComponentProps } from 'react';
import { cn } from '../lib/cn.js';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export type BadgeProps = ComponentProps<'span'> & {
  /** A status tone adds a dot and a tint. Use one only when the badge is a status. */
  tone?: BadgeTone;
};

/** A one- or two-word status or category. Badge the exceptions, not every row. */
export const Badge = ({ tone = 'neutral', className, ...props }: BadgeProps) => (
  <span data-slot="badge" data-tone={tone} className={cn('ui-badge', className)} {...props} />
);
