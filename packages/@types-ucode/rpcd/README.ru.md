[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/rpcd/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/rpcd`

Объявления типов для среды ucode, предоставляемой [rpcd](https://github.com/openwrt/rpcd): глобальных констант `UBUS_STATUS_*` и типа карты объектов `RPCD`.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/rpcd
```

**Рантайм OpenWrt:** нужны `ucode` и `rpcd`. Для запуска программ ucode на маршрутизаторе установите интерпретатор `ucode`; пакет `rpcd` также должен быть установлен. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
function check(status) {
  if (status === UBUS_STATUS_OK) return
  die(sprintf('ubus error %d\n', status))
}
```

Глобальные объекты доступны в ucode-скриптах rpcd; пакет не объявляет импортируемый модуль.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

### Константы

`UBUS_STATUS_OK`, `UBUS_STATUS_INVALID_COMMAND`, `UBUS_STATUS_INVALID_ARGUMENT`, `UBUS_STATUS_METHOD_NOT_FOUND`, `UBUS_STATUS_NOT_FOUND`, `UBUS_STATUS_NO_DATA`, `UBUS_STATUS_PERMISSION_DENIED`, `UBUS_STATUS_TIMEOUT`, `UBUS_STATUS_NOT_SUPPORTED`, `UBUS_STATUS_UNKNOWN_ERROR`, `UBUS_STATUS_CONNECTION_FAILED`, `UBUS_STATUS_NO_MEMORY`, `UBUS_STATUS_PARSE_ERROR` и `UBUS_STATUS_SYSTEM_ERROR`.

### Типы

`RPCD` сопоставляет имена объектов ubus с их реализациями, используя тип `UbusObjectImpl` из `ubus`.
