import type { JSX } from "preact";
import { useEffect, useState } from "preact/hooks";
import { exportKey } from "../../../utils/exportKey.ts";
import { exportTypes } from "../../defaults.ts";
import Button from "../general/Button.tsx";
import { Heading4 } from "../general/Headings.tsx";

interface Props {
  keyState: CryptoKey;
}

function resolveExportFormat(keyState: CryptoKey): KeyFormat {
  const spec = exportTypes[keyState.algorithm.name];
  if (!spec) {
    return keyState.type === "public"
      ? "spki"
      : keyState.type === "private"
      ? "pkcs8"
      : "raw";
  }
  if (keyState.type === "public" && "public" in spec) {
    return spec.public;
  }
  if (keyState.type === "private" && "private" in spec) {
    return spec.private;
  }
  if ("secret" in spec) {
    return spec.secret;
  }
  return "raw";
}

export function CryptoKey({ keyState }: Props): JSX.Element {
  const [formattedKey, setFormattedKey] = useState<string>("");
  const [exportError, setExportError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    setExportError(null);
    setCopied(false);

    const format = resolveExportFormat(keyState);
    if (format === "jwk") {
      setExportError("JWK formatting is not enabled.");
      return;
    }

    globalThis.crypto.subtle.exportKey(format, keyState)
      .then((exportedKey) => {
        if (!cancelled) {
          const label =
            keyState.type === "public" || keyState.type === "private"
              ? keyState.type
              : "secret";
          setFormattedKey(exportKey(new Uint8Array(exportedKey), label));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFormattedKey("");
          setExportError(
            err instanceof Error ? err.message : "Unable to export key.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [keyState]);

  const copyKey = async () => {
    if (!formattedKey || !globalThis.navigator?.clipboard) {
      return;
    }
    try {
      await globalThis.navigator.clipboard.writeText(formattedKey);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div class="p-4 rounded-lg border border-gray-300 bg-white">
      <div class="flex items-center justify-between gap-4 mb-2">
        <Heading4 class="mt-0 mb-0">
          {keyState.type === "public"
            ? "Exported Public Key (SPKI PEM)"
            : keyState.type === "private"
            ? "Exported Private Key (PKCS#8 PEM)"
            : "Exported Secret Key (Hex)"}
        </Heading4>
        <Button onClick={copyKey} disabled={!formattedKey}>
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      {exportError
        ? (
          <p role="alert" class="text-sm text-red-700">
            {exportError}
          </p>
        )
        : (
          <pre
            tabIndex={0}
            class="overflow-x-auto p-3 rounded bg-gray-100 text-xs font-mono text-gray-900 select-all"
          >
            <code>{formattedKey}</code>
          </pre>
        )}
      <span class="sr-only" aria-live="polite">
        {copied ? "Key copied to clipboard." : ""}
      </span>
    </div>
  );
}
