const HEX_DIGITS = "0123456789abcdef";

function encodeHex(data: Uint8Array): string {
  let out = "";
  for (const byte of data) {
    out += HEX_DIGITS[byte >> 4] + HEX_DIGITS[byte & 0x0f];
  }
  return out;
}

function decodeHex(hex: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

/** Encodes raw bytes to lowercase hexadecimal. */
export function encode(data: Uint8Array): string {
  return encodeHex(data);
}

/** Decodes a hexadecimal string into raw bytes, throwing on invalid input. */
export function decode(hex: string): Uint8Array<ArrayBuffer> {
  const normalized = hex.trim().replace(/\s+/g, "");
  if (normalized.length === 0) {
    return new Uint8Array(new ArrayBuffer(0));
  }
  if (normalized.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(normalized)) {
    throw new Error("Invalid hexadecimal string.");
  }
  return decodeHex(normalized);
}

/** Encodes UTF-8 bytes to string (kept for compatibility). */
export function encodeToString(buffer: Uint8Array): string {
  return new TextDecoder().decode(buffer);
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

/** Formats DER-encoded public or private key bytes as 64-column PEM. */
export function convertBinaryToPem(
  binaryData: Uint8Array,
  label: "public" | "private",
): string {
  const base64Cert = uint8ArrayToBase64(binaryData);
  const pemLabel = label === "public" ? "PUBLIC KEY" : "PRIVATE KEY";
  const lines: string[] = [`-----BEGIN ${pemLabel}-----`];
  for (let i = 0; i < base64Cert.length; i += 64) {
    lines.push(base64Cert.slice(i, i + 64));
  }
  lines.push(`-----END ${pemLabel}-----`, "");
  return lines.join("\r\n");
}

/** Formats exported Web Crypto key material as hex (secret) or PEM (public/private). */
export function exportKey(
  binaryData: Uint8Array,
  label: "public" | "private" | "secret",
): string {
  if (label === "secret") {
    return encodeHex(binaryData);
  }
  return convertBinaryToPem(binaryData, label);
}

/** Encodes a positive integer public exponent (e.g. 65537) into big-endian bytes. */
export function encodePublicExponent(value: number): Uint8Array<ArrayBuffer> {
  if (!Number.isInteger(value) || value < 3) {
    return new Uint8Array([1, 0, 1]);
  }
  const bytes: number[] = [];
  let remaining = value;
  while (remaining > 0) {
    bytes.unshift(remaining & 0xff);
    remaining = Math.floor(remaining / 256);
  }
  const result = new Uint8Array(new ArrayBuffer(bytes.length));
  result.set(bytes);
  return result;
}

/** Decodes big-endian public exponent bytes back into an integer. */
export function decodePublicExponent(bytes: Uint8Array): number {
  let value = 0;
  for (const byte of bytes) {
    value = value * 256 + byte;
  }
  return value;
}
