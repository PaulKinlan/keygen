import type { JSX } from "preact";
import { IS_BROWSER } from "$fresh/runtime.ts";

export interface ButtonProps extends JSX.HTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

export default function Button(
  { variant = "secondary", class: className, type, disabled, ...rest }:
    ButtonProps,
) {
  const variantClasses = variant === "primary"
    ? "bg-blue-700 text-white border-blue-700 hover:bg-blue-800 active:bg-blue-900"
    : "bg-white text-gray-900 border-gray-500 hover:bg-gray-100 active:bg-gray-200";

  return (
    <button
      {...rest}
      type={type ?? "button"}
      disabled={!IS_BROWSER || disabled}
      class={`px-4 py-2 text-sm font-medium rounded-lg border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${
        className ?? ""
      }`}
    />
  );
}
