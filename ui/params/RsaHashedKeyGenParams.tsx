import type { JSX } from "preact";
import type {
  RsaAlgorithmConfig,
  RsaHashAlgorithm,
  RsaModulusLength,
} from "../../types/AlgorithmComponentProps.ts";
import type { AlgorithmConfigComponentProps } from "../../types/AlgorithmConfigComponentProps.ts";
import {
  decodePublicExponent,
  encodePublicExponent,
} from "../../utils/exportKey.ts";
import { Input } from "../components/general/Input.tsx";
import { Label } from "../components/general/Label.tsx";

export function RsaHashedKeyGenParams(
  { state, setState }: AlgorithmConfigComponentProps,
): JSX.Element {
  const config = state.config as RsaAlgorithmConfig;

  const modulusLengthChange = (
    event: JSX.TargetedEvent<HTMLSelectElement>,
  ) => {
    const modulusLength = Number.parseInt(
      event.currentTarget.value,
      10,
    ) as RsaModulusLength;
    setState({
      ...state,
      config: { ...config, modulusLength },
    });
  };

  const hashChange = (event: JSX.TargetedEvent<HTMLSelectElement>) => {
    const hash = event.currentTarget.value as RsaHashAlgorithm;
    setState({
      ...state,
      config: { ...config, hash },
    });
  };

  const exponentChange = (event: JSX.TargetedEvent<HTMLInputElement>) => {
    const value = Number.parseInt(event.currentTarget.value, 10);
    if (!Number.isInteger(value) || value < 3) {
      return;
    }
    setState({
      ...state,
      config: {
        ...config,
        publicExponent: encodePublicExponent(value),
      },
    });
  };

  const publicExponentAsNumber = decodePublicExponent(config.publicExponent);

  return (
    <fieldset class="space-y-4">
      <legend class="sr-only">RSA Parameters</legend>
      <div>
        <Label for="rsa-public-exponent">Public Exponent</Label>
        <Input
          id="rsa-public-exponent"
          name="publicExponent"
          onInput={exponentChange}
          type="number"
          min="3"
          value={publicExponentAsNumber}
        />
      </div>
      <div>
        <Label for="rsa-modulus-length">Modulus Length (bits)</Label>
        <select
          id="rsa-modulus-length"
          class="bg-white border border-gray-400 text-gray-900 text-base rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 block w-full p-2.5"
          name="modulusLength"
          onChange={modulusLengthChange}
          value={String(config.modulusLength)}
        >
          <option value="2048">2048</option>
          <option value="4096">4096</option>
        </select>
      </div>
      <div>
        <Label for="rsa-hash">Hash Method</Label>
        <select
          id="rsa-hash"
          class="bg-white border border-gray-400 text-gray-900 text-base rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 block w-full p-2.5"
          name="hash"
          onChange={hashChange}
          value={config.hash}
        >
          <option value="SHA-256">SHA-256</option>
          <option value="SHA-384">SHA-384</option>
          <option value="SHA-512">SHA-512</option>
        </select>
      </div>
    </fieldset>
  );
}
