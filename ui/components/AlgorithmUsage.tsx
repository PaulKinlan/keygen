import type { JSX } from "preact";
import type {
  KeyGenState,
  SetKeyGenState,
} from "../../types/AlgorithmComponentProps.ts";
import { defaultConfigUsage, usageControls } from "../defaults.ts";
import Checkbox from "./general/Checkbox.tsx";
import { Heading3 } from "./general/Headings.tsx";

interface Props {
  configState: KeyGenState;
  setConfigState: SetKeyGenState;
  keyState: CryptoKey | CryptoKeyPair;
}

export default function AlgorithmUsage(
  { configState, setConfigState, keyState }: Props,
): JSX.Element {
  const availableUsages = defaultConfigUsage[configState.config.name] ?? [];

  const usageChange = (event: JSX.TargetedEvent<HTMLInputElement>) => {
    const value = event.currentTarget.value as KeyUsage;
    const checked = event.currentTarget.checked;
    const nextUsage = checked
      ? Array.from(new Set([...configState.usage, value]))
      : configState.usage.filter((item) => item !== value);

    setConfigState({
      ...configState,
      usage: nextUsage,
    });
  };

  return (
    <div class="mt-6">
      <Heading3>Usage</Heading3>
      <fieldset class="p-3 border border-gray-300 rounded-lg bg-white">
        <legend class="px-1 text-sm font-medium text-gray-700">
          Allowed key usages
        </legend>
        {availableUsages.map((usage) => (
          <Checkbox
            key={usage}
            name="usage"
            id={`usage-${usage}`}
            value={usage}
            checked={configState.usage.includes(usage)}
            onChange={usageChange}
          >
            {usage}
          </Checkbox>
        ))}
      </fieldset>
      <div class="space-y-6 mt-4">
        {configState.usage.map((usage) => {
          const Control = usageControls[usage];
          if (!Control) {
            return null;
          }
          return (
            <Control
              key={usage}
              configState={configState}
              keyState={keyState}
            />
          );
        })}
      </div>
    </div>
  );
}
