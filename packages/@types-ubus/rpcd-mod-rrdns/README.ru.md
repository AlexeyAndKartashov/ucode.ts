[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/rpcd-mod-rrdns/README.md) | **Russian**

# `@types-ubus/rpcd-mod-rrdns`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Объявления типов для объекта ubus `network.rrdns`, предоставляемого пакетом OpenWrt `rpcd-mod-rrdns`, включая метод обратного DNS-разрешения `lookup`.

```sh
npm i -D @types-ubus/rpcd-mod-rrdns
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет `rpcd-mod-rrdns`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Пакет содержит только типы и дополняет общий `IUbusMethods`; во время выполнения он не выполняет DNS-запросы.
