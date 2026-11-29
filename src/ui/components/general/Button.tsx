import type { JSX } from "preact";

export interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

export default function Button(
  { variant = "secondary", class: className, type, ...rest }: ButtonProps,
) {
  const classes = ["btn", `btn-${variant}`];
  if (typeof className === "string" && className) {
    classes.push(className);
  }

  return <button {...rest} type={type ?? "button"} class={classes.join(" ")} />;
}
