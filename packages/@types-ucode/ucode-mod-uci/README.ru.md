[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-uci/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-uci`

Объявления типов для модуля `uci` рантайма [ucode](https://ucode.mein.io/). Модуль использует библиотеку OpenWrt [libuci](https://github.com/openwrt/uci) для чтения и изменения файлов конфигурации UCI.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма. Он описывает модуль, реализуемый в OpenWrt пакетом `ucode-mod-uci`.

```sh
npm i -D @types-ucode/ucode-mod-uci
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-uci`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Объявления используют `declare module 'uci'`, поэтому для применения типов достаточно импортировать модуль:

```ts
import { cursor } from 'uci'

const ctx = cursor()
const hostname = ctx?.get_first('system', 'system', 'hostname')
```

Поддерживается и импорт пространства имён:

```ts
import * as uci from 'uci'

const hostname = uci.cursor()?.get_first('system', 'system', 'hostname')
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-uci`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

### `error()`

Возвращает описание последней ошибки либо `null`, если ошибки нет.

### `cursor(config_dir?, delta_dir?, config2_dir?, flags?)`

Создаёт курсор UCI — контекст для загрузки, чтения и изменения конфигурации. По умолчанию `config_dir` равен `/etc/config`, `delta_dir` — `/tmp/.uci`, а `config2_dir` — `/var/run/uci`. При ошибке, например если каталог конфигурации указан неверно, функция может вернуть `null`.

Созданный курсор (`IUciCursor`) предоставляет:

- `load()`, `unload()`, `save()`, `commit()`, `revert()`
- `get()`, `get_all()`, `get_first()`
- `add()`, `set()`, `delete()`, `rename()`, `reorder()`
- `list_append()`, `list_remove()`
- `changes()`, `configs()`, `foreach()`
- `error()`

В файлах объявлений к каждому методу приложена документация JSDoc с аргументами, возвращаемым значением и примерами.
