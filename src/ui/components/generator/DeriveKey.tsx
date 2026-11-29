import type { JSX } from "preact";
import type { UsageControlProps } from "../../defaults.ts";
import { Heading4 } from "../general/Headings.tsx";

export function DeriveKey({ configState }: UsageControlProps): JSX.Element {
  return (
    <div class="card">
      <Heading4>Derive Key</Heading4>
      <p class="muted">
        This {configState.config.name}{" "}
        key is authorized for deriving symmetric keys via{" "}
        <code>SubtleCrypto.deriveKey()</code>.
      </p>
    </div>
  );
}
