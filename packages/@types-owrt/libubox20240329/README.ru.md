[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-owrt/libubox20240329/README.md) | **Russian**

# `@types-owrt/libubox20240329`

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Объявления типов для выбранных API [libubox](https://git.openwrt.org/project/libubox/), используемых в OpenWrt, включая формат `json_script`. Пакет предназначен **только для проверки типов** и не содержит реализации рантайма.

```sh
npm i -D @types-owrt/libubox20240329
```

**Рантайм OpenWrt:** объявления описывают API libubox. Установите соответствующий пакет libubox для вашей прошивки; в названии бинарного пакета OpenWrt может присутствовать суффикс версии ABI. Если программа работает в ucode, также установите интерпретатор `ucode`. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Используйте этот пакет вместе с объявлениями OpenWrt в проекте TypeScript, проверяющем код для прошивки:

```ts
import type { TJsonScript } from '@types-owrt/libubox20240329/json-script'
```

## Экспорты

- `@types-owrt/libubox20240329` — объявления из `index.d.ts`.
- `@types-owrt/libubox20240329/json-script` — типы скриптов JSON libubox.

Объявления основаны на API и примерах upstream libubox; пакет не устанавливает и не включает libubox.
