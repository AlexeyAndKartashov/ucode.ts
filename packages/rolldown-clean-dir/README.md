**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/rolldown-clean-dir/README.ru.md)

# rolldown-clean-dir

Removes generated output paths described by a Rolldown configuration. It
provides both a Node.js API and the `rolldown-clean-dir` command-line program.

```sh
npm i -D rolldown-clean-dir rolldown
pnpm exec rolldown-clean-dir
```

Pass a config path to the API to clean its output targets:

```ts
import { rolldownCleanDir } from 'rolldown-clean-dir'

await rolldownCleanDir('rolldown.config.ts')
```

The API also exports an async iterator and helpers for resolving config
outputs. Review the targets in your Rolldown config before running the cleaner;
it deletes generated files and directories.
