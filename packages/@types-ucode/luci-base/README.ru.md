[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/luci-base/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/luci-base`

Объявления типов для базовых модулей [LuCI](https://github.com/openwrt/luci): `luci.core`, `luci.dispatcher`, `luci.http`, `luci.runtime`, `luci.sys`, `luci.version` и `luci.zoneinfo`.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/luci-base
```

**Рантайм OpenWrt:** `ucode`, `luci-base`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модулей, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { translate } from 'luci.core'
import { urlencode } from 'luci.http'
import { revision } from 'luci.version'
```

В OpenWrt модули предоставляются пакетом `luci-base`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

- `luci.core` — переводы (`load_catalog`, `close_catalog`, `change_catalog`, `get_translations`, `translate`, `ntranslate`), а также `hash`, `getspnam`, `getpwnam`, `crypt`, `getuid`, `setuid`, `getgid`, `setgid`, `kill`, `uname`, `sysinfo`, `statvfs`.
- `luci.dispatcher` — экспорт по умолчанию `dispatcher(http, path)`.
- `luci.http` — разбор тела запроса (`parse_message_body`, `mimedecode_message_body`, `urldecode_message_body`), работа со строкой запроса (`urlencode`, `urldecode`, `urlencode_params`, `urldecode_params`, `build_querystring`), тип запроса `TLuciHttp` и константа `HTTP_MAX_CONTENT`.
- `luci.runtime` — контекст рантайма LuCI, экспортируемый по умолчанию.
- `luci.sys` — `process_list`, `conntrack_list`, `init_list`, `init_index`, `init_enabled`, `init_action`.
- `luci.version` — `revision` и `branch`.
- `luci.zoneinfo` — таблица часовых поясов, экспортируемая по умолчанию.
