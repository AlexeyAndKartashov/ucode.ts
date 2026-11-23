**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-pkgen/README.ru.md)

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-pkgen`

Type declarations for the `pkgen` module of ucode. It generates cryptographic keys and self-signed or CA-signed certificates and exports them as PEM, DER, or PKCS#12.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-pkgen
```

**OpenWrt runtime:** `ucode`, `ucode-mod-pkgen`. The `ucode` interpreter must be installed
on the router to run ucode programs; install the module package too if it is not already
present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { generate_key, load_key } from 'pkgen'

const key = generate_key({ type: 'ec' })
const loaded = load_key('-----BEGIN PRIVATE KEY-----...')
```

The module is provided at runtime by the `ucode-mod-pkgen` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode-ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

- `load_key(key, pub?, passwd?)` — loads a PEM or DER key.
- `generate_key({ type })` — creates an RSA or EC key. The result exposes `pem()` and `der()`.
- `generate_cert(params)` — creates an X.509 certificate.
- `cert_info(cert)` — returns version, issuer, subject, validity, and serial for one or more PEM certificates or a single DER certificate.
- `generate_pkcs12(params)` — bundles a key and certificate with optional CA certificates.
- `errno()`, `error()`.
