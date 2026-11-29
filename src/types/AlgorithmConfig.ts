import type { JSX } from "preact";
import type { AlgorithmConfigComponentProps } from "./AlgorithmConfigComponentProps.ts";

export type AlgorithmConfig = Record<
  string,
  (props: AlgorithmConfigComponentProps) => JSX.Element
>;
