**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-resolv/README.ru.md)

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-resolv`

Type declarations for the `resolv` module of ucode. It performs DNS queries for common record types.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-resolv
```

**OpenWrt runtime:** `ucode`, `ucode-mod-resolv`. The `ucode` interpreter must be
installed on the router to run ucode programs; install the module package too if it is
not already present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { query } from 'resolv'

const result = query('example.com', { type: ['A', 'AAAA'] })
```

The module is provided at runtime by the `ucode-mod-resolv` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode.ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

- `query(names, options?)` — queries one or more domains. Returns records grouped by domain and record type, or a `rcode` for failed queries.
- `error()` — returns and clears the last error message.

Record types: `A`, `AAAA`, `CNAME`, `MX`, `NS`, `PTR`, `SOA`, `SRV`, `TXT`, `ANY`.

The exported types describe the response shape and the per-record layouts: `TResolvResponse`, `IBaseRecords`, `IMXRecord`, `ISRVRecord`, `ISOARecord`, `TRecordType`, `TResponseCode`, and `IQueryOptions`.
