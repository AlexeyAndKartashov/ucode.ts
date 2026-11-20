# rolldown-find-config

Finds a Rolldown config file in a working directory. It recognizes the
`rolldown.config` basename and provides asynchronous and synchronous lookup.

```sh
pnpm add rolldown-find-config
```

```ts
import { findConfig, findConfigSync } from 'rolldown-find-config'

const configPath = await findConfig({ cwd: process.cwd() })
```

The package also exports `findConfigFileName` for matching a config name
against an existing set of files and `DEFAULT_CONFIG_BASENAME`.
