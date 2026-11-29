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
    <div class="section">
      <Heading3>Usage</Heading3>
      <fieldset class="usage-fieldset">
        <legend class="usage-legend">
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
      <div class="usage-controls">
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
