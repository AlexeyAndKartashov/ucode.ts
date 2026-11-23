**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/create-hash/README.ru.md)

# @aak-utils/create-hash

Small Node.js utility that creates a deterministic hash string from input text.

```sh
npm i @aak-utils/create-hash
```

```ts
import { createHash } from '@aak-utils/create-hash'

const key = createHash('input to identify')
```

The package exports `createHash(source: string): string` and uses `sdbm` under the hood.
