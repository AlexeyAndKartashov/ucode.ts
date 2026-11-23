[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-pkgen/README.md) | **Russian**

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-pkgen`

Объявления типов для модуля ucode `pkgen`. Он создаёт криптографические ключи и самоподписанные сертификаты или сертификаты, подписанные центром сертификации, и экспортирует их в форматах PEM, DER или PKCS#12.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-pkgen
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-pkgen`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { generate_key, load_key } from 'pkgen'

const key = generate_key({ type: 'ec' })
const loaded = load_key('-----BEGIN PRIVATE KEY-----...')
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-pkgen`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode.ts#readme).

## API

- `load_key(key, pub?, passwd?)` — загружает ключ в формате PEM или DER.
- `generate_key({ type })` — создаёт ключ RSA или EC. У результата доступны методы `pem()` и `der()`.
- `generate_cert(params)` — создаёт сертификат X.509.
- `cert_info(cert)` — возвращает версию, издателя, субъект, срок действия и серийный номер одного или нескольких PEM-сертификатов либо одного DER-сертификата.
- `generate_pkcs12(params)` — объединяет ключ и сертификат, а также, при необходимости, сертификаты CA в контейнер PKCS#12.
- `errno()`, `error()` — возвращают код и описание ошибки.
