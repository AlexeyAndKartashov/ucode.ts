[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/create-hash/README.md) | **Russian**

# @aak-utils/create-hash

Небольшая утилита Node.js, создающая детерминированную строку хеша из входного текста.

```sh
npm i @aak-utils/create-hash
```

```ts
import { createHash } from '@aak-utils/create-hash'

const key = createHash('input to identify')
```

Пакет экспортирует функцию `createHash(source: string): string`; для вычисления хеша внутри используется алгоритм `sdbm`.
