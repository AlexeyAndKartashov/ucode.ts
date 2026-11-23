**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@ucode-ts/rolldown/README.ru.md)

# @ucode-ts/rolldown

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Rolldown configuration helpers for building ucode programs and libraries from
TypeScript sources. Choose a helper based on the artifact you need:

| Helper                               | Output                                             | Use for                                   |
| ------------------------------------ | -------------------------------------------------- | ----------------------------------------- |
| `defineConfigUcodeProgram`           | ESM, no declarations, ucode shebang and `chmod +x` | Executable ucode program                  |
| `defineConfigUcodeProgramRequirable` | CommonJS, no declarations                          | Program/module loaded through `require()` |
| `defineConfigUcodeLibModule`         | ESM plus declarations                              | Importable ucode library                  |
| `defineConfigUcodeLibRequirable`     | CommonJS library plus declarations                 | Library loaded through `require()`        |

The four helpers share `defineConfigUcode` for common ucode build settings.

```sh
npm i -D @ucode-ts/rolldown rolldown
```

```ts
import { defineConfigUcodeLibModule } from '@ucode-ts/rolldown'

export default defineConfigUcodeLibModule({ input: 'src/index.ts' })
```

## Run a build

Put the complete Rolldown configuration in `rolldown.config.ts` at the root of
your project. The configuration examples below are contents for that file.
Add scripts to the project's `package.json` to run a normal or watch build:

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

## Configuration helpers

### `defineConfigUcode`

The low-level base used by the other four helpers. It accepts standard
`RolldownOptions` plus ucode-specific options, and can also be used directly
when you need to control the output format or plugin layout yourself.

```ts
import { defineConfigUcode } from '@ucode-ts/rolldown'

export default defineConfigUcode({
  input: 'src/main.ts',
  output: { format: 'esm', dir: 'dist' },
})
```

It enables TypeScript config discovery, treats `.uc` and `.ucode` files as
JavaScript input, and configures the build for ucode output. By default it
uses the `dist` directory, `dce-only` minification, and no source maps. It
installs the [`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/js2uc)
transform and [strips region comments](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/rolldown-plugin-strip-region-comments)
by default. Tree-shaking treats known ambient ucode modules as side-effect-free.

Base options include:

- `js2uc` — options passed to the [`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/js2uc)
  transform.
- `stripRegionComments` — enables comment stripping (default `true`) or
  configures its include/exclude filters.
- `analyzer` — enables the bundle analyzer or passes its options.

The helper accepts either one Rolldown config or an array and returns a
matching config shape.

### `defineConfigUcodeProgram`

Builds an executable ucode program as ESM, without declaration generation. It
adds the `#!/usr/bin/env ucode` shebang by default and make file executable `chmod +x`.
Set `shebang: false` to disable it or pass the shebang plugin's options.

```ts
import { defineConfigUcodeProgram } from '@ucode-ts/rolldown'

export default defineConfigUcodeProgram({ input: 'src/main.ts' })
```

Passing multiple entry files in one config, for example
`input: ['./src/entry1.uc.ts', './src/entry2.uc.ts']`, builds both entry points
as one application build; Rolldown can put code shared by the entries into a
common chunk. To build two or more independent script applications or modules,
export an array of separate configs instead. `defineConfigUcodeLibRequirable`
returns an array (the runtime and declaration builds), so spread its result to
keep the exported config array flat:

```ts
import { defineConfigUcodeLibRequirable, defineConfigUcodeProgram } from '@ucode-ts/rolldown'

export default [
  defineConfigUcodeProgram({ input: './src/entry1.uc.ts' }),
  defineConfigUcodeProgram({ input: './src/entry2.uc.ts' }),
  ...defineConfigUcodeLibRequirable({ input: './src/module.uc.ts' }),
]
```

### `defineConfigUcodeProgramRequirable`

Builds a CommonJS-format ucode artifact without declarations or a program
shebang. Use it when the output is intended to be loaded with ucode's
`require()` rather than launched as a standalone program.

```ts
import { defineConfigUcodeProgramRequirable } from '@ucode-ts/rolldown'

export default defineConfigUcodeProgramRequirable({ input: 'src/main.ts' })
```

### `defineConfigUcodeLibModule`

Builds an importable ESM ucode library and generates TypeScript declaration
files. `dts4ucm` can additionally convert the declarations to ucode module
declarations; it is disabled by default.

```ts
import { defineConfigUcodeLibModule } from '@ucode-ts/rolldown'

export default defineConfigUcodeLibModule({
  input: 'src/index.ts',
  dts4ucm: true,
})
```

Use `dts` to configure declaration generation and `dts4ucm` to configure the
optional UCM conversion.

### `defineConfigUcodeLibRequirable`

Builds a require()-loadable CommonJS ucode library and its declarations. It
returns **two Rolldown configs**: one emits the CommonJS runtime bundle, and
the other emits ESM declaration files only. This split lets the runtime
artifact use `require()` while keeping declarations in the format expected by
TypeScript tooling.

```ts
import { defineConfigUcodeLibRequirable } from '@ucode-ts/rolldown'

export default defineConfigUcodeLibRequirable({ input: 'src/index.ts' })
```

As with `defineConfigUcodeLibModule`, `dts4ucm` optionally converts the
generated declarations to UCM files.

`defineConfigUcode`, both program helpers, and `defineConfigUcodeLibModule`
accept one config or an array and return the corresponding shape.
`defineConfigUcodeLibRequirable` always returns an array because it creates the
runtime and declaration builds.

## ucode module loading

Diagram to help understand how modules work in ucode:

![Flowchart illustrating ucode module loading](https://raw.githubusercontent.com/alexeyandkartashov/ucode-ts/master/packages/@ucode-ts/rolldown/assets/ucode-modules.drawio.png)
