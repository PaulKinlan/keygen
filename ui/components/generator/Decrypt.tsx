import type { JSX } from "preact";
import { useState } from "preact/hooks";
import {
  getIvByteLength,
  resolveEncryptDecryptAlgorithm,
  resolveKeyForUsage,
} from "../../../utils/cryptoOps.ts";
import { decode } from "../../../utils/exportKey.ts";
import type { UsageControlProps } from "../../defaults.ts";
import Button from "../general/Button.tsx";
import { Heading4 } from "../general/Headings.tsx";
import { Label } from "../general/Label.tsx";

export function Decrypt(
  { configState, keyState }: UsageControlProps,
): JSX.Element {
  const [ciphertext, setCiphertext] = useState("");
  const [plaintext, setPlaintext] = useState("");
  const [error, setError] = useState<string | null>(null);

  const decryptMessage = async () => {
    setError(null);
    setPlaintext("");
    try {
      const key = resolveKeyForUsage(keyState, "decrypt");
      const ivLength = getIvByteLength(configState.config);
      let iv = new Uint8Array(new ArrayBuffer(0));
      let cipherBytes: Uint8Array<ArrayBuffer>;

      if (ivLength > 0) {
        const parts = ciphertext.trim().split(":");
        if (parts.length !== 2) {
          setError("Expected format '<ivHex>:<ciphertextHex>'.");
          return;
        }
        iv = decode(parts[0]);
        if (iv.length !== ivLength) {
          setError(`Expected ${ivLength}-byte IV in hex.`);
          return;
        }
        cipherBytes = decode(parts[1]);
      } else {
        cipherBytes = decode(ciphertext);
      }

      const algorithm = resolveEncryptDecryptAlgorithm(configState.config, iv);
      const decrypted = await globalThis.crypto.subtle.decrypt(
        algorithm,
        key,
        cipherBytes,
      );
      setPlaintext(new TextDecoder().decode(decrypted));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Decryption failed.");
    }
  };

  return (
    <div class="p-4 rounded-lg border border-gray-300 bg-white space-y-3">
      <Heading4 class="mt-0">Decrypt</Heading4>
      <p class="text-sm text-gray-700">
        Decrypt hex output produced by Encrypt for {configState.config.name}.
      </p>
      <div>
        <Label for="decrypt-input">
          Ciphertext ({getIvByteLength(configState.config) > 0
            ? "IV:Ciphertext Hex"
            : "Hex"})
        </Label>
        <textarea
          id="decrypt-input"
          rows={3}
          class="w-full p-2.5 text-xs font-mono border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          placeholder="Paste encrypted output"
          value={ciphertext}
          onInput={(e) => setCiphertext(e.currentTarget.value)}
        />
      </div>
      <Button
        onClick={decryptMessage}
        class="bg-blue-700 text-white border-blue-700 hover:bg-blue-800 active:bg-blue-900"
      >
        Decrypt
      </Button>
      {error
        ? (
          <p role="alert" class="text-sm text-red-700">
            {error}
          </p>
        )
        : null}
      <div>
        <Label for="decrypt-output">Decrypted Plaintext</Label>
        <textarea
          id="decrypt-output"
          readOnly
          rows={3}
          class="w-full p-2.5 text-sm bg-gray-100 border border-gray-300 rounded-lg"
          placeholder="Decrypted text will appear here"
          value={plaintext}
        />
      </div>
    </div>
  );
}
