# dts4ucm

Public entry package for the `@ucode-ts/dts4ucm` declaration-to-UCM tooling.
It re-exports that package's API under the shorter `dts4ucm` package name.

```sh
pnpm add -D dts4ucm
```

```ts
import { dts4ucm, getUcmNameFromFilePath } from 'dts4ucm'
```

This is Node.js build tooling. For a Rolldown integration, use
`rolldown-plugin-dts4ucm`.
