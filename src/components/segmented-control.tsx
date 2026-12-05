import { Toggle } from '@base-ui/react/toggle';
import { useId, type ReactNode } from 'react';
import { cn } from '../lib/cn.js';

export type SegmentedOption<V extends string> = { value: V; label: ReactNode; disabled?: boolean };

export type SegmentedControlProps<V extends string> = {
  /** Visible label before the track, such as "Machine". It also names the group. */
  label: string;
  options: ReadonlyArray<SegmentedOption<V>>;
  value: V;
  onValueChange: (value: V) => void;
  className?: string;
};

/**
 * Two to five short options that apply at once, such as a filter. A group of Base UI toggles: each option is
 * a `<button aria-pressed>` and its own Tab stop. Pressing the current option keeps it, so one is always on.
 */
export const SegmentedControl = <V extends string>({ label, options, value, onValueChange, className }: SegmentedControlProps<V>) => {
  const labelId = useId();
  return (
    <div data-slot="segmented-control" className={cn('ui-segmented-field', className)}>
      <span id={labelId} className="ui-segmented-label">
        {label}
      </span>
      <div role="group" aria-labelledby={labelId} className="ui-segmented">
        {options.map((option) => (
          <Toggle
            key={option.value}
            value={option.value}
            pressed={option.value === value}
            disabled={option.disabled}
            onPressedChange={(pressed) => {
              if (pressed) onValueChange(option.value);
            }}
          >
            {option.label}
          </Toggle>
        ))}
      </div>
    </div>
  );
};
