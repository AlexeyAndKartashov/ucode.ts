**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/rolldown-plugin-paths/README.ru.md)

# rolldown-plugin-paths

A [Rolldown](https://rolldown.rs/) plugin that rewrites module IDs in the
bundle output. Use it when a dependency is published under one specifier but
must be imported under another one at runtime, for example `node:fs` → `fs`.

```sh
npm i -D rolldown-plugin-paths rolldown
```

`rolldown` is an optional peer dependency, so install the version your project
already uses.

```ts
import { defineConfig } from 'rolldown'
import { paths } from 'rolldown-plugin-paths'

export default defineConfig({
  input: 'src/index.ts',
  plugins: [paths({ 'node:fs': 'fs', '@scope/lib': 'lib' })],
})
```

With this config, `import { readFile } from 'node:fs'` stays as written in the
source but is emitted as `import { readFile } from 'fs'`.

## API

### `paths(replacements)`

Returns a Rolldown plugin. `replacements` maps the module ID used in the source
to the module ID written to the output.

```ts
function paths(replacements: Record<string, string>): Plugin
```

The plugin marks every listed module as external with a `\0`-prefixed
placeholder, then maps that placeholder back to the replacement string through
the `outputOptions.paths` hook. Modules that are not listed are left untouched.
If the replacement string is empty, the original ID is kept.

The plugin also composes with an existing `output.paths` option: replacements
win for the modules they cover, and everything else is delegated to the
function or object you already configured.
