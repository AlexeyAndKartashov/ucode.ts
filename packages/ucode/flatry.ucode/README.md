# flatry.ucode

Small result-based error-handling helper for the **ucode runtime**. `flatry`
executes a callback and returns a tuple containing either its value or a
normalized `Error`; `ok` and `fail` construct the corresponding results.

## Important: source is not ucode

The source in this package is still JavaScript/TypeScript targeting ucode; it is
not ready-to-run ucode. Transform it with
[`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/js2uc)
or [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/rolldown-plugin-js2uc).
Prefer the plugin: it is already integrated and configured in
[`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/rolldown).

```sh
pnpm add flatry.ucode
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
