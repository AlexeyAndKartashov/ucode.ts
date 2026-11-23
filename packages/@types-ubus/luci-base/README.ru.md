[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/luci-base/README.md) | **Russian**

# `@types-ubus/luci-base`

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Объявления типов для методов и событий ubus, предоставляемых пакетом OpenWrt `luci-base`, в том числе для объекта `luci`. Пакет предназначен **только для проверки типов**; исполняемого кода LuCI он не содержит.

```sh
npm i -D @types-ubus/luci-base
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет пакет `luci-base`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Пакет дополняет общие объявления `IUbusMethods`. Экспорт `@types-ubus/luci-base/luci` содержит интерфейс `IUbusMethodsLuci`.
