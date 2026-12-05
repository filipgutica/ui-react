/** Joins class names, skipping falsy values. */
export const cn = (...classes: Array<string | false | null | undefined>): string => classes.filter(Boolean).join(' ');

/** Base UI's className: a string, or a function of the part's state. */
type StateClassName<State> = string | ((state: State) => string | undefined) | undefined;

/** Prepends the library's class to a Base UI className, keeping the function form when one is passed. */
export const withClass = <State>(base: string, className: StateClassName<State>): string | ((state: State) => string) =>
  typeof className === 'function' ? (state: State) => cn(base, className(state)) : cn(base, className);
