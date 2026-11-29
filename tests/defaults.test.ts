import { describe, expect, it } from "vitest";
import type { AlgorithmName } from "../src/types/AlgorithmComponentProps.ts";
import {
  configControl,
  createDefaultConfigState,
  defaultConfig,
  defaultConfigUsage,
  exportTypes,
  usageControls,
} from "../src/ui/defaults.ts";

const ALGORITHMS: AlgorithmName[] = [
  "HMAC",
  "ECDSA",
  "ECDH",
  "AES-CBC",
  "AES-CTR",
  "AES-GCM",
  "AES-KW",
  "RSA-OAEP",
  "RSA-PSS",
  "RSASSA-PKCS1-v1_5",
];

describe("algorithm defaults", () => {
  it("covers every supported Web Crypto algorithm", () => {
    expect(Object.keys(defaultConfig).sort()).toEqual([...ALGORITHMS].sort());
    for (const alg of ALGORITHMS) {
      expect(defaultConfig[alg].name).toBe(alg);
      expect(defaultConfigUsage[alg].length).toBeGreaterThan(0);
      expect(exportTypes[alg]).toBeDefined();
      expect(typeof configControl[alg]).toBe("function");
    }
  });

  it("has a UI control for every usage", () => {
    const usages = new Set(Object.values(defaultConfigUsage).flat());
    for (const usage of usages) {
      expect(typeof usageControls[usage]).toBe("function");
    }
  });

  it("createDefaultConfigState clones config and usage arrays", () => {
    const state = createDefaultConfigState("HMAC");
    state.usage.push("deriveBits");
    expect(defaultConfigUsage.HMAC).not.toContain("deriveBits");
    expect(state.config).toEqual(defaultConfig.HMAC);
    expect(state.config).not.toBe(defaultConfig.HMAC);
  });

  it("createDefaultConfigState copies the RSA publicExponent buffer", () => {
    const state = createDefaultConfigState("RSA-PSS");
    if (!("publicExponent" in state.config)) throw new Error("expected RSA");
    state.config.publicExponent[0] = 9;
    const base = defaultConfig["RSA-PSS"];
    if (!("publicExponent" in base)) throw new Error("expected RSA");
    expect(base.publicExponent).toEqual(new Uint8Array([1, 0, 1]));
  });
});
