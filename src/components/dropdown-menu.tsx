import { CSPProvider } from '@base-ui/react/csp-provider';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { withClass } from '../lib/cn.js';
import { MoreIcon } from '../lib/icons.js';

/** An overflow menu: two or more secondary actions behind a "…" trigger. Base UI's Menu. */
export const DropdownMenu = (props: MenuPrimitive.Root.Props) => (
  <CSPProvider disableStyleElements>
    <MenuPrimitive.Root {...props} />
  </CSPProvider>
);

export type DropdownMenuTriggerProps = Omit<MenuPrimitive.Trigger.Props, 'aria-label'> & {
  /** Names the item the menu acts on, such as "More actions for W49". */
  'aria-label': string;
};

/** An icon-only quiet action holding the "more" icon. */
export const DropdownMenuTrigger = ({ className, ...props }: DropdownMenuTriggerProps) => (
  <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" className={withClass('ui-quiet', className)} {...props}>
    <MoreIcon />
  </MenuPrimitive.Trigger>
);

/** The menu, aligned to the trigger's end edge, 4px below it. */
export const DropdownMenuContent = ({ className, ...props }: MenuPrimitive.Popup.Props) => (
  <MenuPrimitive.Portal>
    <MenuPrimitive.Positioner className="ui-positioner" sideOffset={4} align="end">
      <MenuPrimitive.Popup data-slot="dropdown-menu-content" className={withClass('ui-popup', className)} {...props} />
    </MenuPrimitive.Positioner>
  </MenuPrimitive.Portal>
);

export type DropdownMenuItemProps = MenuPrimitive.Item.Props & {
  /** A destructive action: last, after a separator, in the danger colour. */
  variant?: 'default' | 'danger';
};

export const DropdownMenuItem = ({ className, variant = 'default', ...props }: DropdownMenuItemProps) => (
  <MenuPrimitive.Item data-slot="dropdown-menu-item" data-variant={variant} className={withClass('ui-item', className)} {...props} />
);

export const DropdownMenuSeparator = ({ className, ...props }: MenuPrimitive.Separator.Props) => (
  <MenuPrimitive.Separator data-slot="dropdown-menu-separator" className={withClass('ui-separator', className)} {...props} />
);
