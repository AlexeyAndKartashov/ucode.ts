# loudash.ucode

Small collection of common value, numeric, JSON, base64, Map, and Set helpers
for the **ucode runtime**. The API is designed for TypeScript projects
targeting ucode and does not use Node.js or browser globals.

```sh
pnpm add loudash.ucode
```

```ts
import { isJson, isNonNullable, newMap } from 'loudash.ucode'
```

The root entry also loads the package's ucode compatibility globals.
`loudash.ucode/globals` is available as a separate subpath when only those
globals are needed.
