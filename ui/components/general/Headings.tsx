import type { JSX } from "preact";

export function Heading1(
  { children, class: className, ...rest }: JSX.HTMLAttributes<
    HTMLHeadingElement
  >,
) {
  return (
    <h1
      class={`mb-4 text-4xl font-extrabold leading-none tracking-tight text-gray-900 md:text-5xl ${
        className ?? ""
      }`}
      {...rest}
    >
      {children}
    </h1>
  );
}

export function Heading2(
  { children, class: className, ...rest }: JSX.HTMLAttributes<
    HTMLHeadingElement
  >,
) {
  return (
    <h2
      class={`mt-6 mb-3 text-2xl font-bold leading-tight tracking-tight text-gray-900 md:text-3xl ${
        className ?? ""
      }`}
      {...rest}
    >
      {children}
    </h2>
  );
}

export function Heading3(
  { children, class: className, ...rest }: JSX.HTMLAttributes<
    HTMLHeadingElement
  >,
) {
  return (
    <h3
      class={`mt-5 mb-2 text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl ${
        className ?? ""
      }`}
      {...rest}
    >
      {children}
    </h3>
  );
}

export function Heading4(
  { children, class: className, ...rest }: JSX.HTMLAttributes<
    HTMLHeadingElement
  >,
) {
  return (
    <h4
      class={`mt-4 mb-2 text-lg font-semibold leading-tight tracking-tight text-gray-900 ${
        className ?? ""
      }`}
      {...rest}
    >
      {children}
    </h4>
  );
}
