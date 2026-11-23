**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-core/rolldown/README.ru.md)

# @aak-core/rolldown

Reusable Rolldown configuration helpers for Node.js packages and command-line
applications.

```sh
npm i -D @aak-core/rolldown rolldown
```

```ts
import { defineConfigNodePkg } from '@aak-core/rolldown'

export default defineConfigNodePkg({ input: 'src/index.ts', dts: true })
```

`defineConfigNodePkg` provides Node platform defaults, a `dist` output
directory, source maps, and optional declaration and bundle-analyzer plugins.
`defineConfigCliApp` builds on it with a CLI entry (default `src/cli.ts`) and
optional Node shebang. Both accept one config object or an array of configs.

## Run a build

Put the complete Rolldown configuration in `rolldown.config.ts` at the root of
your project. For example, the config above belongs in that file. Add scripts
to the project's `package.json` to run a normal or watch build:

```json
{
  "scripts": {
    "build": "rolldown -c rolldown.config.ts",
    "build:watch": "rolldown -c rolldown.config.ts -w"
  }
}
```

Run them from the project root with `npm run build` or `npm run build:watch`
(or `npm run build -- -w`), `pnpm run` works as well. The watch script keeps
the process running and rebuilds when watched files change.
