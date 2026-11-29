import type { JSX } from "preact";
import { useState } from "preact/hooks";
import {
  getIvByteLength,
  resolveEncryptDecryptAlgorithm,
  resolveKeyForUsage,
} from "../../../utils/cryptoOps.ts";
import { encode } from "../../../utils/exportKey.ts";
import type { UsageControlProps } from "../../defaults.ts";
import Button from "../general/Button.tsx";
import { Heading4 } from "../general/Headings.tsx";
import { Label } from "../general/Label.tsx";

export function Encrypt(
  { configState, keyState }: UsageControlProps,
): JSX.Element {
  const [plaintext, setPlaintext] = useState("");
  const [ciphertext, setCiphertext] = useState("");
  const [error, setError] = useState<string | null>(null);

  const encryptMessage = async () => {
    setError(null);
    try {
      const key = resolveKeyForUsage(keyState, "encrypt");
      const ivLength = getIvByteLength(configState.config);
      const iv = new Uint8Array(new ArrayBuffer(ivLength));
      if (ivLength > 0) {
        globalThis.crypto.getRandomValues(iv);
      }
      const algorithm = resolveEncryptDecryptAlgorithm(configState.config, iv);
      const data = new TextEncoder().encode(plaintext);
      const encrypted = await globalThis.crypto.subtle.encrypt(
        algorithm,
        key,
        data,
      );
      const cipherHex = encode(new Uint8Array(encrypted));
      setCiphertext(ivLength > 0 ? `${encode(iv)}:${cipherHex}` : cipherHex);
    } catch (err) {
      setCiphertext("");
      setError(err instanceof Error ? err.message : "Encryption failed.");
    }
  };

  return (
    <div class="p-4 rounded-lg border border-gray-300 bg-white space-y-3">
      <Heading4 class="mt-0">Encrypt</Heading4>
      <p class="text-sm text-gray-700">
        Encrypt text with the generated {configState.config.name} key.
      </p>
      <div>
        <Label for="encrypt-plaintext">Plaintext</Label>
        <textarea
          id="encrypt-plaintext"
          rows={3}
          class="w-full p-2.5 text-sm border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          placeholder="Enter text to encrypt"
          value={plaintext}
          onInput={(e) => setPlaintext(e.currentTarget.value)}
        />
      </div>
      <Button
        onClick={encryptMessage}
        class="bg-blue-700 text-white border-blue-700 hover:bg-blue-800 active:bg-blue-900"
      >
        Encrypt
      </Button>
      {error
        ? (
          <p role="alert" class="text-sm text-red-700">
            {error}
          </p>
        )
        : null}
      <div>
        <Label for="encrypt-output">
          Ciphertext ({getIvByteLength(configState.config) > 0
            ? "IV:Ciphertext Hex"
            : "Hex"})
        </Label>
        <textarea
          id="encrypt-output"
          readOnly
          rows={3}
          class="w-full p-2.5 text-xs font-mono bg-gray-100 border border-gray-300 rounded-lg"
          placeholder="Encrypted output will appear here"
          value={ciphertext}
        />
      </div>
    </div>
  );
}
