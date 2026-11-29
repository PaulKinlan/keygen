import type { JSX } from "preact";

export default function Checkbox(
  { children, id, class: className, ...rest }: JSX.InputHTMLAttributes<HTMLInputElement>,
) {
  const inputId = typeof id === "string" ? id : undefined;
  return (
    <label for={inputId} class="checkbox">
      <input
        type="checkbox"
        id={inputId}
        {...rest}
        class={typeof className === "string" && className
          ? className
          : undefined}
      />
      <span>{children}</span>
    </label>
  );
}
