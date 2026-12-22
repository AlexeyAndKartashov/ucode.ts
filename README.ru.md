[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/README.md) | **Russian**

# ucode.ts

[ucode](https://ucode.mein.io/) — небольшой синхронный язык сценариев для Linux. OpenWrt использует его в системных компонентах, например в межсетевом экране и веб-интерфейсе. Лёгкая рантайм, встроенный тип данных JSON и системные модули делают ucode удобным для автоматизации маршрутизаторов.

[TypeScript](https://www.typescriptlang.org/) добавляет к JavaScript статическую типизацию и поддержку редакторов, помогая находить ошибки до запуска программы.

Проект `ucode.ts` связывает TypeScript с ucode: предоставляет совместимые с ucode объявления типов и конфигурации, проверки совместимости, а также инструменты для преобразования и сборки поддерживаемого подмножества TypeScript/JavaScript в ucode. В результате разработчик получает возможности редактора и проверки типов TypeScript, а на маршрутизатор можно установить готовую программу для ucode без рантайма JavaScript.

Этот проект не входит в официальную экосистему OpenWrt.

Монорепозиторий содержит пакеты рабочей области, версии которых управляются независимо:

- `packages/@types-ucode/` — объявления типов для ucode и его модулей рантайма.
- `packages/@types-ubus/` — объявления объектов и методов ubus.
- `packages/@types-owrt/` — общие объявления API OpenWrt и libubox.
- `packages/ucode/` — библиотеки для рантайма ucode.
- `packages/@ucode-ts/` — конфигурации TypeScript, преобразования и хэлперы Rolldown для ucode.
- `packages/@aak-core/` и `packages/@aak-utils/` — общие инструменты, конфигурации и утилиты для Node.js.

В каталоге каждого пакета находится отдельный README с настройкой, экспортируемым API и примерами использования именно этого пакета. Пакеты объявлений типов предназначены только для проверки типов: они не устанавливают и не реализуют соответствующие API OpenWrt.

## Быстрый старт

Полный пример проекта см. в [репозитории `ucode-ts-example`](https://github.com/alexeyandkartashov/ucode-ts-example).

Установите [Node.js 24.16.x](https://nodejs.org/), затем создайте проект и добавьте в его зависимости typescript, объявления типов ucode и инструменты сборки:

```sh
mkdir router-script
cd router-script
npm init
npm i -D typescript @types/node @types-ucode/ucode @aak-core/tsconfig @aak-core/eslint @ucode-ts/tsconfig @ucode-ts/eslint @ucode-ts/rolldown eslint rolldown
```

Укажите `"type": "module"` в `package.json`. Добавьте скрипты для проверки проектов, на которые ссылается корневая конфигурация TypeScript, и для сборки программы ucode:

```json
{
  "type": "module",
  "scripts": {
    "check": "tsc --build && eslint --flag unstable_native_nodejs_ts_config .",
    "build": "rolldown -c rolldown.config.ts",
    "build:watch": "rolldown -c rolldown.config.ts -w"
  }
}
```

Используйте корневой `tsconfig.json` как конфигурацию решения со ссылками на два отдельных проекта TypeScript. Тогда IDE сможет обнаружить оба проекта и применять настройки, соответствующие каждому файлу: `tsconfig.ucode.json` — для приложения, работающего в ucode, а `tsconfig.tooling.json` — для инструментов Node.js, например конфигураций Rolldown и ESLint.

Корневой `tsconfig.json`:

```json
{
  "files": [],
  "references": [{ "path": "./tsconfig.ucode.json" }, { "path": "./tsconfig.tooling.json" }]
}
```

Создайте `tsconfig.ucode.json` для приложения:

```json
{
  "extends": "@ucode-ts/tsconfig/program.json",
  "include": ["src"]
}
```

Для программы ucode используйте `@ucode-ts/tsconfig/program.json`, а для библиотеки — `@ucode-ts/tsconfig/lib.json`.

Создайте `tsconfig.tooling.json` для инструментов Node.js:

```json
{
  "extends": "@aak-core/tsconfig/node/tooling.json"
}
```

Создайте `eslint.config.ts`, чтобы применять общие правила ESLint к
инструментам Node.js, а правила совместимости с ucode — только к исходникам
приложения. `@ucode-ts/eslint` экспортирует `base` для собственного выбора
файлов, `lib` для исходников в `src/` и конфигурацию по умолчанию для исходников
в `ts/`:

```ts
import core from '@aak-core/eslint'
import { base } from '@ucode-ts/eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(
  {
    files: ['*.config.ts', 'scripts/**/*.ts'], // Укажите шаблоны файлов инструментов Node.js.
    extends: core,
  },
  {
    files: ['src/**/*.ts'], // Укажите шаблон, соответствующий всем исходникам ucode.
    extends: base,
  },
)
```

Так правила совместимости с ucode не применяются к инструментам Node.js, а к исходникам инструментов применяются общие правила. Скрипт `check` запускает ESLint для всего проекта. Для ручного запуска используйте `npx eslint --flag unstable_native_nodejs_ts_config .` (или `pnpm exec` вместо `npx`); этот флаг позволяет Node.js нативно загружать `eslint.config.ts`.

Создайте `rolldown.config.ts`, чтобы собрать исполняемую программу ucode:

```ts
import { defineConfigUcodeProgram } from '@ucode-ts/rolldown'

export default defineConfigUcodeProgram({ input: 'src/app.ts' })
// for multi-app build:
// export default [defineConfigUcodeProgram({ input: 'src/app.ts' }), defineConfigUcodeProgram({ input: 'src/service.ts' })]
```

Добавьте файл `src/main.ts`:

```ts
print('Hello from OpenWrt')
```

При необходимости добавьте в проект соответствующие пакеты [`@types-ucode/*`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/), [`@types-ubus/*`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/) или [`@types-owrt/*`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-owrt/). Эти наборы рассчитаны на среду ucode: её глобальные объекты и модули отличаются от Node.js и браузеров.

Запустите `npm check` и `npm build`, чтобы проверить типы и собрать программу. Rolldown поместит собранную программу с шебангом ucode (`#!/usr/bin/env ucode`) в каталог `dist/`. Скопируйте её на маршрутизатор и запустите командой `ucode` (или непосредственно как исполняемый файл). На маршрутизаторе должны быть установлены `ucode` и все модули рантайма, которые импортирует программа. Если используются API за пределами встроенных возможностей ucode, добавьте соответствующие пакеты `@types-ucode/*`, `@types-ubus/*` или `@types-owrt/*` как зависимости для разработки. Объявления предоставляют только типы, а не реализацию на маршрутизаторе.

### Установка пакетов рантайма в OpenWrt

Пакеты объявлений типов устанавливаются на компьютере разработчика для проверки типов и ничего не устанавливают на маршрутизатор. Для каждого используемого API установите пакет, предоставляющий соответствующую реализацию. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; в README пакета объявлений типов могут также указываться дополнительные пакеты `ucode-mod-*` или пакеты рантайма LuCI. Название нужного пакета рантайма смотрите в README соответствующего пакета объявлений. Возможно, он уже установлен в прошивке.

В LuCI откройте **Система → Программное обеспечение**, обновите списки пакетов, найдите нужные пакеты и установите их.

При подключении по SSH используйте менеджер пакетов, предусмотренный вашей версией OpenWrt. Например, чтобы установить ucode и его модуль файловой системы:

```sh
opkg update
opkg install ucode ucode-mod-fs
```

В версиях с `apk` (OpenWrt >= 25.15) выполните:

```sh
apk -U add ucode ucode-mod-fs
```

Замените `ucode-mod-fs` на пакет рантайма, указанный в README пакета объявлений типов. Для объявлений ubus и других API OpenWrt установите пакет, предоставляющий описанную службу или API. Интерпретатор ucode нужен только в том случае, если сама программа выполняется в ucode.

Подробное описание конфигураций и параметров смотрите в README пакетов [`@ucode-ts/tsconfig`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/tsconfig/README.ru.md), [`@aak-core/tsconfig`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@aak-core/tsconfig/README.ru.md), [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown/README.ru.md), [`@aak-core/eslint`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@aak-core/eslint/README.ru.md) и [`@ucode-ts/eslint`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/eslint/README.ru.md).

## Исправления совместимости с рантаймом

`@ucode-ts/js2uc` адаптирует код JavaScript к ucode и применяет небольшие оптимизации:

- Сохраняет поведение чисел JavaScript: `5 / 2` остаётся дробным, а `0.1 - 0.1 === 0` даёт `true` при работе с целыми и вещественными типами ucode.
- Делает так, чтобы `in` и `for...in` учитывали унаследованные свойства.
- Добавляет поддержку `try {} finally {}`.
- Преобразует `throw value` в `die(value)`, а `undefined` — в `null`.
- Инлайнит короткие функции-однострочники в места их вызова, что хорошо оптимизирует стек выполнения
- Повторно использует результаты некоторых чистых глобальных функций ucode. Например, если `type(value)` вызывается несколько раз с одним и тем же неизменным аргументом, результат может быть вычислен один раз и сохранён.
- И другие преобразования.

Это набор целевых преобразований, а не полная совместимость с рантаймом JavaScript. Подробности приведены в [README `@ucode-ts/js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/js2uc/README.ru.md).

## Экосистема

### Библиотеки рантайма

Эти библиотеки предназначены для ucode, а не для Node.js или браузеров. Опубликованные точки входа пакетов рассчитаны на ucode; перед развёртыванием соберите приложение для этой среды.

- [`zoud.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/zoud.ucode/README.ru.md) — реализация Zod для ucode: проверка схем, разбор данных, уточнения и преобразования, типы и валидаторы адресов с учётом особенностей ucode.
- [`openwrt.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/openwrt.ucode/README.ru.md) — аналоги shell-утилит и функции OpenWrt на ucode: работа со службами, информацией о плате и системе, сетью и хранилищем, пользователями и группами, светодиодами и перезагрузкой конфигурации.
- [`loudash.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/loudash.ucode/README.ru.md) — набор утилит в духе lodash:
  - проверки типов для всех типов среды ucode, сопоставленные с типами JavaScript/TypeScript;
  - утилиты для массивов, объектов, чисел, строк, сравнения и других задач;
  - полифилы `JSON.parse`/`JSON.stringify`, base64-функций `btoa`/`atob`, `Map` и `Set`.
- [`system.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/system.ucode/README.ru.md) — общие системные функции: запуск и экранирование shell-команд, ошибки, журналирование, измерение времени, проверка исполняемых файлов, пользователи и сигналы.
- [`address.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/address.ucode/README.ru.md) — разбор и проверка IP-адресов, префиксов, CIDR, портов, имён хостов, адресов сокетов и URL; содержит полифил `URL`.
- [`path.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/path.ucode/README.ru.md) — утилиты для POSIX-путей: нормализация, разрешение, объединение путей и получение их частей.
- [`flatry.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/flatry.ucode/README.ru.md) — оборачивает callback-функции в кортеж результата и нормализует перехваченные ошибки.
- [`ucode-mod`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/ucode-mod/README.ru.md) — типизированные обёртки над встроенными модулями ucode: файловая система, ввод-вывод, DNS, netlink, сокеты, ubus, UCI и uloop. Соответствующие встроенные модули также должны быть установлены на маршрутизаторе.

### Объявления типов для ucode

Эти пакеты предназначены только для проверки типов: они не устанавливают и не реализуют соответствующие модули рантайма. Если программа использует встроенный модуль, установите на маршрутизатор соответствующий пакет OpenWrt.

- [`@types-ucode/ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode/README.ru.md) — встроенные глобальные объекты, функции и типы ucode.
- [`@types-ucode/ucode-mod-bpf`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-bpf/README.ru.md) — **в разработке (заглушка)**: модули eBPF, карты, программы и классификаторы TC.
- [`@types-ucode/ucode-mod-debug`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-debug/README.ru.md) — дампы памяти, трассировки стека, позиции в исходном коде и просмотр переменных.
- [`@types-ucode/ucode-mod-digest`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-digest/README.ru.md) — хеширование строк и файлов.
- [`@types-ucode/ucode-mod-fs`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-fs/README.ru.md) — операции с файловой системой, метаданные, дескрипторы файлов, каталогов и процессов.
- [`@types-ucode/ucode-mod-html`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-html/README.ru.md) — разбор HTML на токены и кодирование/декодирование сущностей.
- [`@types-ucode/ucode-mod-log`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-log/README.ru.md) — API syslog и OpenWrt ulog.
- [`@types-ucode/ucode-mod-lua`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-lua/README.ru.md) — **в разработке (заглушка)**: мост между ucode и Lua.
- [`@types-ucode/ucode-mod-math`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-math/README.ru.md) — математические функции C и генерация псевдослучайных чисел.
- [`@types-ucode/ucode-mod-nl80211`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-nl80211/README.ru.md) — **в разработке (заглушка)**: API Linux netlink для беспроводных сетей 802.11.
- [`@types-ucode/ucode-mod-pkgen`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-pkgen/README.ru.md) — создание криптографических ключей и сертификатов.
- [`@types-ucode/ucode-mod-resolv`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-resolv/README.ru.md) — DNS-запросы для распространённых типов записей.
- [`@types-ucode/ucode-mod-rtnl`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-rtnl/README.ru.md) — **неполная реализация**: объявления Linux routing netlink.
- [`@types-ucode/ucode-mod-socket`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-socket/README.ru.md) — BSD-сокеты, разрешение адресов, опрос событий и параметры сокетов.
- [`@types-ucode/ucode-mod-struct`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-struct/README.ru.md) — упаковка и распаковка двоичных данных.
- [`@types-ucode/ucode-mod-ubus`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-ubus/README.ru.md) — подключения к ubus, вызовы процедур, события и регистрация объектов.
- [`@types-ucode/ucode-mod-uci`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-uci/README.ru.md) — чтение и изменение конфигурации OpenWrt через UCI.
- [`@types-ucode/ucode-mod-uclient`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-uclient/README.ru.md) — привязки HTTP-клиента к библиотеке OpenWrt uclient.
- [`@types-ucode/ucode-mod-udebug`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-udebug/README.ru.md) — сбор и экспорт отладочных сообщений и трассировок пакетов.
- [`@types-ucode/ucode-mod-uline`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-uline/README.ru.md) — **в разработке (заглушка)**: редактор строк в духе readline без ncurses.
- [`@types-ucode/ucode-mod-uloop`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-uloop/README.ru.md) — цикл событий OpenWrt, таймеры и источники событий.
- [`@types-ucode/ucode-mod-zlib`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-zlib/README.ru.md) — сжатие и распаковка Zlib и gzip, в том числе потоковая обработка.
- [`@types-ucode/liblucihttp-ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/liblucihttp-ucode/README.ru.md) — разбор HTTP-форм LuCI и кодирование/декодирование URL.
- [`@types-ucode/luci-base`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/luci-base/README.ru.md) — базовые модули LuCI, например `luci.http`, `luci.sys` и `luci.dispatcher`.
- [`@types-ucode/rpcd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/rpcd/README.ru.md) — глобальные объекты ucode для rpcd, константы состояния и типы карт RPC-объектов.

### Объявления типов ubus

Эти объявления описывают методы ubus, события и API служб; сами службы ubus они не предоставляют.

- [`@types-ubus/ubus`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/ubus/README.ru.md) — общие типы методов ubus, уведомлений и RPC-сессий.
- [`@types-ubus/acme-common`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/acme-common/README.ru.md) — события выпуска и продления сертификатов ACME.
- [`@types-ubus/blockd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/blockd/README.ru.md) — подключение накопителей, монтирование и размонтирование, сведения об устройствах.
- [`@types-ubus/firewall4`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/firewall4/README.ru.md) — метаданные пакета firewall4 и типы конфигурации службы procd.
- [`@types-ubus/luci-base`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/luci-base/README.ru.md) — методы и события ubus для LuCI.
- [`@types-ubus/netifd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/netifd/README.ru.md) — API ubus для сети, устройств, интерфейсов и беспроводных сетей.
- [`@types-ubus/procd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/procd/README.ru.md) — управление службами, управление системой, контейнеры и события hotplug.
- [`@types-ubus/rpcd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd/README.ru.md) — управление службами rpcd, RPC-сессии, методы и события UCI.
- [`@types-ubus/rpcd-mod-file`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-file/README.ru.md) — аутентифицированные методы чтения и записи файлов, просмотра каталогов, получения метаданных и выполнения команд.
- [`@types-ubus/rpcd-mod-iwinfo`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-iwinfo/README.ru.md) — сведения о беспроводных устройствах, их состоянии и результатах сканирования.
- [`@types-ubus/rpcd-mod-luci`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-luci/README.ru.md) — вспомогательные RPC-вызовы LuCI для сети, беспроводных интерфейсов и информации об узлах.
- [`@types-ubus/rpcd-mod-lxc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-lxc/README.ru.md) — управление жизненным циклом контейнеров и получение информации о них.
- [`@types-ubus/rpcd-mod-rpcsys`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-rpcsys/README.ru.md) — список системных пакетов, смена паролей и проверка возможности обновления прошивки.
- [`@types-ubus/rpcd-mod-rrdns`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-rrdns/README.ru.md) — обратное DNS-разрешение.
- [`@types-ubus/rpcd-mod-wireguard`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-wireguard/README.ru.md) — состояние устройств WireGuard и сведения об узлах.
- [`@types-ubus/ubusd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/ubusd/README.ru.md) — метаданные пакета демона ubus и события объектов/ACL.
- [`@types-ubus/udebugd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/udebugd/README.ru.md) — API поиска потоков udebug и управления ими.
- [`@types-ubus/umdns`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/umdns/README.ru.md) — конфигурация mDNS, запросы и поиск записей.

### Сборка и проверка типов

- [`@ucode-ts/tsconfig`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/tsconfig/README.ru.md) — конфигурации TypeScript для программ ucode, библиотек и пакетов объявлений типов.
- [`@aak-core/tsconfig`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@aak-core/tsconfig/README.ru.md) — конфигурации Node.js, в том числе для инструментов сборки, и общие параметры проверок.
- [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown/README.ru.md) — хэлперы Rolldown для сборки исполняемых программ ucode и импортируемых модулей; интегрирует преобразование ucode и может генерировать объявления типов.
- [`@ucode-ts/js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/js2uc/README.ru.md) — преобразует поддерживаемое подмножество JavaScript/TypeScript в исходный код, совместимый с ucode. Обычно используется через интеграцию с Rolldown.
- [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc/README.ru.md) — добавляет преобразование в пользовательские сборки Rolldown; хэлперы [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown/README.ru.md) уже включают его.
- [`@ucode-ts/eslint`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/eslint/README.ru.md) — плоские конфигурации ESLint для TypeScript, компилируемого в ucode, с рекомендуемыми правилами TypeScript и проверками неподдерживаемого синтаксиса и API; экспортирует `base`, конфигурацию `lib` для `src/` и конфигурацию по умолчанию для `ts/`. Для инструментов Node.js используйте вместе с [`@aak-core/eslint`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@aak-core/eslint/README.ru.md).
- [`@ucode-ts/types`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/types/README.ru.md) — переиспользуемые вспомогательные типы TypeScript для сред Node.js и ucode; исполняемого кода не добавляет.
- [`@types-owrt/owrt`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-owrt/owrt/README.ru.md) — общие объявления OpenWrt; пакет [`@types-owrt/libubox20240329`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-owrt/libubox20240329/README.ru.md) содержит объявления некоторых API libubox. Эти пакеты также предназначены только для проверки типов.
- [`@ucode-ts/dts4ucm`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/dts4ucm/README.ru.md) — необязательное преобразование объявлений TypeScript в файлы объявлений модулей ucode (UCM); [`rolldown-plugin-dts4ucm`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-dts4ucm/README.ru.md) встраивает это преобразование в сборку Rolldown.

## Бенчмарки

Результаты сравнения с Zod в Node.js приведены в [README пакета `benchmarks`](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/benchmarks/README.ru.md).

![Результаты бенчмарков zoud.ucode и Zod](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/benchmarks/assets/benchmark.png)

## Разработка

Рабочая область использует pnpm и Turborepo.

Install pnpm first:

```sh
npm install -g pnpm
```

Установите зависимости, git-хуки и запустите сборку и проверки из корня репозитория:

```sh
pnpm ci
pnpm lefthook install
pnpm build
pnpm check
```

Чтобы проверить один пакет, укажите его поле `name` из `package.json`:

```sh
pnpm --filter @aak-utils/path check
```

В пакетах, где `vitest` указан как зависимость для разработки, тесты можно запустить без watch-режима:

```sh
pnpm --filter @aak-utils/path exec vitest run
```

В некоторых пакетах тесты включены в скрипт `check`. Смотрите `package.json` нужного пакета, чтобы узнать, какие именно проверки он запускает.

### Выпуск пакетов

Для независимого версионирования и публикации пакетов рабочая область использует [Changesets](https://github.com/changesets/changesets). Для каждого изменения публичного пакета выполните `pnpm changeset`, выберите затронутые пакеты и тип повышения версии (`patch`, `minor` или `major`), а созданный файл changeset добавьте в коммит вместе с изменением. Для исправлений выбирайте `patch`, для обратно совместимых возможностей — `minor`, для несовместимых изменений — `major`.

После попадания changeset-файлов в ветку `master` workflow `release` создаёт или обновляет pull request с новыми версиями пакетов и изменениями журналов. Проверьте и влейте этот PR, чтобы опубликовать изменённые публичные пакеты в npm. Приватные пакеты рабочей области не публикуются. Для workflow нужен секрет репозитория `NPM_TOKEN` с разрешением публиковать пакеты проекта. Команда локального предварительного просмотра описана в [`.changeset/README.md`](.changeset/README.md).
