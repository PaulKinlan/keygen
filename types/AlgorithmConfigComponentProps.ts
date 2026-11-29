import type { KeyGenState, SetKeyGenState } from "./AlgorithmComponentProps.ts";

export type AlgorithmConfigComponentProps = {
  name: string;
  state: KeyGenState;
  setState: SetKeyGenState;
};
