import type { JSX } from "preact";
import { useState } from "preact/hooks";
import {
  resolveKeyForUsage,
  resolveSignVerifyAlgorithm,
} from "../../../utils/cryptoOps.ts";
import { encode } from "../../../utils/exportKey.ts";
import type { UsageControlProps } from "../../defaults.ts";
import Button from "../general/Button.tsx";
import { Heading4 } from "../general/Headings.tsx";
import { Label } from "../general/Label.tsx";

export function Sign(
  { configState, keyState }: UsageControlProps,
): JSX.Element {
  const [message, setMessage] = useState("");
  const [signature, setSignature] = useState("");
  const [error, setError] = useState<string | null>(null);

  const signMessage = async () => {
    setError(null);
    try {
      const signingKey = resolveKeyForUsage(keyState, "sign");
      const algorithm = resolveSignVerifyAlgorithm(configState.config);
      const encodedMessage = new TextEncoder().encode(message);
      const sigBuffer = await globalThis.crypto.subtle.sign(
        algorithm,
        signingKey,
        encodedMessage,
      );
      setSignature(encode(new Uint8Array(sigBuffer)));
    } catch (err) {
      setSignature("");
      setError(err instanceof Error ? err.message : "Failed to sign message.");
    }
  };

  return (
    <div class="p-4 rounded-lg border border-gray-300 bg-white space-y-3">
      <Heading4 class="mt-0">Sign</Heading4>
      <p class="text-sm text-gray-700">
        Sign a message using the generated {configState.config.name} key.
      </p>
      <div>
        <Label for="sign-message">Message to sign</Label>
        <textarea
          id="sign-message"
          name="message"
          rows={3}
          class="w-full p-2.5 text-sm border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          placeholder="Enter message to sign"
          value={message}
          onInput={(e) => setMessage(e.currentTarget.value)}
        />
      </div>
      <Button
        onClick={signMessage}
        class="bg-blue-700 text-white border-blue-700 hover:bg-blue-800 active:bg-blue-900"
      >
        Sign
      </Button>
      {error
        ? (
          <p role="alert" class="text-sm text-red-700">
            {error}
          </p>
        )
        : null}
      <div>
        <Label for="sign-output">Signature (Hex)</Label>
        <textarea
          id="sign-output"
          readOnly
          rows={3}
          class="w-full p-2.5 text-xs font-mono bg-gray-100 border border-gray-300 rounded-lg"
          placeholder="Signature output will appear here"
          value={signature}
        />
      </div>
    </div>
  );
}
