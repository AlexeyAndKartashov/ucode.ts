[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-owrt/owrt/README.md) | **Russian**

# `@types-owrt/owrt`

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Объявления типов для общих API OpenWrt, а также специфичных для ucode глобальных объектов и типов. Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-owrt/owrt
```

**Рантайм OpenWrt:** эти общие объявления не соответствуют одному конкретному пакету рантайма. Установите пакет OpenWrt, который предоставляет каждый используемый программой API. Если программа работает в ucode, также установите интерпретатор `ucode`. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Объявления включают общие системные метаданные, например `ISystem`, и типы, используемые другими пакетами объявлений OpenWrt. Пакеты, которым нужны эти типы, ссылаются на них автоматически.

## Экспорты

- `@types-owrt/owrt` — глобальные объявления.
- `@types-owrt/owrt/types` — повторно используемые экспортируемые типы.

Пакет описывает API OpenWrt для TypeScript; это не библиотека рантайма Node.js или браузера.
