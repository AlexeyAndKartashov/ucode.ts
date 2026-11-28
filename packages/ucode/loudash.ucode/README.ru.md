[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/ucode/loudash.ucode/README.md) | **Russian**

# `loudash.ucode`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Небольшой набор общих хэлперов для значений, чисел, JSON, base64, `Map` и `Set` в рантайме **[ucode](https://ucode.mein.io/)**. API рассчитан на проекты TypeScript для ucode и не использует глобальные объекты Node.js или браузера.

## Важно: исходный код ещё не является кодом ucode

Исходники этого пакета написаны на JavaScript/TypeScript с расчётом на ucode; их нельзя запускать в ucode напрямую. Преобразуйте их с помощью [`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/js2uc/README.ru.md) или [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc/README.ru.md). Рекомендуется плагин: он уже интегрирован и настроен в [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown/README.ru.md).

```sh
npm i loudash.ucode
```

```ts
import { isJson, isNonNullable, newMap } from 'loudash.ucode'
```

Пакет также ре-экспортирует все вспомогательные типы из
[`@ucode-ts/types`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/types)
через `loudash.ucode/types`:

```ts
import type { Brand, Json, Maybe, Prettify } from 'loudash.ucode/types'
```

Корневая точка входа также подключает глобальные объекты совместимости с ucode. Если нужны только они, используйте отдельный подмодуль `loudash.ucode/globals`.
