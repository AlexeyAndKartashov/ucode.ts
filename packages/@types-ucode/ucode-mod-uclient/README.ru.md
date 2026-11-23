[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-uclient/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-uclient`

Объявления типов для модуля ucode `uclient`. Он предоставляет привязки HTTP-клиента, построенные на библиотеке OpenWrt uclient.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-uclient
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-uclient`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { create } from 'uclient'

const client = create('https://example.com/', null, {
  data_read() {},
  get_post_data() {
    return ''
  },
  data_eof() {},
  header_done() {},
  error(code) {
    warn(sprintf('request failed: %d', code))
  },
})

client.request('GET', null)
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-uclient`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

- `create(url, auth, callbacks)` — создаёт клиент.
- `_new(url, auth, callbacks)` — тот же конструктор под псевдонимом `new`, используемым в ucode.

Обратные вызовы: `data_read`, `get_post_data`, `data_eof`, `header_done`, `error`.

Созданный объект `IUclient` предоставляет методы `free`, `ssl_init`, `set_url`, `set_proxy_url`, `set_timeout`, `get_headers`, `connect`, `disconnect`, `request`, `redirect`, `status` и `read`.
