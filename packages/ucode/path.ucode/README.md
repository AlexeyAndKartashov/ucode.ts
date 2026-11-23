**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/ucode/path.ucode/README.ru.md)

# `path.ucode`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

A ucode library with POSIX-style path helpers modeled
after the Node.js `path` module. It is written in TypeScript and built for the
**[ucode](https://ucode.mein.io/) runtime**, not Node.js. Paths use `/` separators only.

## Important: source is not ucode

The source in this package is still JavaScript/TypeScript targeting ucode; it is
not ready-to-run ucode. Transform it with
[`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/js2uc)
or [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/rolldown-plugin-js2uc).
Prefer the plugin: it is already integrated and configured in
[`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/rolldown).

```ts
import { basename, join, normalize, resolve } from 'path.ucode'
```

The package ships `dist/path.uc.js` (ucode ESM) and `dist/path.uc.d.ts`
(types). Any package that imports it must resolve that module at runtime.

## API

### `isAbsolute(p)`

Returns `true` when `p` starts with `/`.

### `isRelative(p)`

Returns `true` when `p` does not start with `/`.

### `normalize(p)`

Collapses redundant separators, `.` and `..` segments. Always returns a
normalized string: `''` becomes `'.'`, and a trailing separator is removed.
For absolute paths, `..` never goes above the root.

```ts
normalize('') // '.'
normalize('a//b/./c/../d/') // 'a/b/d'
normalize('/a/../../b') // '/b'
```

### `resolve(...args)`

Resolves segments from right to left until an absolute segment is found, then
normalizes the result. When no absolute segment is present, the current working
directory (`getcwd()` from the `fs` module) is prepended, so the result is
always absolute.

```ts
resolve('a', 'b') // '<cwd>/a/b'
resolve('a', '/b') // '/b'
```

### `relative(from, to)`

Returns the path from `from` to `to`. Both arguments are resolved first. Returns
an empty string when the paths are equal, and relative paths without a leading
`./` otherwise.

```ts
relative('/a/b', '/a/c') // '../c'
relative('/a/b', '/a/b') // ''
```

### `join(...args)`

Joins non-empty arguments with `/` and normalizes the result. Empty and other
falsy arguments are ignored.

```ts
join('/a', 'b', 'c') // '/a/b/c'
join('a', '', 'b') // 'a/b'
```

### `basename(p, ext?)`

Returns the last segment of a normalized path. When `ext` is given and the
basename ends with it, that suffix is removed.

```ts
basename('/a/b/c.txt') // 'c.txt'
basename('/a/b/c.txt', '.txt') // 'c'
```

### `extname(p)`

Returns the extension of the basename, including the leading dot. Returns `''`
when there is no extension, and for `.` and `..`; dotfiles such as `.bashrc`
have no extension.

```ts
extname('a.tar.gz') // '.gz'
extname('.bashrc') // ''
extname('a/b/') // ''
```
