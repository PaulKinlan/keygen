import type { JSX } from "preact";

export function Label(
  { children, class: className, ...rest }: JSX.LabelHTMLAttributes<HTMLLabelElement>,
) {
  return (
    <label
      {...rest}
      class={typeof className === "string" && className
        ? `field-label ${className}`
        : "field-label"}
    >
      {children}
    </label>
  );
}
