**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/json-file/README.ru.md)

# @aak-utils/json-file

Node.js helper for reading and writing JSON files, with optional `.zst`
compressed storage. `JsonFile<T>` caches the parsed value and supports loading,
saving, checking file existence, and switching between compressed and plain
file representations.

```sh
npm i @aak-utils/json-file
```

```ts
import { JsonFile } from '@aak-utils/json-file'

const file = await JsonFile.getInstance<{ count: number }>('state.json')
const state = (await file.read()) ?? { count: 0 }
await file.save({ count: state.count + 1 })
```

`JsonFile.getInstance(path, { compressed: true })` selects compressed storage.
Only JSON-compatible values are supported.
