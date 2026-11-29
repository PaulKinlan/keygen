import type { JSX } from "preact";
import { useState } from "preact/hooks";
import {
  resolveKeyForUsage,
  resolveSignVerifyAlgorithm,
} from "../../../utils/cryptoOps.ts";
import { decode } from "../../../utils/exportKey.ts";
import type { UsageControlProps } from "../../defaults.ts";
import Button from "../general/Button.tsx";
import { Heading4 } from "../general/Headings.tsx";
import { Label } from "../general/Label.tsx";

export function Verify(
  { configState, keyState }: UsageControlProps,
): JSX.Element {
  const [signatureHex, setSignatureHex] = useState("");
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const verifyMessage = async () => {
    setError(null);
    setVerified(null);
    try {
      const verifyKey = resolveKeyForUsage(keyState, "verify");
      const algorithm = resolveSignVerifyAlgorithm(configState.config);
      const encodedMessage = new TextEncoder().encode(message);
      const encodedSignature = decode(signatureHex);
      if (encodedSignature.length === 0) {
        setError("Enter a hexadecimal signature to verify.");
        return;
      }
      const isValid = await globalThis.crypto.subtle.verify(
        algorithm,
        verifyKey,
        encodedSignature,
        encodedMessage,
      );
      setVerified(isValid);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to verify signature.",
      );
    }
  };

  return (
    <div class="p-4 rounded-lg border border-gray-300 bg-white space-y-3">
      <Heading4 class="mt-0">Verify</Heading4>
      <p class="text-sm text-gray-700">
        Verify a hex signature against a message using the generated{" "}
        {configState.config.name} key.
      </p>
      <div>
        <Label for="verify-signature">Signature (Hex)</Label>
        <textarea
          id="verify-signature"
          name="signature"
          rows={3}
          class="w-full p-2.5 text-xs font-mono border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          placeholder="Paste hex signature"
          value={signatureHex}
          onInput={(e) => setSignatureHex(e.currentTarget.value)}
        />
      </div>
      <div>
        <Label for="verify-message">Message to verify</Label>
        <textarea
          id="verify-message"
          name="message"
          rows={3}
          class="w-full p-2.5 text-sm border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          placeholder="Enter original message"
          value={message}
          onInput={(e) => setMessage(e.currentTarget.value)}
        />
      </div>
      <Button
        onClick={verifyMessage}
        class="bg-blue-700 text-white border-blue-700 hover:bg-blue-800 active:bg-blue-900"
      >
        Verify
      </Button>
      {error
        ? (
          <p role="alert" class="text-sm text-red-700">
            {error}
          </p>
        )
        : null}
      <div aria-live="polite">
        {verified === true
          ? (
            <p class="text-sm font-medium text-green-800">
              Valid: Signature verified.
            </p>
          )
          : verified === false
          ? (
            <p class="text-sm font-medium text-red-800">
              Invalid: Signature not valid.
            </p>
          )
          : null}
      </div>
    </div>
  );
}
