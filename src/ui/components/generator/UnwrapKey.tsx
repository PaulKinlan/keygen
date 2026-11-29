import type { JSX } from "preact";
import type { UsageControlProps } from "../../defaults.ts";
import { Heading4 } from "../general/Headings.tsx";

export function UnwrapKey({ configState }: UsageControlProps): JSX.Element {
  return (
    <div class="card">
      <Heading4>Unwrap Key</Heading4>
      <p class="muted">
        This {configState.config.name}{" "}
        key is authorized for unwrapping wrapped keys via{" "}
        <code>SubtleCrypto.unwrapKey()</code>.
      </p>
    </div>
  );
}
