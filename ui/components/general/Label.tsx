import type { JSX } from "preact";

export function Label(
  { children, class: className, ...rest }: JSX.HTMLAttributes<HTMLLabelElement>,
) {
  return (
    <label
      {...rest}
      class={`block mb-1.5 text-sm font-medium text-gray-900 ${
        className ?? ""
      }`}
    >
      {children}
    </label>
  );
}
