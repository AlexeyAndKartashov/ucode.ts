# ucode-lib-flatry

Small result-based error-handling helper for the **ucode runtime**. `flatry`
executes a callback and returns a tuple containing either its value or a
normalized `Error`; `ok` and `fail` construct the corresponding results.

```sh
pnpm add ucode-lib-flatry
```

```ts
import { flatry } from 'ucode-lib-flatry'

const [error, value] = flatry(() => doWork())
if (error) {
  // Handle the normalized Error
} else {
  // Use value
}
```

The result is `[null, value]` on success and `[error, null]` on failure. This
package depends on `ucode-lib` for error normalization.
