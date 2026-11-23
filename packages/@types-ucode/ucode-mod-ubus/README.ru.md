[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-ubus/README.md) | **Russian**

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-ubus`

Объявления типов для модуля ucode `ubus`. Он позволяет находить и вызывать процедуры ubus, подписываться на события, публиковать объекты и уведомления.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-ubus
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-ubus`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { connect } from 'ubus'

const conn = connect()
const objects = conn?.list()
if (objects === null) warn('cannot connect to ubus')
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-ubus`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode.ts#readme).

## API

### Подключение

- `connect(socket?, timeout?)` — возвращает `IUbusConnection`.
- `open_channel(fd)` — создаёт канал поверх существующего файлового дескриптора.
- `guard(handler?)` — получает или задаёт глобальный обработчик исключений.
- `error(numeric?)` — возвращает последнюю ошибку ubus.

`IUbusConnection` предоставляет методы `call`, `list`, `defer`, `event`, `listener`, `publish`, `remove`, `subscriber` и `disconnect`.

### Типы

`IUbusObject`, `IUbusRequest`, `IUbusChannel`, `IUbusNotify`, `IUbusListener`, `IUbusSubscriber`, `IUbusDeferred`, `UbusObjectImpl` и `UbusMethodImpl`.

### Коды состояния

`STATUS_OK`, `STATUS_INVALID_COMMAND`, `STATUS_INVALID_ARGUMENT`, `STATUS_METHOD_NOT_FOUND`, `STATUS_NOT_FOUND`, `STATUS_NO_DATA`, `STATUS_PERMISSION_DENIED`, `STATUS_TIMEOUT`, `STATUS_NOT_SUPPORTED`, `STATUS_UNKNOWN_ERROR`, `STATUS_CONNECTION_FAILED`, `STATUS_NO_MEMORY`, `STATUS_PARSE_ERROR`, `STATUS_SYSTEM_ERROR` и `SYSTEM_OBJECT_ACL`.
