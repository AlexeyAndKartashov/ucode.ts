[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-resolv/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-resolv`

Объявления типов для модуля ucode `resolv`. Он выполняет DNS-запросы для распространённых типов записей.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-resolv
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-resolv`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { query } from 'resolv'

const result = query('example.com', { type: ['A', 'AAAA'] })
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-resolv`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

- `query(names, options?)` — выполняет запрос для одного или нескольких доменных имён. Возвращает записи, сгруппированные по домену и типу записи, либо `rcode` в случае ошибки запроса.
- `error()` — возвращает и очищает последнее сообщение об ошибке.

Поддерживаемые типы записей: `A`, `AAAA`, `CNAME`, `MX`, `NS`, `PTR`, `SOA`, `SRV`, `TXT`, `ANY`.

Экспортируемые типы описывают форму ответа и структуры отдельных записей: `TResolvResponse`, `IBaseRecords`, `IMXRecord`, `ISRVRecord`, `ISOARecord`, `TRecordType`, `TResponseCode` и `IQueryOptions`.
