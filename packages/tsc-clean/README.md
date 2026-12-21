**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/tsc-clean/README.ru.md)

**This is private unpublished package.**

# tsc-clean

Removes TypeScript build artifacts described by a `tsconfig` project,
including build-info files and output files. It provides a Node.js API and the
`tsc-clean` command-line program.

```sh
npm i -D tsc-clean typescript
pnpm exec tsc-clean
```

```ts
import { tscClean } from 'tsc-clean'

await tscClean('tsconfig.json')
```

The package also exports `tscCleanIterable` and helpers for collecting
artifacts from project references. This command deletes generated files, so
check the selected `tsconfig` before running it.
