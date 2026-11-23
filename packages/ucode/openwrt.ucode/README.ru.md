[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/ucode/openwrt.ucode/README.md) | **Russian**

# `openwrt.ucode`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Библиотека утилит OpenWrt для рантайма **[ucode](https://ucode.mein.io/)**. Она объединяет функции для получения сведений о плате, сети и хранилище, работы с пользователями и группами, светодиодами и системными метаданными, перезагрузки конфигурации, а также управления простыми службами и службами под управлением procd.

## Важно: исходный код ещё не является кодом ucode

Исходники этого пакета написаны на JavaScript/TypeScript с расчётом на ucode; их нельзя запускать в ucode напрямую. Преобразуйте их с помощью [`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/js2uc/README.ru.md) или [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc/README.ru.md). Рекомендуется плагин: он уже интегрирован и настроен в [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown/README.ru.md).

```sh
npm i openwrt.ucode
```

```ts
import { getBoard, networkGetIpAddr, reloadConfig } from 'openwrt.ucode'
```

Функции обращаются к системным возможностям и конфигурации OpenWrt; это не переносимые утилиты Node.js. Перед вызовом операций, изменяющих состояние системы, проверьте сигнатуры функций и требования целевой прошивки.
