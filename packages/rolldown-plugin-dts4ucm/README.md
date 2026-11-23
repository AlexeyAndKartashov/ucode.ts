**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/rolldown-plugin-dts4ucm/README.ru.md)

# rolldown-plugin-dts4ucm

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Rolldown plugin that converts generated TypeScript declaration files into ucode
module declarations (UCM) as part of a build.

```sh
npm i -D rolldown-plugin-dts4ucm rolldown
```

```ts
import { defineConfig } from 'rolldown'
import { dts4ucm } from 'rolldown-plugin-dts4ucm'

export default defineConfig({
  input: 'src/index.ts',
  plugins: [dts4ucm()],
})
```

The package exports `dts4ucm` (also named `dts4ucmPlugin` in the source API)
and its `Dts4UcmPluginOptions` type. It is build tooling for Node.js; the
generated UCM files are intended for ucode.

For full documentation of the declaration converter, see the
[`@ucode-ts/dts4ucm` README](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/dts4ucm/README.md).
