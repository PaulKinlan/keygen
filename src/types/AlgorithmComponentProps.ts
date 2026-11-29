import type { Dispatch, StateUpdater } from "preact/hooks";

/** Supported Web Crypto key generation algorithm names. */
export type AlgorithmName =
  | "HMAC"
  | "ECDSA"
  | "ECDH"
  | "AES-CBC"
  | "AES-CTR"
  | "AES-GCM"
  | "AES-KW"
  | "RSA-OAEP"
  | "RSA-PSS"
  | "RSASSA-PKCS1-v1_5";

export type HashAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";
export type RsaHashAlgorithm = "SHA-256" | "SHA-384" | "SHA-512";
export type NamedCurve = "P-256" | "P-384" | "P-521";
export type AesKeyLength = 128 | 192 | 256;
export type RsaModulusLength = 2048 | 4096;

export interface HmacAlgorithmConfig {
  name: "HMAC";
  hash: HashAlgorithm;
  length?: number;
}

export interface EcAlgorithmConfig {
  name: "ECDSA" | "ECDH";
  namedCurve: NamedCurve;
}

export interface AesAlgorithmConfig {
  name: "AES-CBC" | "AES-CTR" | "AES-GCM" | "AES-KW";
  length: AesKeyLength;
}

export interface RsaAlgorithmConfig {
  name: "RSA-OAEP" | "RSA-PSS" | "RSASSA-PKCS1-v1_5";
  hash: RsaHashAlgorithm;
  modulusLength: RsaModulusLength;
  publicExponent: Uint8Array<ArrayBuffer>;
}

export type AlgorithmParams =
  | HmacAlgorithmConfig
  | EcAlgorithmConfig
  | AesAlgorithmConfig
  | RsaAlgorithmConfig;

export interface KeyGenState {
  config: AlgorithmParams;
  usage: KeyUsage[];
}

export type AlgorithmComponentProps = {
  algorithm?: AlgorithmName;
};

export type SetKeyGenState = Dispatch<StateUpdater<KeyGenState>>;
