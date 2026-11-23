**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/node/README.ru.md)

# @aak-utils/node

Node.js-specific helpers for filesystem and error handling.

```sh
npm i @aak-utils/node
```

```ts
import { isNodeError } from '@aak-utils/node'
import { detectFileLineEnding, exists, sed, writeFileAtomic } from '@aak-utils/node/fs'
```

The package targets Node.js and uses Node filesystem APIs.

## Root export

### `isNodeError(value, errorClass?)`

Type guard for Node.js errors. It defaults to checking `Error` and narrows a
matching value to `NodeJS.ErrnoException`, so fields such as `code` can be
checked safely. Pass a more specific error constructor as `errorClass` when
needed.

```ts
import { isNodeError } from '@aak-utils/node'
import { readFile } from 'node:fs/promises'

try {
  await readFile('config.json')
} catch (error) {
  if (isNodeError(error) && error.code === 'ENOENT') {
    // The file does not exist
  } else {
    throw error
  }
}
```

## Filesystem subpath

Import filesystem helpers from `@aak-utils/node/fs`.

### `exists(path)`

Asynchronous check that returns `true` when `fs.access()` succeeds and `false`
only when the path does not exist (`ENOENT`). Other filesystem errors, such as
permission errors, are rethrown rather than hidden.

### `detectFileLineEnding(filePath)`

Reads until the first line-feed byte and returns `'\n'` or `'\r\n'` according
to whether it is preceded by a carriage return. Returns `null` if the file
contains no line-feed.

### `sed(targetPath, mapFn, opts?)`

Applies a synchronous or asynchronous callback to each line and replaces the
file only if its contents change. The callback receives
`(line, index, { isFirst, isLast })` and can return:

- a string to keep or replace that line;
- a string array to emit multiple lines;
- `null` to remove the line.

The implementation locks the target while editing, writes through a temporary
file, and preserves the original file mode. A backup is created by default.

| Option      | Default | Description                                                         |
| ----------- | ------- | ------------------------------------------------------------------- |
| `backup`    | `true`  | Create a backup next to the original file when changes are written. |
| `backupExt` | `.bak`  | Backup suffix; a leading dot is added if omitted.                   |

```ts
await sed('config.txt', (line) => line.replaceAll('old', 'new'), {
  backup: false,
})
```

### Atomic writes

- `writeFileAtomic(path, data, options?)` — asynchronous atomic file write.
- `writeFileAtomicSync(path, data, options?)` — synchronous counterpart.
- `WriteFileAtomicOptions` — options type re-exported from
  [`write-file-atomic`](https://www.npmjs.com/package/write-file-atomic).

The package re-exports these implementations; consult the linked package for
the full write options and behavior.
