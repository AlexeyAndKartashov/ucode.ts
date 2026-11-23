[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/umdns/README.md) | **Russian**

# `@types-ubus/umdns`

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Объявления типов для объекта ubus `umdns`, предоставляемого службой mDNS в OpenWrt, включая методы настройки, отправки запросов и получения записей.

```sh
npm i -D @types-ubus/umdns
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет `umdns`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Объявления дополняют общий `IUbusMethods`; рантайм mDNS пакет не предоставляет.
