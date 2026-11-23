[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/procd/README.md) | **Russian**

# `@types-ubus/procd`

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Объявления типов для интерфейсов ubus службы OpenWrt `procd`: управление службами, сведения о системе и управление ею, операции с контейнерами и события hotplug.

```sh
npm i -D @types-ubus/procd
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет `procd`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Этот пакет содержит только типы и дополняет общие объявления методов и событий ubus. Экспортируемые подмодули: `container`, `hotplug`, `service` и `system`.
