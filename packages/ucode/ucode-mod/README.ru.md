[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/ucode/ucode-mod/README.md) | **Russian**

# `ucode-mod`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

`ucode-mod` предоставляет типизированные обёртки над необязательными встроенными модулями, доступными в рантайме **[ucode](https://ucode.mein.io/)** на OpenWrt. Пакет предназначен для программ ucode на TypeScript: импорты дают API встроенного модуля вместе с типами, а обёртка обеспечивает более единообразную обработку ошибок.

## Важно: исходный код ещё не является кодом ucode

Исходники этого пакета написаны на JavaScript/TypeScript с расчётом на ucode; их нельзя запускать в ucode напрямую. Преобразуйте их с помощью [`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/js2uc/README.ru.md) или [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc/README.ru.md). Рекомендуется плагин: он уже интегрирован и настроен в [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown/README.ru.md).

Пакет не реализует эти API повторно и не предоставляет эквиваленты для Node.js. Вызовы по-прежнему направляются в соответствующий встроенный модуль ucode/OpenWrt, поэтому нужный модуль должен быть установлен и доступен в целевой рантайме.

```sh
npm i ucode-mod
```

Импортируйте подмодуль нужного встроенного модуля:

```ts
import { fs } from 'ucode-mod/fs'
import { ubus } from 'ucode-mod/ubus'
```

## Включённые модули

| Импорт             | Назначение                                          |
| ------------------ | --------------------------------------------------- |
| `ucode-mod/fs`     | Операции с файловой системой                        |
| `ucode-mod/io`     | Операции ввода-вывода                               |
| `ucode-mod/resolv` | DNS-запросы                                         |
| `ucode-mod/rtnl`   | Сведения о маршрутизации и сети Linux через netlink |
| `ucode-mod/socket` | Сетевые сокеты                                      |
| `ucode-mod/ubus`   | Вызов и перечисление процедур ubus                  |
| `ucode-mod/uci`    | Чтение и изменение конфигурации OpenWrt UCI         |
| `ucode-mod/uloop`  | Цикл событий OpenWrt, таймеры и связанные события   |

Каждый подмодуль экспортирует именованный объект с именем соответствующего модуля (`fs`, `ubus` и т. п.). На объекте доступны встроенные методы и константы, а также хэлпер обёртки `flatry()`.

## Обработка ошибок встроенных модулей

Встроенные модули часто сообщают об ошибках через функцию уровня модуля `error()` или выбрасывают исключение. `flatry()` вызывает функцию обратного вызова, перехватывает выброшенные ошибки и проверяет состояние ошибки встроенного модуля. Результат — кортеж `[error, value]`: при успехе `error` равен `null`, иначе содержит ошибку. Это удобно, если метод может вернуть `null` как при корректном результате, так и при ошибке.

```ts
import { ubus } from 'ucode-mod/ubus'

const [err, result] = ubus.flatry(() => ubus.connect()?.call('network.interface', 'dump', {}))

if (err) die(err)
// Use result after handling a possible error.
```

Для простых вызовов можно обращаться напрямую к встроенному API и при необходимости проверять его функцию `error()`:

```ts
import { fs } from 'ucode-mod/fs'

const contents = fs.readfile('/etc/openwrt_release')
if (contents == null) die(fs.error())
```

Перед вызовами обёртка очищает устаревшее состояние ошибки встроенного модуля и адаптирует методы встроенных модулей и ресурсов, чтобы ими можно было пользоваться через обёрнутый API. Она не меняет поведение системных вызовов и не отменяет требования к установленным встроенным модулям.
