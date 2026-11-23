**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/rolldown-external-internal/README.ru.md)

# rolldown-external-internal

Node.js helper that builds a `RegExp` for Rolldown's `external` option. It
expands package-manifest macros and glob patterns once when the configuration
is evaluated; pass the returned regular expression directly to Rolldown.

```sh
npm i -D rolldown-external-internal rolldown
```

```ts
import { defineConfig } from 'rolldown'
import { internal } from 'rolldown-external-internal'

export default defineConfig({
  input: 'src/index.ts',
  external: internal(),
})
```

`internal()` uses the `[:auto:]` macro by default. It marks package names in
the host `package.json`'s `dependencies` and `peerDependencies` as external.
It does not inspect `node_modules` or verify that packages are installed: it
uses the dependency names declared in `package.json`. `devDependencies` are
not externalized by the default macro.

## API

### `internal(patterns?, options?)`

```ts
internal(
  patterns?: string | string[] | null,
  options?: {
    ignoreCase?: boolean
    packageJsonCwd?: string
  },
): RegExp | undefined
```

Pass the result directly as `RolldownOptions.external`. A `RegExp` match means
that Rolldown treats the module ID as external and leaves it out of the bundle.
The patterns passed to `internal()` describe which IDs should remain internal
(bundled); the helper turns them into the complementary external-match regular
expression.

`patterns` accepts one glob pattern or an array. If it is omitted, `null`, or
empty, `[:auto:]` is used. Patterns follow
[minimatch](https://github.com/isaacs/minimatch) syntax.

| Pattern                | Expands to / matches                                                 |
| ---------------------- | -------------------------------------------------------------------- |
| `[:auto:]`             | `![:dependencies:]` and `![:peerDependencies:]`                      |
| `[:dependencies:]`     | Exact package names declared in `dependencies`                       |
| `[:devDependencies:]`  | Exact package names declared in `devDependencies`                    |
| `[:peerDependencies:]` | Exact package names declared in `peerDependencies`                   |
| `[:relatives:]`        | Relative IDs (starting with `.`) and absolute POSIX or Windows paths |

The dependency macros are expanded from the selected host `package.json`.
The automatic lookup finds the calling project's package manifest, falling
back to the current working directory. `packageJsonCwd` sets the starting
directory explicitly; lookup proceeds upward from there.

#### Internal patterns and `!` patterns

- An unprefixed pattern marks matching IDs as **internal**. Those IDs do not
  match the resulting external regular expression; other IDs do.
- Prefix a pattern with `!` to explicitly match those IDs as **external**.
  This is how `[:auto:]` externalizes dependency and peer-dependency names.
- With only `!` patterns, the result matches just the explicitly listed
  external IDs.
- When internal and negated patterns are combined, the result matches IDs
  outside the internal patterns, plus IDs explicitly selected by `!`.

For example, bundle the host package's dependencies and peer dependencies,
while externalizing other IDs:

```ts
const external = internal(['[:dependencies:]', '[:peerDependencies:]'])
```

To externalize dependencies, dev dependencies, and peer dependencies by name:

```ts
const external = internal(['![:dependencies:]', '![:devDependencies:]', '![:peerDependencies:]'])
```

Keep relative imports and a workspace namespace internal, while treating
everything else as external:

```ts
const external = internal(['[:relatives:]', '@my-scope/**'])
```

`ignoreCase` sets the `i` flag on the generated regular expression. Its
default is `false`. If the selected manifest has no names for the requested
macros and no other patterns produce a regular expression, `internal()`
returns `undefined`.

| Option           | Default                                      | Description                                                                             |
| ---------------- | -------------------------------------------- | --------------------------------------------------------------------------------------- |
| `ignoreCase`     | `false`                                      | Make the generated regular expression case-insensitive.                                 |
| `packageJsonCwd` | Host project, then current working directory | Directory from which to search upward for the `package.json` used by dependency macros. |

## Performance

Using this package does **not** add a per-module JavaScript callback penalty.
When dependency macros are used, `internal()` reads the package manifest and
creates the regular expression when the config is evaluated; neither step runs
once per module. Rolldown accepts that regular expression directly, and its
string/regular-expression external matching runs in Rust. Rolldown therefore
does not need to cross from Rust into JavaScript for every module ID just to
test the pattern.

Regex matching itself still occurs for candidate module IDs. The performance
benefit is avoiding the repeated Rust-to-JavaScript calls required by a
function-valued `external` option. See Rolldown's
[external option reference](https://rolldown.rs/reference/InputOptions.external)
and the [change that moved string/regex matching to Rust](https://github.com/rolldown/rolldown/pull/6201).
