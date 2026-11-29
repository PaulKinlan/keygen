import type { JSX } from "preact";
import type {
  AesAlgorithmConfig,
  AesKeyLength,
} from "../../types/AlgorithmComponentProps.ts";
import type { AlgorithmConfigComponentProps } from "../../types/AlgorithmConfigComponentProps.ts";
import { Label } from "../components/general/Label.tsx";

export function AESKeyGenParams(
  { state, setState }: AlgorithmConfigComponentProps,
): JSX.Element {
  const config = state.config as AesAlgorithmConfig;

  const lengthChange = (event: JSX.TargetedEvent<HTMLSelectElement>) => {
    const parsed = Number.parseInt(
      event.currentTarget.value,
      10,
    ) as AesKeyLength;
    setState({
      ...state,
      config: { ...config, length: parsed },
    });
  };

  return (
    <fieldset class="stack">
      <legend class="sr-only">AES Parameters</legend>
      <div>
        <Label for="aes-length">Key Length (bits)</Label>
        <select
          id="aes-length"
          name="length"
          class="control"
          onChange={lengthChange}
          value={String(config.length)}
        >
          <option value="128">128</option>
          <option value="192">192</option>
          <option value="256">256</option>
        </select>
      </div>
    </fieldset>
  );
}
