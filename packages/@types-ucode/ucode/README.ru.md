[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/ucode`

Объявления типов для языка [ucode](https://ucode.mein.io/): встроенные глобальные объекты и функции, а также специфичные для рантайма типы, например `Int`, `Ip`, `TType` и `TimeSpec`.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode
```

**Рантайм OpenWrt:** интерпретатор, описываемый этими объявлениями, предоставляет пакет `ucode`. Установите его на маршрутизатор, чтобы запускать программы ucode. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
const args = ARGV
const line = sprintf('%s: %d', 'count', length(args))
```

Объявления описывают встроенные возможности интерпретатора `ucode`; импортировать модуль не требуется.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

### Глобальные объекты

`ARGV`, `SCRIPT_NAME`, `REQUIRE_SEARCH_PATH`, `modules`, `global`.

### Вывод и процессы

`print`, `printf`, `warn`, `die`, `exit`, `system`, `getenv`, `sleep`, `signal`, `gc`, `include`, `require`.

### Значения и преобразования

`type`, `int`, `exists`, `json`, `sprintf`, `b64enc`, `b64dec`, `hexenc`, `hexdec`, `hex`, `chr`, `ord`, `uchr`, `assert`.

### Строки

`length`, `substr`, `split`, `join`, `replace`, `match`, `trim`, `ltrim`, `rtrim`, `lc`, `uc`, `index`, `rindex`.

### Массивы и объекты

`push`, `pop`, `shift`, `unshift`, `splice`, `slice`, `sort`, `reverse`, `filter`, `map`, `keys`, `values`, `uniq`, `min`, `max`.

### Шаблоны

- `regexp(source, flags?)` — компилирует регулярное выражение. Флаги: `i`, `s` и `g`.
- `wildcard(subject, pattern, nocase?)` — проверяет значение по шаблону файлового пути.

### Прототипы и шаблоны вывода

- `proto(value, proto?)` — получает или задаёт прототип массива либо объекта.
- `render(pathOrFunction, ...args)` — выполняет файл шаблона или функцию и возвращает перехваченный вывод в виде строки.

### Время

`time`, `clock`, `localtime`, `gmtime`, `timelocal`, `timegm`.

### Сеть

`iptoarr`, `arrtoip`.

### Отладка

- `sourcepath(depth?, dironly?)` — возвращает путь к исполняемому исходному файлу.
- `trace(level)` — включает или выключает трассировку опкодов виртуальной машины.

### Загрузка кода

`loadstring`, `loadfile`, `call`.
