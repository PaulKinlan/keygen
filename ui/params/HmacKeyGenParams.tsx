import type { JSX } from "preact";
import type {
  HashAlgorithm,
  HmacAlgorithmConfig,
} from "../../types/AlgorithmComponentProps.ts";
import type { AlgorithmConfigComponentProps } from "../../types/AlgorithmConfigComponentProps.ts";
import { Label } from "../components/general/Label.tsx";
import { Input } from "../components/general/Input.tsx";

export function HmacKeyGenParams(
  { state, setState }: AlgorithmConfigComponentProps,
): JSX.Element {
  const config = state.config as HmacAlgorithmConfig;

  const hashChange = (event: JSX.TargetedEvent<HTMLSelectElement>) => {
    const hash = event.currentTarget.value as HashAlgorithm;
    setState({
      ...state,
      config: { ...config, hash },
    });
  };

  const lengthChange = (event: JSX.TargetedEvent<HTMLInputElement>) => {
    const raw = event.currentTarget.value.trim();
    if (raw === "") {
      const { length: _removed, ...rest } = config;
      setState({
        ...state,
        config: rest,
      });
      return;
    }

    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      setState({
        ...state,
        config: { ...config, length: parsed },
      });
    }
  };

  return (
    <fieldset class="space-y-4">
      <legend class="sr-only">HMAC Parameters</legend>
      <div>
        <Label for="hmac-hash">Hash Method</Label>
        <select
          id="hmac-hash"
          name="hash"
          class="bg-white border border-gray-400 text-gray-900 text-base rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 block w-full p-2.5"
          onChange={hashChange}
          value={config.hash}
        >
          <option value="SHA-1">SHA-1</option>
          <option value="SHA-256">SHA-256</option>
          <option value="SHA-384">SHA-384</option>
          <option value="SHA-512">SHA-512</option>
        </select>
      </div>
      <div>
        <Label for="hmac-length">Length in bits (optional)</Label>
        <Input
          id="hmac-length"
          name="length"
          type="number"
          min="8"
          step="8"
          placeholder="Default hash block size"
          onInput={lengthChange}
          value={config.length ?? ""}
        />
      </div>
    </fieldset>
  );
}
