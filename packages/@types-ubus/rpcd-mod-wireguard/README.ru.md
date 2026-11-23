[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/rpcd-mod-wireguard/README.md) | **Russian**

# `@types-ubus/rpcd-mod-wireguard`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Объявления типов для объекта ubus `wireguard`, предоставляемого пакетом OpenWrt `rpcd-mod-wireguard`, в том числе для получения состояния устройств и сведений об узлах.

```sh
npm i -D @types-ubus/rpcd-mod-wireguard
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет `rpcd-mod-wireguard`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Пакет дополняет общий `IUbusMethods` и содержит только объявления; он не настраивает WireGuard и не отправляет запросы к нему во время выполнения.
