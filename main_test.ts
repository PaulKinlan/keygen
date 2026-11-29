import {
  assert,
  assertEquals,
  assertMatch,
  assertStringIncludes,
  assertThrows,
} from "@std/assert";
import { createHandler } from "$fresh/server.ts";
import manifest from "./fresh.gen.ts";
import config from "./fresh.config.ts";
import type { AlgorithmName } from "./types/AlgorithmComponentProps.ts";
import {
  createDefaultConfigState,
  defaultConfig,
  defaultConfigUsage,
  exportTypes,
} from "./ui/defaults.ts";
import {
  getIvByteLength,
  isCryptoKeyPair,
  resolveEncryptDecryptAlgorithm,
  resolveKeyForUsage,
  resolveSignVerifyAlgorithm,
} from "./utils/cryptoOps.ts";
import {
  decode,
  decodePublicExponent,
  encode,
  encodePublicExponent,
  exportKey,
} from "./utils/exportKey.ts";

Deno.test("exportKey formats hex secrets and 64-char PEM blocks", () => {
  const bytes = new Uint8Array([0x0f, 0xa0, 0x12, 0xff]);
  assertEquals(encode(bytes), "0fa012ff");
  assertEquals(decode("0f A0 12 FF"), bytes);
  assertEquals(exportKey(bytes, "secret"), "0fa012ff");

  assertThrows(() => decode("abc"), Error, "Invalid hexadecimal");
  assertThrows(() => decode("zzzz"), Error, "Invalid hexadecimal");

  const largeBytes = new Uint8Array(96).fill(0x41);
  const pubPem = exportKey(largeBytes, "public");
  assert(pubPem.startsWith("-----BEGIN PUBLIC KEY-----\r\n"));
  assert(pubPem.endsWith("-----END PUBLIC KEY-----\r\n"));

  const privPem = exportKey(largeBytes, "private");
  assert(privPem.startsWith("-----BEGIN PRIVATE KEY-----\r\n"));
  assert(privPem.endsWith("-----END PRIVATE KEY-----\r\n"));
});

Deno.test("encodePublicExponent and decodePublicExponent round-trip integers", () => {
  for (const exp of [3, 17, 65537]) {
    const encoded = encodePublicExponent(exp);
    assertEquals(decodePublicExponent(encoded), exp);
  }
  assertEquals(encodePublicExponent(65537), new Uint8Array([1, 0, 1]));
});

Deno.test("createDefaultConfigState clones config and usage arrays safely", () => {
  const state = createDefaultConfigState("HMAC");
  state.usage.push("deriveBits");
  assert(!defaultConfigUsage.HMAC.includes("deriveBits"));
  assertEquals(state.config, defaultConfig.HMAC);
});

Deno.test("all configured algorithms generate and export keys with Web Crypto", async () => {
  const algorithms = Object.keys(defaultConfig) as AlgorithmName[];
  for (const alg of algorithms) {
    const state = createDefaultConfigState(alg);
    const key = await globalThis.crypto.subtle.generateKey(
      state.config,
      true,
      state.usage,
    );
    const formatSpec = exportTypes[alg];
    if (isCryptoKeyPair(key)) {
      assert("public" in formatSpec && "private" in formatSpec);
      const pub = await globalThis.crypto.subtle.exportKey(
        formatSpec.public,
        key.publicKey,
      );
      const priv = await globalThis.crypto.subtle.exportKey(
        formatSpec.private,
        key.privateKey,
      );
      assert(pub instanceof ArrayBuffer && pub.byteLength > 0);
      assert(priv instanceof ArrayBuffer && priv.byteLength > 0);
    } else {
      assert("secret" in formatSpec);
      const raw = await globalThis.crypto.subtle.exportKey(
        formatSpec.secret,
        key,
      );
      assert(raw instanceof ArrayBuffer && raw.byteLength > 0);
    }

    if (state.usage.includes("sign") && state.usage.includes("verify")) {
      const signAlg = resolveSignVerifyAlgorithm(state.config);
      const payload = new TextEncoder().encode("hello keygen");
      const sig = await globalThis.crypto.subtle.sign(
        signAlg,
        resolveKeyForUsage(key, "sign"),
        payload,
      );
      const ok = await globalThis.crypto.subtle.verify(
        signAlg,
        resolveKeyForUsage(key, "verify"),
        sig,
        payload,
      );
      assertEquals(ok, true, `Sign/Verify failed for ${alg}`);
    }

    if (state.usage.includes("encrypt") && state.usage.includes("decrypt")) {
      const ivLen = getIvByteLength(state.config);
      const iv = new Uint8Array(new ArrayBuffer(ivLen));
      if (ivLen > 0) {
        globalThis.crypto.getRandomValues(iv);
      }
      const encAlg = resolveEncryptDecryptAlgorithm(state.config, iv);
      const payload = new TextEncoder().encode("secret message");
      const cipher = await globalThis.crypto.subtle.encrypt(
        encAlg,
        resolveKeyForUsage(key, "encrypt"),
        payload,
      );
      const plain = await globalThis.crypto.subtle.decrypt(
        encAlg,
        resolveKeyForUsage(key, "decrypt"),
        cipher,
      );
      assertEquals(
        new TextDecoder().decode(plain),
        "secret message",
        `Encrypt/Decrypt failed for ${alg}`,
      );
    }
  }
});

Deno.test("HTTP routes serve /, /about, static assets, and 404", async () => {
  const handler = await createHandler(manifest, config);

  const homeRes = await handler(new Request("http://localhost/"));
  assertEquals(homeRes.status, 200);
  const homeHtml = await homeRes.text();
  assertStringIncludes(homeHtml, '<html lang="en">');
  assertStringIncludes(homeHtml, "Key Gen");
  assertStringIncludes(homeHtml, 'aria-current="page"');
  assertStringIncludes(homeHtml, '<select id="algorithm"');

  const aboutRes = await handler(new Request("http://localhost/about"));
  assertEquals(aboutRes.status, 200);
  const aboutHtml = await aboutRes.text();
  assertStringIncludes(aboutHtml, "Web Crypto Documentation");
  assert(!aboutHtml.includes("/gallery/hero-bg.webp"));

  const logoRes = await handler(new Request("http://localhost/logo.svg"));
  assertEquals(logoRes.status, 200);
  assertMatch(logoRes.headers.get("content-type") ?? "", /^image\/svg\+xml/);
  await logoRes.body?.cancel();

  const missingRes = await handler(
    new Request("http://localhost/does-not-exist"),
  );
  assertEquals(missingRes.status, 404);
  await missingRes.body?.cancel();
});
