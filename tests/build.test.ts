import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("..", import.meta.url));
let outDir = "";

function read(rel: string): string {
  return readFileSync(join(outDir, rel), "utf8");
}

function referencedAssets(html: string): string[] {
  return [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) =>
    m[1]
  );
}

beforeAll(async () => {
  outDir = mkdtempSync(join(tmpdir(), "keygen-build-"));
  await build({
    root,
    configFile: join(root, "vite.config.ts"),
    logLevel: "silent",
    build: { outDir, emptyOutDir: true },
  });
});

afterAll(() => {
  if (outDir) rmSync(outDir, { recursive: true, force: true });
});

describe("vite build (Workers Static Assets ./dist)", () => {
  it("emits every HTML page plus public assets", () => {
    const files = readdirSync(outDir);
    for (const f of ["index.html", "about.html", "404.html", "logo.svg", "favicon.ico"]) {
      expect(files).toContain(f);
    }
  });

  it("index.html is accessible and mounts the generator", () => {
    const html = read("index.html");
    expect(html).toContain('<html lang="en">');
    expect(html).toContain('<meta name="color-scheme" content="light dark"');
    expect(html).toContain('href="#main-content"');
    expect(html).toContain('id="main-content"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('id="app"');
    expect(html).toContain("<noscript>");
    expect(html).not.toContain("/src/main.tsx");
  });

  it("about.html and 404.html render static content", () => {
    expect(read("about.html")).toContain("Web Crypto Documentation");
    expect(read("about.html")).toMatch(/href="\/about" aria-current="page"/);
    expect(read("404.html")).toContain("Page not found");
  });

  it("all hashed asset references resolve to emitted files", () => {
    for (const page of ["index.html", "about.html", "404.html"]) {
      const refs = referencedAssets(read(page));
      expect(refs.length).toBeGreaterThan(0);
      for (const ref of refs) {
        expect(() => read(ref.slice(1))).not.toThrow();
      }
    }
  });

  it("ships plain CSS with light/dark color scheme and no Twind runtime", () => {
    const assets = readdirSync(join(outDir, "assets"));
    const css = assets.filter((f) => f.endsWith(".css")).map((f) =>
      read(`assets/${f}`)
    ).join("");
    expect(css).toMatch(/color-scheme:\s*light dark/);
    expect(css).toContain("light-dark(");

    const js = assets.filter((f) => f.endsWith(".js")).map((f) =>
      read(`assets/${f}`)
    ).join("");
    expect(js.toLowerCase()).not.toContain("twind");
    for (
      const alg of [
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
      ]
    ) {
      expect(js).toContain(alg);
    }
  });

  it("wrangler.jsonc serves ./dist as static assets", () => {
    const raw = readFileSync(join(root, "wrangler.jsonc"), "utf8");
    const json = JSON.parse(raw.replace(/^\s*\/\/.*$/gm, ""));
    expect(json.assets.directory).toBe("./dist");
    expect(json.assets.not_found_handling).toBe("404-page");
    expect(json.compatibility_date).toBe("2026-11-29");
    expect(json.compatibility_flags).toContain("nodejs_compat");
    expect(json.observability.enabled).toBe(true);
    expect(json.observability.logs.enabled).toBe(true);
    expect(json.observability.traces.enabled).toBe(true);
    expect(json.main).toBeUndefined();
  });
});
