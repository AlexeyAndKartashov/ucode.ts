# ucode-lib-addr

Address and URL utilities for the **ucode runtime**. The package parses and
validates IP addresses, prefixes, CIDRs, port ranges, hostnames, and socket
addresses; it also provides address comparison and URL/URLSearchParams helpers.

```sh
pnpm add ucode-lib-addr
```

```ts
import { newURL, parseCidr, parseIp } from 'ucode-lib-addr'

const address = parseIp('192.0.2.10')
const url = newURL('https://example.com/path')
```

Use the exported branded types and predicates when validating raw input. This
package targets ucode and is not a replacement for Node.js networking APIs.
