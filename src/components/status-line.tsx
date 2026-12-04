import type { ReactNode } from 'react';
import { cn } from '../lib/cn.js';
import { CheckCircleIcon, ErrorIcon, InfoIcon, WarningIcon } from '../lib/icons.js';

export type StatusTone = 'success' | 'warning' | 'danger' | 'info';

export type StatusLineProps = {
  tone: StatusTone;
  /** One sentence that carries the status and the numbers behind it. */
  children: ReactNode;
  className?: string;
};

const toneIcon = { success: CheckCircleIcon, warning: WarningIcon, danger: ErrorIcon, info: InfoIcon } as const;
const toneName = { success: 'OK', warning: 'Warning', danger: 'Error', info: 'Note' } as const;

/** A view's status in one sentence, led by a status icon whose shape and name repeat the tone. */
export const StatusLine = ({ tone, children, className }: StatusLineProps) => {
  const Icon = toneIcon[tone];
  return (
    <p data-slot="status-line" data-tone={tone} className={cn('ui-status', className)}>
      <Icon role="img" aria-hidden={false} aria-label={toneName[tone]} />
      <span>{children}</span>
    </p>
  );
};
