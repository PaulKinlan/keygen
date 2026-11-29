import type { JSX } from "preact";
import { IS_BROWSER } from "$fresh/runtime.ts";

export default function Button(
  { class: className, type, disabled, ...rest }: JSX.HTMLAttributes<
    HTMLButtonElement
  >,
) {
  return (
    <button
      {...rest}
      type={type ?? "button"}
      disabled={!IS_BROWSER || disabled}
      class={`px-4 py-2 text-sm font-medium bg-white text-gray-900 rounded-lg border-2 border-gray-500 hover:bg-gray-100 active:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed ${
        className ?? ""
      }`}
    />
  );
}
