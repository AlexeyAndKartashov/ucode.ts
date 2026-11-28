**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/ucode/loudash.ucode/README.ru.md)

# `loudash.ucode`

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

Small collection of common value, numeric, JSON, base64, Map, and Set helpers
for the **[ucode](https://ucode.mein.io/) runtime**. The API is designed for TypeScript projects
targeting ucode and does not use Node.js or browser globals.

## Important: source is not ucode

The source in this package is still JavaScript/TypeScript targeting ucode; it is
not ready-to-run ucode. Transform it with
[`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/js2uc)
or [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc).
Prefer the plugin: it is already integrated and configured in
[`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown).

```sh
npm i loudash.ucode
```

```ts
import { isJson, isNonNullable, newMap } from 'loudash.ucode'
```

This package also re-exports all utility types from
[`@ucode-ts/types`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/types)
through `loudash.ucode/types`:

```ts
import type { Brand, Json, Maybe, Prettify } from 'loudash.ucode/types'
```

The root entry also loads the package's ucode compatibility globals.
`loudash.ucode/globals` is available as a separate subpath when only those
globals are needed.
