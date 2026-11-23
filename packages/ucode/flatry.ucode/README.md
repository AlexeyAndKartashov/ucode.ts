**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/ucode/flatry.ucode/README.ru.md)

# `flatry.ucode`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Small result-based error-handling helper for the **[ucode](https://ucode.mein.io/) runtime**.

`flatry` executes a callback and returns a tuple containing either its value or a
normalized `Error`; `ok` and `fail` construct the corresponding results.

## Important: source is not ucode

The source in this package is still JavaScript/TypeScript targeting ucode; it is
not ready-to-run ucode. Transform it with
[`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/js2uc)
or [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/rolldown-plugin-js2uc).
Prefer the plugin: it is already integrated and configured in
[`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/rolldown).

```sh
npm i flatry.ucode
```

```ts
import { flatry } from 'flatry.ucode'

const [error, value] = flatry(() => doWork())
if (error) {
  // Handle the normalized Error
} else {
  // Use value
}
```

The result is `[null, value]` on success and `[error, null]` on failure. This
package depends on `system.ucode` for error normalization.
