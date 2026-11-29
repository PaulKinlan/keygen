import type { JSX } from "preact";
import type { UsageControlProps } from "../../defaults.ts";
import { Heading4 } from "../general/Headings.tsx";

export function WrapKey({ configState }: UsageControlProps): JSX.Element {
  return (
    <div class="card">
      <Heading4>Wrap Key</Heading4>
      <p class="muted">
        This {configState.config.name}{" "}
        key is authorized for wrapping another CryptoKey via{" "}
        <code>SubtleCrypto.wrapKey()</code>.
      </p>
    </div>
  );
}
