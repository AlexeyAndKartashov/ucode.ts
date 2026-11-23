[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/ucode/flatry.ucode/README.md) | **Russian**

# `flatry.ucode`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Небольшая библиотека обработки ошибок через результаты для рантайма **[ucode](https://ucode.mein.io/)**.

`flatry` вызывает функцию обратного вызова и возвращает кортеж, содержащий либо её результат, либо нормализованный объект `Error`. Функции `ok` и `fail` создают соответствующие варианты результата.

## Важно: исходный код ещё не является кодом ucode

Исходники этого пакета написаны на JavaScript/TypeScript с расчётом на ucode; их нельзя запускать в ucode напрямую. Преобразуйте их с помощью [`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/js2uc/README.ru.md) или [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc/README.ru.md). Рекомендуется плагин: он уже интегрирован и настроен в [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown/README.ru.md).

```sh
npm i flatry.ucode
```

```ts
import { flatry } from 'flatry.ucode'

const [error, value] = flatry(() => doWork())
if (error) {
  // Handle the normalized Error
} else {
  // Use value
}
```

При успехе возвращается `[null, value]`, при ошибке — `[error, null]`. Для нормализации ошибок этот пакет использует `system.ucode`.
