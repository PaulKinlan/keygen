import type { JSX } from "preact";
import type { UsageControlProps } from "../../defaults.ts";
import { Heading4 } from "../general/Headings.tsx";

export function DeriveBits({ configState }: UsageControlProps): JSX.Element {
  return (
    <div class="card">
      <Heading4>Derive Bits</Heading4>
      <p class="muted">
        This {configState.config.name}{" "}
        key is authorized for deriving raw bits with a peer public key via{" "}
        <code>SubtleCrypto.deriveBits()</code>.
      </p>
    </div>
  );
}
