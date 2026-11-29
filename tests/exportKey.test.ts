import { describe, expect, it } from "vitest";
import {
  convertBinaryToPem,
  decode,
  decodePublicExponent,
  encode,
  encodePublicExponent,
  exportKey,
} from "../src/utils/exportKey.ts";

describe("hex helpers", () => {
  it("encodes bytes as lowercase hex", () => {
    expect(encode(new Uint8Array([0x0f, 0xa0, 0x12, 0xff]))).toBe("0fa012ff");
    expect(encode(new Uint8Array())).toBe("");
  });

  it("decodes hex, ignoring whitespace and case", () => {
    expect(decode("0f A0 12 FF")).toEqual(
      new Uint8Array([0x0f, 0xa0, 0x12, 0xff]),
    );
    expect(decode("  \n")).toEqual(new Uint8Array());
  });

  it("rejects invalid hexadecimal input", () => {
    expect(() => decode("abc")).toThrow("Invalid hexadecimal");
    expect(() => decode("zzzz")).toThrow("Invalid hexadecimal");
  });

  it("round-trips random bytes", () => {
    const bytes = crypto.getRandomValues(new Uint8Array(257));
    expect(decode(encode(bytes))).toEqual(bytes);
  });

  it("returns an ArrayBuffer-backed Uint8Array usable by Web Crypto", () => {
    const decoded = decode("00ff");
    expect(decoded.buffer).toBeInstanceOf(ArrayBuffer);
    expect(decoded.byteLength).toBe(2);
  });
});

describe("exportKey", () => {
  it("formats secret keys as hex", () => {
    expect(exportKey(new Uint8Array([0x0f, 0xa0, 0x12, 0xff]), "secret")).toBe(
      "0fa012ff",
    );
  });

  it("formats public and private keys as 64-column PEM with CRLF", () => {
    const bytes = new Uint8Array(96).fill(0x41);
    const pub = exportKey(bytes, "public");
    const priv = exportKey(bytes, "private");

    expect(pub.startsWith("-----BEGIN PUBLIC KEY-----\r\n")).toBe(true);
    expect(pub.endsWith("-----END PUBLIC KEY-----\r\n")).toBe(true);
    expect(priv.startsWith("-----BEGIN PRIVATE KEY-----\r\n")).toBe(true);
    expect(priv.endsWith("-----END PRIVATE KEY-----\r\n")).toBe(true);

    const body = pub.split("\r\n").slice(1, -2);
    expect(body.length).toBe(2);
    expect(body[0].length).toBe(64);
    expect(body.join("")).toBe(Buffer.from(bytes).toString("base64"));
  });

  it("convertBinaryToPem handles inputs larger than one base64 chunk", () => {
    const big = new Uint8Array(0x9000).fill(7);
    const pem = convertBinaryToPem(big, "private");
    const b64 = pem.split("\r\n").slice(1, -2).join("");
    expect(Buffer.from(b64, "base64")).toEqual(Buffer.from(big));
  });
});

describe("RSA public exponent helpers", () => {
  it.each([3, 17, 257, 65537])("round-trips %i", (exp) => {
    expect(decodePublicExponent(encodePublicExponent(exp))).toBe(exp);
  });

  it("encodes 65537 as big-endian bytes", () => {
    expect(encodePublicExponent(65537)).toEqual(new Uint8Array([1, 0, 1]));
  });

  it("falls back to 65537 for invalid exponents", () => {
    expect(encodePublicExponent(1)).toEqual(new Uint8Array([1, 0, 1]));
    expect(encodePublicExponent(Number.NaN)).toEqual(
      new Uint8Array([1, 0, 1]),
    );
  });
});
