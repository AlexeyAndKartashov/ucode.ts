**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/cli-cache/README.ru.md)

# @aak-utils/cli-cache

Node.js helpers for caching per-file processing results in command-line tools.
`FilesCache` wraps `file-entry-cache` with content- or metadata-based change
detection and optional extra data that participates in the cache key.

```sh
npm i @aak-utils/cli-cache
```

```ts
import { FilesCache } from '@aak-utils/cli-cache'

const cache = new FilesCache('.cache/files.json', 'content', { version: 1 })
if (!cache.isEntryExists('src/index.ts')) {
  // Process the changed file, then record it:
  cache.updateEntry('src/index.ts')
}
```

`FilesCache` also exposes descriptor lookup, removal, cache-file deletion,
reconciliation, and cleanup methods. Choose `'content'` to hash file contents
or `'metadata'` to use modification times.
