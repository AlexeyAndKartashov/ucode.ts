**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/dts4ucm/README.ru.md)

# dts4ucm

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

Public entry package for the `@ucode-ts/dts4ucm` declaration-to-UCM tooling.
It re-exports that package's API under the shorter `dts4ucm` package name.

```sh
npm i -D dts4ucm
```

```ts
import { dts4ucm, getUcmNameFromFilePath } from 'dts4ucm'
```

This is Node.js build tooling. For a Rolldown integration, use
`rolldown-plugin-dts4ucm`.
