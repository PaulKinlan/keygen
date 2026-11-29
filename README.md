# Key Gen

A Fresh + Web Crypto web app for generating, exporting, and experimenting with
cryptographic keys (`HMAC`, `ECDSA`, `ECDH`, `AES-*`, and `RSA-*`) directly in
the browser.

## Requirements

- [Deno](https://deno.com/) 2.x (`deno 2.9.0` tested)

## Usage

Start the development server:

```sh
deno task start
```

Or build and run in production mode:

```sh
deno task build
deno task preview
```

Then open <http://localhost:8000/>.

## Checks & Tests

```sh
deno task check
deno task lint
deno task test
```
