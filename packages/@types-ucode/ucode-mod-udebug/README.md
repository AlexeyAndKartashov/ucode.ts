**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-udebug/README.ru.md)

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-udebug`

Type declarations for the `udebug` module of ucode. It captures debug messages and packet traces into rings and writes them as pcap data.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-udebug
```

**OpenWrt runtime:** `ucode`, `ucode-mod-udebug`. The `ucode` interpreter must be
installed on the router to run ucode programs; install the module package too if it is
not already present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { init, trace_ring } from 'udebug'

init()
const ring = trace_ring()
```

The module is provided at runtime by the `ucode-mod-udebug` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode-ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

- `init(path?, flag_auto?)`
- `create_ring(meta)`, `get_ring(match)`, `trace_ring(instance?)`
- `pcap_file(file?, args?)`, `pcap_udp(host, port, args?)`
- `foreach_packet(data, callback)`

Formats: `FORMAT_PACKET`, `FORMAT_STRING`, `FORMAT_BLOBMSG`. Link types: `DLT_ETHERNET`, `DLT_PPP`, `DLT_IEEE_802_11`, `DLT_IEEE_802_11_RADIOTAP`, `DLT_NETLINK`.
