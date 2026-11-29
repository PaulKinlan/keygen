import type { JSX } from "preact";
import type {
  EcAlgorithmConfig,
  NamedCurve,
} from "../../types/AlgorithmComponentProps.ts";
import type { AlgorithmConfigComponentProps } from "../../types/AlgorithmConfigComponentProps.ts";
import { Label } from "../components/general/Label.tsx";

export function EcKeyGenParams(
  { state, setState }: AlgorithmConfigComponentProps,
): JSX.Element {
  const config = state.config as EcAlgorithmConfig;

  const curveChange = (event: JSX.TargetedEvent<HTMLSelectElement>) => {
    const namedCurve = event.currentTarget.value as NamedCurve;
    setState({
      ...state,
      config: { ...config, namedCurve },
    });
  };

  return (
    <fieldset class="space-y-3">
      <legend class="sr-only">Elliptic Curve Parameters</legend>
      <div>
        <Label for="ec-named-curve">Named Curve</Label>
        <select
          id="ec-named-curve"
          name="namedCurve"
          class="bg-white border border-gray-400 text-gray-900 text-base rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 block w-full p-2.5"
          onChange={curveChange}
          value={config.namedCurve}
        >
          <option value="P-256">P-256</option>
          <option value="P-384">P-384</option>
          <option value="P-521">P-521</option>
        </select>
      </div>
    </fieldset>
  );
}
