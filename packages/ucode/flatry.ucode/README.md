# flatry.ucode

Small result-based error-handling helper for the **ucode runtime**. `flatry`
executes a callback and returns a tuple containing either its value or a
normalized `Error`; `ok` and `fail` construct the corresponding results.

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
