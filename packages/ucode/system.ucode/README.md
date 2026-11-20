# system.ucode

General-purpose helper library for the **ucode runtime**. It provides an
error wrapper and error checks, duration formatting, filesystem executable
checks, user information, shell execution and quoting, signal helpers, and a
`console`-style logging namespace.

```sh
pnpm add system.ucode
```

```ts
import { formatDuration, isExecutable, shellquote } from 'system.ucode'
import { console } from 'system.ucode'

console.log(formatDuration(1500))
```

This package runs in ucode, not Node.js or a browser. Some functions depend on
OpenWrt/ucode runtime facilities and should be used in that environment.
