import type { JSX } from "preact";

export default function Checkbox(
  { children, id, class: className, ...rest }: JSX.HTMLAttributes<
    HTMLInputElement
  >,
) {
  const inputId = typeof id === "string" ? id : undefined;
  return (
    <label
      for={inputId}
      class="inline-flex items-center gap-2 mr-4 mb-2 text-sm text-gray-900 cursor-pointer"
    >
      <input
        type="checkbox"
        id={inputId}
        {...rest}
        class={`w-4 h-4 accent-blue-600 rounded border-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
          className ?? ""
        }`}
      />
      <span>{children}</span>
    </label>
  );
}
