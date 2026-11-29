import type { JSX } from "preact";

export function Input(
  { class: className, ...rest }: JSX.InputHTMLAttributes<HTMLInputElement>,
) {
  return (
    <input
      {...rest}
      class={typeof className === "string" && className
        ? `control ${className}`
        : "control"}
    />
  );
}
