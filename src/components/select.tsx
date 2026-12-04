import { CSPProvider } from '@base-ui/react/csp-provider';
import { Select as SelectPrimitive } from '@base-ui/react/select';
import { withClass } from '../lib/cn.js';
import { CheckIcon, ChevronDownIcon } from '../lib/icons.js';

/**
 * One choice from a list, such as a week. Base UI's Select, drawn as a field with a floating picker.
 * The CSPProvider stops Base UI from rendering an inline <style>; styles.css carries that rule.
 */
export const Select = <Value,>({ children, ...props }: SelectPrimitive.Root.Props<Value>) => (
  <CSPProvider disableStyleElements>
    <SelectPrimitive.Root {...props}>
      <div data-slot="select" className="ui-select-field">
        {children}
      </div>
    </SelectPrimitive.Root>
  </CSPProvider>
);

/** The visible label. Give the trigger an aria-label instead when no label shows. */
export const SelectLabel = ({ className, ...props }: SelectPrimitive.Label.Props) => (
  <SelectPrimitive.Label data-slot="select-label" className={withClass('ui-select-label', className)} {...props} />
);

export type SelectTriggerProps = SelectPrimitive.Trigger.Props & {
  /** Shown while nothing is selected. */
  placeholder?: string;
};

export const SelectTrigger = ({ className, placeholder, ...props }: SelectTriggerProps) => (
  <SelectPrimitive.Trigger data-slot="select-trigger" className={withClass('ui-select-trigger', className)} {...props}>
    <SelectPrimitive.Value data-slot="select-value" placeholder={placeholder} />
    <SelectPrimitive.Icon render={<ChevronDownIcon className="ui-select-chevron" />} />
  </SelectPrimitive.Trigger>
);

/** The picker. It opens below the trigger rather than over it, as the design system's picker does. */
export const SelectContent = ({ className, children, ...props }: SelectPrimitive.Popup.Props) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Positioner className="ui-positioner" sideOffset={4} align="start" alignItemWithTrigger={false}>
      <SelectPrimitive.Popup data-slot="select-content" className={withClass('ui-popup ui-select-popup', className)} {...props}>
        <SelectPrimitive.List>{children}</SelectPrimitive.List>
      </SelectPrimitive.Popup>
    </SelectPrimitive.Positioner>
  </SelectPrimitive.Portal>
);

export const SelectItem = ({ className, children, ...props }: SelectPrimitive.Item.Props) => (
  <SelectPrimitive.Item data-slot="select-item" className={withClass('ui-item', className)} {...props}>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    <SelectPrimitive.ItemIndicator render={<CheckIcon className="ui-item-check" />} />
  </SelectPrimitive.Item>
);
