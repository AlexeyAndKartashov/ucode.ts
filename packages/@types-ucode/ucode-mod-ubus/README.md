**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-ubus/README.ru.md)

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-ubus`

Type declarations for the `ubus` module of ucode. It enumerates and invokes ubus procedures, subscribes to events, and publishes objects and notifications.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-ubus
```

**OpenWrt runtime:** `ucode`, `ucode-mod-ubus`. The `ucode` interpreter must be installed
on the router to run ucode programs; install the module package too if it is not already
present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { connect } from 'ubus'

const conn = connect()
const objects = conn?.list()
if (objects === null) warn('cannot connect to ubus')
```

The module is provided at runtime by the `ucode-mod-ubus` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode.ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

### Connection

- `connect(socket?, timeout?)` — returns an `IUbusConnection`.
- `open_channel(fd)` — creates a channel over an existing file descriptor.
- `guard(handler?)` — gets or sets the global exception handler.
- `error(numeric?)` — returns the last ubus error.

`IUbusConnection` exposes `call`, `list`, `defer`, `event`, `listener`, `publish`, `remove`, `subscriber`, and `disconnect`.

### Types

`IUbusObject`, `IUbusRequest`, `IUbusChannel`, `IUbusNotify`, `IUbusListener`, `IUbusSubscriber`, `IUbusDeferred`, `UbusObjectImpl`, and `UbusMethodImpl`.

### Status codes

`STATUS_OK`, `STATUS_INVALID_COMMAND`, `STATUS_INVALID_ARGUMENT`, `STATUS_METHOD_NOT_FOUND`, `STATUS_NOT_FOUND`, `STATUS_NO_DATA`, `STATUS_PERMISSION_DENIED`, `STATUS_TIMEOUT`, `STATUS_NOT_SUPPORTED`, `STATUS_UNKNOWN_ERROR`, `STATUS_CONNECTION_FAILED`, `STATUS_NO_MEMORY`, `STATUS_PARSE_ERROR`, `STATUS_SYSTEM_ERROR`, and `SYSTEM_OBJECT_ACL`.
