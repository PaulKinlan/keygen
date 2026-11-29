import type { JSX } from "preact";
import { useEffect, useState } from "preact/hooks";
import type {
  KeyGenState,
  SetKeyGenState,
} from "../../types/AlgorithmComponentProps.ts";
import { isCryptoKeyPair } from "../../utils/cryptoOps.ts";
import AlgorithmUsage from "./AlgorithmUsage.tsx";
import { Heading3 } from "./general/Headings.tsx";
import { CryptoKey as CryptoKeyView } from "./key/index.ts";

interface Props {
  configState: KeyGenState;
  setConfigState: SetKeyGenState;
}

export default function AlgorithmOutput(
  { configState, setConfigState }: Props,
): JSX.Element {
  const [keyState, setKeyState] = useState<
    CryptoKey | CryptoKeyPair | null
  >(null);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setGenError(null);

    if (configState.usage.length === 0) {
      setKeyState(null);
      setGenError("Select at least one key usage to generate a key.");
      return;
    }

    globalThis.crypto.subtle.generateKey(
      configState.config,
      true,
      configState.usage,
    )
      .then((key) => {
        if (!cancelled) {
          setKeyState(key);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setKeyState(null);
          setGenError(
            err instanceof Error ? err.message : "Failed to generate key.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [configState]);

  if (genError) {
    return (
      <div
        role="alert"
        class="alert"
      >
        {genError}
      </div>
    );
  }

  if (keyState == null) {
    return (
      <p class="section muted" aria-live="polite">
        Generating key...
      </p>
    );
  }

  if (isCryptoKeyPair(keyState)) {
    return (
      <section class="section stack">
        <Heading3>Public Key</Heading3>
        {keyState.publicKey.extractable
          ? <CryptoKeyView keyState={keyState.publicKey} />
          : <p class="muted">Public key is not extractable.</p>}
        <Heading3>Private Key</Heading3>
        {keyState.privateKey.extractable
          ? <CryptoKeyView keyState={keyState.privateKey} />
          : (
            <p class="muted">
              Private key is not extractable.
            </p>
          )}
        <AlgorithmUsage
          configState={configState}
          setConfigState={setConfigState}
          keyState={keyState}
        />
      </section>
    );
  }

  return (
    <section class="section stack">
      <CryptoKeyView keyState={keyState} />
      <AlgorithmUsage
        configState={configState}
        setConfigState={setConfigState}
        keyState={keyState}
      />
    </section>
  );
}
