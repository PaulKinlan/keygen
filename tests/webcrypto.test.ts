import { describe, expect, it } from "vitest";
import type {
  AlgorithmName,
  AlgorithmParams,
} from "../src/types/AlgorithmComponentProps.ts";
import {
  createDefaultConfigState,
  defaultConfig,
  exportTypes,
} from "../src/ui/defaults.ts";
import {
  getIvByteLength,
  isCryptoKeyPair,
  resolveEncryptDecryptAlgorithm,
  resolveKeyForUsage,
  resolveSignVerifyAlgorithm,
} from "../src/utils/cryptoOps.ts";
import { decode, encode, exportKey } from "../src/utils/exportKey.ts";

const subtle = globalThis.crypto.subtle;
const ALGORITHMS = Object.keys(defaultConfig) as AlgorithmName[];

function pemToDer(pem: string): Uint8Array<ArrayBuffer> {
  const b64 = pem.split("\r\n").filter((l) => l && !l.startsWith("-----"))
    .join("");
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function importParams(config: AlgorithmParams): AlgorithmIdentifier {
  // generateKey params work as importKey params, minus RSA modulus/exponent.
  if ("modulusLength" in config) {
    return { name: config.name, hash: config.hash } as RsaHashedImportParams;
  }
  return config as AlgorithmIdentifier;
}

describe.each(ALGORITHMS)("%s", (alg) => {
  it("generates an extractable key and exports it in the UI format", async () => {
    const state = createDefaultConfigState(alg);
    const key = await subtle.generateKey(state.config, true, state.usage);
    const spec = exportTypes[alg];

    if (isCryptoKeyPair(key)) {
      if (!("public" in spec)) throw new Error("expected asymmetric spec");
      const pub = new Uint8Array(await subtle.exportKey(spec.public, key.publicKey));
      const priv = new Uint8Array(
        await subtle.exportKey(spec.private, key.privateKey),
      );
      const pubPem = exportKey(pub, "public");
      const privPem = exportKey(priv, "private");
      expect(pubPem).toMatch(/^-----BEGIN PUBLIC KEY-----\r\n/);
      expect(privPem).toMatch(/^-----BEGIN PRIVATE KEY-----\r\n/);
      expect(pemToDer(pubPem)).toEqual(pub);
      expect(pemToDer(privPem)).toEqual(priv);

      // The exported SPKI must re-import as a usable public key.
      const pubUsages = key.publicKey.usages;
      const reimported = await subtle.importKey(
        spec.public,
        pemToDer(pubPem),
        importParams(state.config),
        true,
        pubUsages,
      );
      expect(reimported.type).toBe("public");
    } else {
      if (!("secret" in spec)) throw new Error("expected secret spec");
      const raw = new Uint8Array(await subtle.exportKey(spec.secret, key));
      const hex = exportKey(raw, "secret");
      expect(hex).toMatch(/^[0-9a-f]+$/);
      expect(decode(hex)).toEqual(raw);
      if ("length" in state.config && state.config.length) {
        expect(raw.byteLength * 8).toBe(state.config.length);
      }
    }
  });

  it("supports every configured usage end-to-end", async () => {
    const state = createDefaultConfigState(alg);
    const key = await subtle.generateKey(state.config, true, state.usage);

    if (state.usage.includes("sign")) {
      const signAlg = resolveSignVerifyAlgorithm(state.config);
      const payload = new TextEncoder().encode("hello keygen");
      const sig = await subtle.sign(signAlg, resolveKeyForUsage(key, "sign"), payload);
      const verifyKey = resolveKeyForUsage(key, "verify");
      expect(await subtle.verify(signAlg, verifyKey, decode(encode(new Uint8Array(sig))), payload)).toBe(true);
      expect(
        await subtle.verify(signAlg, verifyKey, sig, new TextEncoder().encode("tampered")),
      ).toBe(false);
    }

    if (state.usage.includes("encrypt")) {
      const ivLen = getIvByteLength(state.config);
      const iv = new Uint8Array(new ArrayBuffer(ivLen));
      if (ivLen > 0) crypto.getRandomValues(iv);
      const encAlg = resolveEncryptDecryptAlgorithm(state.config, iv);
      const cipher = await subtle.encrypt(
        encAlg,
        resolveKeyForUsage(key, "encrypt"),
        new TextEncoder().encode("secret message"),
      );
      // Mirror the UI's "<ivHex>:<cipherHex>" round trip.
      const serialized = ivLen > 0
        ? `${encode(iv)}:${encode(new Uint8Array(cipher))}`
        : encode(new Uint8Array(cipher));
      const [ivHex, cipherHex] = ivLen > 0
        ? serialized.split(":")
        : ["", serialized];
      const plain = await subtle.decrypt(
        resolveEncryptDecryptAlgorithm(state.config, decode(ivHex)),
        resolveKeyForUsage(key, "decrypt"),
        decode(cipherHex),
      );
      expect(new TextDecoder().decode(plain)).toBe("secret message");
    }

    if (state.usage.includes("wrapKey")) {
      const wrapAlg: AlgorithmIdentifier | AesGcmParams | AesCbcParams | AesCtrParams =
        alg === "AES-KW"
          ? "AES-KW"
          : resolveEncryptDecryptAlgorithm(
            state.config,
            crypto.getRandomValues(
              new Uint8Array(new ArrayBuffer(getIvByteLength(state.config))),
            ),
          );
      const inner = await subtle.generateKey(
        { name: "AES-GCM", length: 128 },
        true,
        ["encrypt"],
      );
      const wrapping = isCryptoKeyPair(key) ? key.publicKey : key;
      const unwrapping = isCryptoKeyPair(key) ? key.privateKey : key;
      const wrapped = await subtle.wrapKey("raw", inner, wrapping, wrapAlg);
      const unwrapped = await subtle.unwrapKey(
        "raw",
        wrapped,
        unwrapping,
        wrapAlg,
        "AES-GCM",
        true,
        ["encrypt"],
      );
      expect(new Uint8Array(await subtle.exportKey("raw", unwrapped))).toEqual(
        new Uint8Array(await subtle.exportKey("raw", inner)),
      );
    }

    if (state.usage.includes("deriveBits")) {
      if (!isCryptoKeyPair(key)) throw new Error("ECDH should be a key pair");
      const peer = await subtle.generateKey(state.config, true, state.usage);
      if (!isCryptoKeyPair(peer)) throw new Error("ECDH should be a key pair");
      const a = await subtle.deriveBits(
        { name: "ECDH", public: peer.publicKey },
        key.privateKey,
        256,
      );
      const b = await subtle.deriveBits(
        { name: "ECDH", public: key.publicKey },
        peer.privateKey,
        256,
      );
      expect(encode(new Uint8Array(a))).toBe(encode(new Uint8Array(b)));
    }
  });
});

describe("configurable parameters", () => {
  it.each(["P-256", "P-384", "P-521"] as const)(
    "ECDSA %s signs with a matching hash",
    async (namedCurve) => {
      const config: AlgorithmParams = { name: "ECDSA", namedCurve };
      const key = await subtle.generateKey(config, true, ["sign", "verify"]);
      const signAlg = resolveSignVerifyAlgorithm(config);
      const data = new Uint8Array([1, 2, 3]);
      const sig = await subtle.sign(signAlg, resolveKeyForUsage(key, "sign"), data);
      expect(await subtle.verify(signAlg, resolveKeyForUsage(key, "verify"), sig, data)).toBe(true);
    },
  );

  it.each([128, 192, 256] as const)("AES-GCM %i-bit keys", async (length) => {
    const key = await subtle.generateKey({ name: "AES-GCM", length }, true, ["encrypt"]);
    if (isCryptoKeyPair(key)) throw new Error("unexpected pair");
    expect((await subtle.exportKey("raw", key)).byteLength).toBe(length / 8);
  });

  it.each(["SHA-1", "SHA-384", "SHA-512"] as const)("HMAC %s", async (hash) => {
    const key = await subtle.generateKey({ name: "HMAC", hash }, true, ["sign"]);
    if (isCryptoKeyPair(key)) throw new Error("unexpected pair");
    expect((await subtle.exportKey("raw", key)).byteLength).toBeGreaterThan(0);
  });
});

describe("cryptoOps guards", () => {
  it("rejects unsupported operation/algorithm combinations", () => {
    expect(() => resolveSignVerifyAlgorithm({ name: "AES-GCM", length: 256 }))
      .toThrow("does not support sign/verify");
    expect(() => getIvByteLength({ name: "HMAC", hash: "SHA-256" }))
      .toThrow("does not support encrypt/decrypt");
    expect(() =>
      resolveEncryptDecryptAlgorithm(
        { name: "ECDSA", namedCurve: "P-256" },
        new Uint8Array(new ArrayBuffer(0)),
      )
    ).toThrow("does not support encrypt/decrypt");
  });

  it("uses the right IV sizes", () => {
    expect(getIvByteLength({ name: "AES-GCM", length: 256 })).toBe(12);
    expect(getIvByteLength({ name: "AES-CBC", length: 256 })).toBe(16);
    expect(getIvByteLength({ name: "AES-CTR", length: 256 })).toBe(16);
    expect(getIvByteLength(defaultConfig["RSA-OAEP"])).toBe(0);
  });

  it("picks private keys for sign/decrypt and public keys for verify/encrypt", async () => {
    const pair = await subtle.generateKey(defaultConfig.ECDSA, false, ["sign", "verify"]);
    if (!isCryptoKeyPair(pair)) throw new Error("expected pair");
    expect(resolveKeyForUsage(pair, "sign")).toBe(pair.privateKey);
    expect(resolveKeyForUsage(pair, "decrypt")).toBe(pair.privateKey);
    expect(resolveKeyForUsage(pair, "verify")).toBe(pair.publicKey);
    expect(resolveKeyForUsage(pair, "encrypt")).toBe(pair.publicKey);
  });
});
