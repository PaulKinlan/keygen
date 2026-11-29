import type { JSX } from "preact";

export function Input(
  { class: className, ...rest }: JSX.HTMLAttributes<HTMLInputElement>,
) {
  return (
    <input
      {...rest}
      class={`bg-white border border-gray-400 text-gray-900 text-base rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 block w-full p-2.5 ${
        className ?? ""
      }`}
    />
  );
}
