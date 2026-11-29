import type { JSX } from "preact";

type HeadingProps = JSX.HTMLAttributes<HTMLHeadingElement>;

function cx(base: string, extra: unknown): string {
  return typeof extra === "string" && extra.length > 0
    ? `${base} ${extra}`
    : base;
}

export function Heading1({ children, class: className, ...rest }: HeadingProps) {
  return (
    <h1 {...rest} class={cx("heading heading-1", className)}>
      {children}
    </h1>
  );
}

export function Heading2({ children, class: className, ...rest }: HeadingProps) {
  return (
    <h2 {...rest} class={cx("heading heading-2", className)}>
      {children}
    </h2>
  );
}

export function Heading3({ children, class: className, ...rest }: HeadingProps) {
  return (
    <h3 {...rest} class={cx("heading heading-3", className)}>
      {children}
    </h3>
  );
}

export function Heading4({ children, class: className, ...rest }: HeadingProps) {
  return (
    <h4 {...rest} class={cx("heading heading-4", className)}>
      {children}
    </h4>
  );
}
