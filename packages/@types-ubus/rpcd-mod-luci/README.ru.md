[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/rpcd-mod-luci/README.md) | **Russian**

# `@types-ubus/rpcd-mod-luci`

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Объявления типов для объекта ubus `luci-rpc`, предоставляемого пакетом OpenWrt `rpcd-mod-luci`. Они описывают вспомогательные RPC-вызовы LuCI для получения сведений о сети, беспроводных устройствах и узлах.

```sh
npm i -D @types-ubus/rpcd-mod-luci
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет `rpcd-mod-luci`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Пакет содержит только типы и дополняет общий `IUbusMethods`. Подмодуль `luci-rpc` экспортирует интерфейс `IUbusMethodsLuciRpc`.
