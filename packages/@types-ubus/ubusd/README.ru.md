[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/ubusd/README.md) | **Russian**

# `@types-ubus/ubusd`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Объявления типов для метаданных пакета демона ubus и генерируемых им событий, включая добавление и удаление объектов, а также события последовательности ACL. Пакет предназначен **только для проверки типов** и не реализует и не запускает демон ubus.

```sh
npm i -D @types-ubus/ubusd
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет пакет `ubus`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Эти объявления дополняют типы `IUbusEvents` и `ISystemPackages` из общих объявлений OpenWrt и ubus.
