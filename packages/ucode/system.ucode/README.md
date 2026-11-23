**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/ucode/system.ucode/README.ru.md)

# `system.ucode`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

General-purpose helper library for the **[ucode](https://ucode.mein.io/) runtime**. It provides an
error wrapper and error checks, duration formatting, filesystem executable
checks, user information, shell execution and quoting, signal helpers, and a
`console`-style logging namespace.

## Important: source is not ucode

The source in this package is still JavaScript/TypeScript targeting ucode; it is
not ready-to-run ucode. Transform it with
[`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/js2uc)
or [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/rolldown-plugin-js2uc).
Prefer the plugin: it is already integrated and configured in
[`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/rolldown).

```sh
npm i system.ucode
```

```ts
import { formatDuration, isExecutable, shellquote } from 'system.ucode'
import { console } from 'system.ucode'

console.log(formatDuration(1500))
```

This package runs in ucode, not Node.js or a browser. Some functions depend on
OpenWrt/ucode runtime facilities and should be used in that environment.
