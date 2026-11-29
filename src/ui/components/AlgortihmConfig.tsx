import type { JSX } from "preact";
import type {
  KeyGenState,
  SetKeyGenState,
} from "../../types/AlgorithmComponentProps.ts";
import { configControl } from "../defaults.ts";
import { Heading2 } from "./general/Headings.tsx";

interface Props {
  configState: KeyGenState;
  setConfigState: SetKeyGenState;
}

export default function AlgortihmConfig(
  { configState, setConfigState }: Props,
): JSX.Element {
  const ConfigPanel = configControl[configState.config.name];

  return (
    <section class="section">
      <Heading2>Config</Heading2>
      {ConfigPanel
        ? (
          <ConfigPanel
            name={configState.config.name}
            state={configState}
            setState={setConfigState}
          />
        )
        : null}
    </section>
  );
}
