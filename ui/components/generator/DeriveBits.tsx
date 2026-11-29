import type { JSX } from "preact";
import type { UsageControlProps } from "../../defaults.ts";
import { Heading4 } from "../general/Headings.tsx";

export function DeriveBits({ configState }: UsageControlProps): JSX.Element {
  return (
    <div class="p-4 rounded-lg border border-gray-300 bg-white">
      <Heading4 class="mt-0">Derive Bits</Heading4>
      <p class="text-sm text-gray-700">
        This {configState.config.name}{" "}
        key is authorized for deriving raw bits with a peer public key via{" "}
        <code>SubtleCrypto.deriveBits()</code>.
      </p>
    </div>
  );
}
