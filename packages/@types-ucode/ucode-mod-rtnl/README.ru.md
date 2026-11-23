[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-rtnl/README.md) | **Russian**

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

> **НЕПОЛНАЯ РЕАЛИЗАЦИЯ:** объявления этого модуля пока охватывают не весь API. Запросы и полезные данные сообщений netlink имеют тип `unknown`; константы команд, групп и атрибутов пока не экспортируются.

# `@types-ucode/ucode-mod-rtnl`

Объявления типов для модуля ucode `rtnl`, предоставляющего доступ к API маршрутизации Linux через netlink.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-rtnl
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-rtnl`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { error, request } from 'rtnl'

const result = request(18 /* RTM_GETLINK */)
if (result == null) warn(error())
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-rtnl`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode.ts#readme).

## API

- `request(cmd, flags?, payload?)` — отправляет запрос netlink. Тип ответа пока `unknown`.
- `listener(callback, cmds, groups?)` — подписывается на события netlink. Тип поля события `msg` пока `unknown`.
- `error()` — возвращает последнюю ошибку.

Это низкоуровневый модуль: команды и группы задаются числовыми значениями из заголовочных файлов Linux netlink. Экспортируемые типы `TNlAttrFlag` и `TNlAttrDataType` описывают флаги атрибутов и типы их полезных данных.
