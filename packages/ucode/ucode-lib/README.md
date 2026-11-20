# ucode-lib

General-purpose helper library for the **ucode runtime**. It provides an
error wrapper and error checks, duration formatting, filesystem executable
checks, user information, shell execution and quoting, signal helpers, and a
`console`-style logging namespace.

```sh
pnpm add ucode-lib
```

```ts
import { formatDuration, isExecutable, shellquote } from 'ucode-lib'
import { console } from 'ucode-lib'

console.log(formatDuration(1500))
```

This package runs in ucode, not Node.js or a browser. Some functions depend on
OpenWrt/ucode runtime facilities and should be used in that environment.
