**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/cli-yargs/README.ru.md)

# @aak-utils/cli-yargs

Composable helpers for adding common options to a `yargs` command-line parser:
glob ignores, working directory, concurrency, and path-output formatting.

```sh
npm i @aak-utils/cli-yargs yargs
```

```ts
import { useYargsCwd, useYargsGlobIgnore, useYargsPrintPath } from '@aak-utils/cli-yargs'
import yargs from 'yargs'

const cli = useYargsPrintPath(useYargsGlobIgnore(useYargsCwd(yargs())))
```

Each `useYargs...` helper adds its corresponding options to a yargs instance
and extends its inferred argument type. `yargsPrintPathFormat` and
`yargsPrint0Log` provide formatting helpers for command output.
