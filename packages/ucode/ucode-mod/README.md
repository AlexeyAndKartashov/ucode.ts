**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/ucode/ucode-mod/README.ru.md)

# `ucode-mod`

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

`ucode-mod` provides typed wrappers for optional native modules exposed by the
**[ucode](https://ucode.mein.io/) runtime** on OpenWrt. It is intended for ucode programs written in
TypeScript: imports give you the native module's API together with its types,
while the wrapper makes native error handling more consistent.

## Important: source is not ucode

The source in this package is still JavaScript/TypeScript targeting ucode; it is
not ready-to-run ucode. Transform it with
[`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/js2uc)
or [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc).
Prefer the plugin: it is already integrated and configured in
[`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown).

The package does not reimplement these APIs or provide Node.js equivalents.
Calls still go to the corresponding native ucode/OpenWrt module, so the module
must be installed and available in the target runtime.

```sh
npm i ucode-mod
```

Import the subpath for the module you need:

```ts
import { fs } from 'ucode-mod/fs'
import { ubus } from 'ucode-mod/ubus'
```

## Included modules

| Import             | Used for                                           |
| ------------------ | -------------------------------------------------- |
| `ucode-mod/fs`     | Filesystem operations                              |
| `ucode-mod/io`     | Input/output operations                            |
| `ucode-mod/resolv` | DNS lookups                                        |
| `ucode-mod/rtnl`   | Linux routing and network information via netlink  |
| `ucode-mod/socket` | Network sockets                                    |
| `ucode-mod/ubus`   | Calling and enumerating ubus procedures            |
| `ucode-mod/uci`    | Reading and changing OpenWrt UCI configuration     |
| `ucode-mod/uloop`  | The OpenWrt event loop, timers, and related events |

Each subpath exports a named object matching the module name (`fs`, `ubus`,
etc.). Its native methods and constants are available on that object, along
with the wrapper's `flatry()` helper.

## Handling native errors

Native modules often report failures through a module-level `error()` function
or by throwing. `flatry()` runs a callback, catches thrown errors, and checks
the module's native error state. It returns a `[error, value]` result: `error`
is null on success, and otherwise contains the error. This is useful when a
native method can return `null` both as a valid result and to indicate failure.

```ts
import { ubus } from 'ucode-mod/ubus'

const [err, result] = ubus.flatry(() => ubus.connect()?.call('network.interface', 'dump', {}))

if (err) die(err)
// Use result after handling a possible error.
```

For simple calls, you can also use the native API directly and inspect its
`error()` function when needed:

```ts
import { fs } from 'ucode-mod/fs'

const contents = fs.readfile('/etc/openwrt_release')
if (contents == null) die(fs.error())
```

The wrapper clears stale native error state before calls and adapts native
module/resource methods so returned resources can be used through the wrapped
API. It does not change what the underlying system call does or remove the
native module's runtime requirements.
