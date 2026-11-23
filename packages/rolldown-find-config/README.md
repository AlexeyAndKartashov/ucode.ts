**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/rolldown-find-config/README.ru.md)

# rolldown-find-config

Finds a Rolldown config file in a working directory. It recognizes the
`rolldown.config` basename and provides asynchronous and synchronous lookup.

```sh
npm i rolldown-find-config
```

```ts
import { findConfig, findConfigSync } from 'rolldown-find-config'

const configPath = await findConfig({ cwd: process.cwd() })
```

The package also exports `findConfigFileName` for matching a config name
against an existing set of files and `DEFAULT_CONFIG_BASENAME`.
