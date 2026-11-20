# rolldown-plugin-js2uc

Rolldown plugin that transforms supported JavaScript/TypeScript input into
ucode-compatible source during a build.

```sh
pnpm add -D rolldown-plugin-js2uc rolldown
```

```ts
import { defineConfig } from 'rolldown'
import { js2uc } from 'rolldown-plugin-js2uc'

export default defineConfig({
  input: 'src/index.ts',
  plugins: [js2uc()],
})
```

The plugin delegates syntax conversion to `@ucode-ts/js2uc` and exports the
`Js2UcOptions` configuration type. It runs in the Node.js build process; it
does not provide a runtime JavaScript interpreter.

For full documentation of the transformer and its options, see the
[`@ucode-ts/js2uc` README](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@ucode-ts/js2uc/README.md).
