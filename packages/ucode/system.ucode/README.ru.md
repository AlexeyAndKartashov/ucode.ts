[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/ucode/system.ucode/README.md) | **Russian**

# `system.ucode`

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Библиотека общих утилит для рантайма **[ucode](https://ucode.mein.io/)**. Она предоставляет обёртку для ошибок и проверки ошибок, форматирование длительности, проверку файлов на исполняемость, сведения о пользователях, запуск и экранирование shell-команд, функции для сигналов и пространство имён `console` для журналирования.

## Важно: исходный код ещё не является кодом ucode

Исходники этого пакета написаны на JavaScript/TypeScript с расчётом на ucode; их нельзя запускать в ucode напрямую. Преобразуйте их с помощью [`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/js2uc/README.ru.md) или [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/rolldown-plugin-js2uc/README.ru.md). Рекомендуется плагин: он уже интегрирован и настроен в [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/rolldown/README.ru.md).

```sh
npm i system.ucode
```

```ts
import { formatDuration, isExecutable, shellquote } from 'system.ucode'
import { console } from 'system.ucode'

console.log(formatDuration(1500))
```

Этот пакет предназначен для ucode, а не для Node.js или браузера. Некоторые функции используют возможности рантайма OpenWrt/ucode и должны вызываться именно в этой среде.
