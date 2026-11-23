**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/rolldown-plugin-js2uc/README.ru.md)

# rolldown-plugin-js2uc

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Rolldown plugin that converts supported JavaScript/TypeScript bundle output into
ucode-compatible source. It runs in the Node.js build process; it does not
provide a JavaScript interpreter for the ucode runtime.

```sh
npm i -D rolldown-plugin-js2uc rolldown
```

```ts
import { defineConfig } from 'rolldown'
import { js2uc } from 'rolldown-plugin-js2uc'

export default defineConfig({
  input: 'src/index.ts',
  plugins: [js2uc()],
})
```

The plugin delegates JavaScript-to-ucode conversion to
[`@ucode-ts/js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/%40ucode-ts/js2uc).
See that package's [README](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/%40ucode-ts/js2uc/README.md)
for details on the supported syntax and ucode-specific transforms.

## Options

`js2uc(options?)` accepts the exported `Js2UcOptions` type. It is based on the
options of `@ucode-ts/js2uc`, with `filename`, `sourceMaps`, and
`inputSourceMap` omitted because the plugin manages bundle filenames and
sourcemap handling.

| Option                               | Default                                 | What it configures                                                                                                                                  |
| ------------------------------------ | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useStrict`                          | `true`                                  | Adds strict mode to the generated ucode-compatible code.                                                                                            |
| `stripSourceScriptExtensions`        | `true`                                  | Removes supported JavaScript/TypeScript extensions from module paths; when enabled, also strips the source extension from emitted bundle filenames. |
| `importMemberNewReplacements`        | `{}` (in addition to built-in mappings) | Maps imported constructor members by module. By default, `_new` and `create` from `uclient` and `struct` are rewritten to `new`.                    |
| `inliningOnelinerFunctionsMaxLength` | `150`                                   | Maximum generated body length, in characters, for eligible short functions to be inlined.                                                           |
| `optimization`                       | both optimizations enabled              | Set to `false` to disable both optimizations, or pass an object to control `inliningOnelinerFunctions` and `reduceFunctionsCalling` independently.  |
| `prePlugins`                         | `[]`                                    | Babel plugins to run before the standard js2uc transform plugins.                                                                                   |
| `postPlugins`                        | `[]`                                    | Babel plugins to run after the standard js2uc transform plugins.                                                                                    |

Other Babel transform options are also accepted, except the three options
listed above that the plugin reserves. Pass custom Babel plugins using
`prePlugins` or `postPlugins`.

Avoid disabling function inlining in normal builds. ucode does not hoist
declarations, and the `pluginTransformUcodeFixUsageBeforeDeclaration` repair
used by `@ucode-ts/js2uc` cannot safely move every function declaration that a
bundle places after its use. Inlining removes many such calls before that repair
runs, eliminating a large share of potential runtime failures caused by
declaration order. See the
[`@ucode-ts/js2uc` declaration-order notes](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/%40ucode-ts/js2uc/README.md#declaration-order)
for the plugin's behavior and limitations.

If you need to disable an optimization, prefer disabling call reduction while
leaving inlining enabled:

```ts
js2uc({
  optimization: {
    inliningOnelinerFunctions: true,
    reduceFunctionsCalling: false,
  },
})
```

## Why conversion runs in `generateBundle`

The plugin must convert the **final** Rolldown output, so it runs js2uc in
`generateBundle`, rather than in `load` or `renderChunk`. Rolldown performs
some expression evaluation and constant folding as part of its own output
pipeline, and this behavior cannot be disabled. In particular, Rolldown can
still evaluate expressions after both `load` and `renderChunk` have run.
Converting JavaScript to ucode in either earlier hook would therefore let
Rolldown subsequently rewrite the converted code.

This matters because ucode distinguishes integers (`int`) from floating-point
numbers (`double`), while JavaScript has a single `Number` type. Rolldown may
collapse expressions such as:

```js
0.1 - 0.1 // can become 0
5 +
  0.0 + // can become 5
  '0.0' // can become 0
```

The resulting integer literal may have been a double in the original
expression. In ucode that changes its runtime type, which can affect operations
and comparisons (including strict equality) and lead to different results.

To protect those distinctions while Rolldown is processing the bundle, the
plugin uses
`babel-plugin-transform-rolldown-prevent-evaluate-and-inlining-number-literal`.
Its `prevent` pass temporarily hides vulnerable decimal literals or deoptimizes
numeric expressions so Rolldown cannot fold them into a literal with a
different `int`/`double` representation. Once Rolldown's transformations are
complete, its `rollback` pass restores the original numeric expressions in
`generateBundle`; the plugin then runs `@ucode-ts/js2uc` on that final code.

## Other bundle adjustments

- Enables comment preservation and uses hidden sourcemaps when Rolldown
  sourcemaps are enabled.
- Removes the empty `export {};` that Rolldown may add to ES-format entry
  chunks. For how modules work in ucode, see the
  [`ucode modules` section in `@ucode-ts/js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/%40ucode-ts/rolldown/README.md#ucode-module-loading).
- For CommonJS output, removes Rolldown's generated `__toESM` wrappers, which
  are not needed by ucode.
- Applies the configured source-extension stripping to emitted filenames.
