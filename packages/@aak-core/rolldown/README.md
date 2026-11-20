# @aak-core/rolldown

Reusable Rolldown configuration helpers for Node.js packages and command-line
applications.

```sh
pnpm add -D @aak-core/rolldown rolldown
```

```ts
import { defineConfigNodePkg } from '@aak-core/rolldown'

export default defineConfigNodePkg({ input: 'src/index.ts', dts: true })
```

`defineConfigNodePkg` provides Node platform defaults, a `dist` output
directory, source maps, and optional declaration and bundle-analyzer plugins.
`defineConfigCliApp` builds on it with a CLI entry (default `src/cli.ts`) and
optional Node shebang. Both accept one config object or an array of configs.
