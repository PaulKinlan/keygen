import type { AlgorithmParams } from "../types/AlgorithmComponentProps.ts";

/** Type guard distinguishing a Web Crypto CryptoKeyPair from a single CryptoKey. */
export function isCryptoKeyPair(
  value: CryptoKey | CryptoKeyPair,
): value is CryptoKeyPair {
  return "publicKey" in value && "privateKey" in value;
}

/** Picks the appropriate CryptoKey for a given cryptographic operation. */
export function resolveKeyForUsage(
  keyState: CryptoKey | CryptoKeyPair,
  usage: "sign" | "verify" | "encrypt" | "decrypt",
): CryptoKey {
  if (!isCryptoKeyPair(keyState)) {
    return keyState;
  }
  return usage === "sign" || usage === "decrypt"
    ? keyState.privateKey
    : keyState.publicKey;
}

/** Resolves Web Crypto SubtleCrypto.sign/verify algorithm params for the key config. */
export function resolveSignVerifyAlgorithm(
  config: AlgorithmParams,
): AlgorithmIdentifier | RsaPssParams | EcdsaParams {
  switch (config.name) {
    case "HMAC":
      return { name: "HMAC" };
    case "ECDSA":
      return {
        name: "ECDSA",
        hash: config.namedCurve === "P-521"
          ? "SHA-512"
          : config.namedCurve === "P-384"
          ? "SHA-384"
          : "SHA-256",
      };
    case "RSA-PSS":
      return { name: "RSA-PSS", saltLength: 32 };
    case "RSASSA-PKCS1-v1_5":
      return { name: "RSASSA-PKCS1-v1_5" };
    default:
      throw new Error(`Algorithm ${config.name} does not support sign/verify.`);
  }
}

/** Returns required IV byte length for symmetric encryption algorithms, or 0 for RSA-OAEP. */
export function getIvByteLength(config: AlgorithmParams): number {
  switch (config.name) {
    case "AES-GCM":
      return 12;
    case "AES-CBC":
    case "AES-CTR":
      return 16;
    case "RSA-OAEP":
      return 0;
    default:
      throw new Error(
        `Algorithm ${config.name} does not support encrypt/decrypt.`,
      );
  }
}

/** Builds Web Crypto SubtleCrypto.encrypt/decrypt algorithm params. */
export function resolveEncryptDecryptAlgorithm(
  config: AlgorithmParams,
  iv: Uint8Array<ArrayBuffer>,
): AesGcmParams | AesCbcParams | AesCtrParams | RsaOaepParams {
  switch (config.name) {
    case "AES-GCM":
      return { name: "AES-GCM", iv };
    case "AES-CBC":
      return { name: "AES-CBC", iv };
    case "AES-CTR":
      return { name: "AES-CTR", counter: iv, length: 64 };
    case "RSA-OAEP":
      return { name: "RSA-OAEP" };
    default:
      throw new Error(
        `Algorithm ${config.name} does not support encrypt/decrypt.`,
      );
  }
}
