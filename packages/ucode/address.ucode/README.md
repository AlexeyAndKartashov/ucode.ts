# `address.ucode`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Address and URL utilities for the **[ucode](https://ucode.mein.io/) runtime**. The package parses and
validates IP addresses, prefixes, CIDRs, port ranges, hostnames, and socket
addresses; it also provides address comparison and URL/URLSearchParams helpers.

## Important: source is not ucode

The source in this package is still JavaScript/TypeScript targeting ucode; it is
not ready-to-run ucode. Transform it with
[`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/js2uc)
or [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/rolldown-plugin-js2uc).
Prefer the plugin: it is already integrated and configured in
[`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/rolldown).

```sh
pnpm add address.ucode
```

```ts
import { newURL, parseCidr, parseIp } from 'address.ucode'

const address = parseIp('192.0.2.10')
const url = newURL('https://example.com/path')
```

Use the exported branded types and predicates when validating raw input. This
package targets ucode and is not a replacement for Node.js networking APIs.
