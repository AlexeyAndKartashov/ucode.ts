[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/acme-common/README.md) | **Russian**

# `@types-ubus/acme-common`

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Объявления типов для событий службы ubus пакета OpenWrt `acme-common`. Пакет расширяет общий тип `IUbusProcdServiceEvents`, добавляя события `acme.renew` и `acme.issue`. Предназначен **только для проверки типов**.

```sh
npm i -D @types-ubus/acme-common
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет пакет `acme-common`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Объявления зависят от общих типов OpenWrt и ubus для procd и добавляют пакет `acme-common` в метаданные пакетов OpenWrt. Они не реализуют и не устанавливают службу рантайма.
