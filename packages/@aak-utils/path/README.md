**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/path/README.ru.md)

# @aak-utils/path

Path helpers for Node.js. It converts file URLs to paths, formats paths for
POSIX, Windows, or the current system, works with trailing directory marks, and
checks whether one directory contains another.

```sh
npm i @aak-utils/path
```

```ts
import { formatPath, isSubDirectory } from '@aak-utils/path'
```

## API

### `__dirname(meta)`

Returns the directory of the current module. Uses `import.meta.dirname` when the
runtime provides it and falls back to converting `meta.url`.

```ts
import { __dirname } from '@aak-utils/path'

const here = __dirname(import.meta)
```

### `formatPath(entry, opts?)`

Normalizes a path or file URL and returns it as a string. Directory marks
(trailing separators) are preserved by default.

| Option              | Values                               | Default         |
| ------------------- | ------------------------------------ | --------------- |
| `type`              | `'asis'`, `'relative'`, `'absolute'` | `'asis'`        |
| `compat`            | `'portable'`, `'system'`, `'posix'`  | `'portable'`    |
| `saveDirectoryMark` | `boolean`                            | `true`          |
| `cwd`               | `string`                             | `process.cwd()` |

- `type`: `'asis'` only normalizes; `'absolute'` resolves against `cwd`;
  `'relative'` makes the path relative to `cwd` and returns `'.'` for the
  directory itself.
- `compat`: `'portable'` uses `/` separators, `'system'` uses the current
  platform separator, `'posix'` uses `/` and rewrites a Windows drive root such
  as `D:/` to `/d/`.
- `saveDirectoryMark`: keeps a trailing separator when the input had one.
  With `false`, the mark is removed.

```ts
formatPath('D:\\work\\src', { compat: 'posix' })
// '/d/work/src'

formatPath('file:///home/user/a/../b/', { compat: 'posix' })
// '/home/user/b/'

formatPath('src/../lib/index.ts', { compat: 'posix' })
// 'lib/index.ts'

formatPath('dist', { type: 'relative' })
// 'dist' (relative to process.cwd())
```

A URL input is converted with `normalizeFileUrl`; percent-encoded characters are
decoded.

### `normalizeFileUrl(entry)`

Converts a `file:` URL or string to a plain path and decodes percent-encoded
characters. A leading slash before a Windows drive is removed. Other values are
returned unchanged.

```ts
normalizeFileUrl('file:///home/a%20b')
// '/home/a b'

normalizeFileUrl('file:///C:/work')
// 'C:/work'
```

### `isSubDirectory(parent, child)`

Returns `true` when `child` is inside `parent`. A directory is not a
subdirectory of itself. Comparing paths does not resolve symlinks.

```ts
isSubDirectory('/repo', '/repo/src') // true
isSubDirectory('/repo', '/repo') // false
isSubDirectory('/repo', '/repository') // false
```

### Directory marks

These helpers treat a trailing separator as a "this is a directory" mark.

- `isMarkedAsDirectory(entry, sep?)` — `true` when `entry` ends with `sep`, or
  with either `/` or `\` when `sep` is omitted.
- `markAsDirectory(entry, sep?)` — appends `/` unless the entry is already
  marked. The appended separator is always `/`, even when `sep` is passed; `sep`
  only affects the check.
- `removeDirectoryMark(entry, sep?)` — removes one trailing separator when the
  entry is marked.

```ts
markAsDirectory('a/b') // 'a/b/'
markAsDirectory('a/b/') // 'a/b/'
removeDirectoryMark('a/b/') // 'a/b'
```
