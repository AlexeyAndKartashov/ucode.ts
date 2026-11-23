**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@aak-utils/fs-search/README.ru.md)

# @aak-utils/fs-search

Node.js asynchronous file search built on `fast-glob`. The `search` async
generator accepts glob patterns, ignore patterns or ignore files, a working
directory, and a concurrency limit. It yields matching paths without following
symbolic links and removes duplicate results.

```sh
npm i @aak-utils/fs-search
```

```ts
import { search } from '@aak-utils/fs-search'

for await (const file of search({
  pattern: ['src/**/*.ts', '!src/generated/**'],
  cwd: process.cwd(),
})) {
  console.log(file)
}
```

The package also exports the `SearchOptions` and `FastGlobOptions` types. For a
ready-to-use command-line interface, see `searchfiles`.
