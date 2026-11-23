**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-socket/README.ru.md)

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-socket`

Type declarations for the `socket` module of ucode. It wraps the BSD socket API, including address resolution, polling, and socket options.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-socket
```

**OpenWrt runtime:** `ucode`, `ucode-mod-socket`. The `ucode` interpreter must be
installed on the router to run ucode programs; install the module package too if it is
not already present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { AF_INET6, IPPROTO_UDP, SOCK_DGRAM, create, sockaddr } from 'socket'

const socket = create(AF_INET6, SOCK_DGRAM, IPPROTO_UDP)
const address = sockaddr({ family: AF_INET6, address: '::1', port: 53 })
```

The module is provided at runtime by the `ucode-mod-socket` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode.ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

### Socket lifecycle

- `create(domain?, type?, protocol?)`
- `connect(...)` and `listen(...)` — several overloads for Unix, IPv4, and IPv6 addresses.
- `open(fd)`, `pair(type?)`
- `poll(timeout, ...sockets)`

### Addresses

- `sockaddr(address)`
- `nameinfo(address, flags?)`
- `addrinfo(...)`

### Errors

`error()` and `strerror(errno)`.

### Constants

Address families (`AF_*`), socket types (`SOCK_*`), protocols (`IPPROTO_*`), message flags (`MSG_*`), socket options (`SO_*`, `IP_*`, `IPV6_*`, `TCP_*`, `PACKET_*`), poll flags (`POLL*`), and address-info flags (`AI_*`, `NI_*`).

The exported types describe addresses, control messages, received messages, and peer credentials: `IAddressInfo`, `TSocketAddress`, `TSocketAddressRaw`, `IControlMessage`, `IReceivedMessage`, `IPeerCredentials`, and `TPollSpec`.
