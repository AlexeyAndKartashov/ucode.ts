[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/ucode/zoud.ucode/README.md) | **Russian**

# `zoud.ucode`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Реализация [Zod](https://github.com/colinhacks/zod) для рантайма **[ucode](https://ucode.mein.io/)**. Она предоставляет схемы примитивных значений, массивов, объектов, объединений, чисел, строк и адресных форматов OpenWrt, а также разбор, безопасный разбор, уточнение и преобразование данных и выводимые типы входных и выходных данных. API следует Zod там, где это совместимо с ucode; отличия, обусловленные платформой, описаны ниже. Справочник исходного API см. в [документации Zod](https://zod.dev/api).

## Важно: исходный код ещё не является кодом ucode

Исходники этого пакета написаны на JavaScript/TypeScript с расчётом на ucode; их нельзя запускать в ucode напрямую. Преобразуйте их с помощью [`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/js2uc/README.ru.md) или [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc/README.ru.md). Рекомендуется плагин: он уже интегрирован и настроен в [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown/README.ru.md).

```sh
npm i zoud.ucode
```

```ts
import { z } from 'zoud.ucode'

const schema = z.object({
  name: z.string(),
  port: z.port(),
})

const result = z.safeParse(schema, input)
```

Пакет экспортирует API схем через пространство имён `z`, а также типы результатов разбора и хэлперы вывода типов. Он рассчитан на ucode, а не на выполнение в Node.js или браузере.

## Отличия от Zod

Эти отличия связаны с возможностями рантайма ucode и требованиями встраиваемых систем, таких как OpenWrt.

### JSON Schema и ошибки валидации

- Генерация и экспорт JSON Schema не поддерживаются.
- Метод `z.compile()` не реализован: он просто не нужен, поскольку Zoud и без компиляции работает быстро (см. [бенчмарки](#бенчмарки)).
- Ошибки имеют структурированный формат с кодами, а не строки локализованных сообщений. Каждая ошибка содержит `code`, входное значение, необязательный `path` и детали, зависящие от кода. Это позволяет приложениям самостоятельно форматировать результаты, выбирать форму множественного числа и отображать сообщения, не помещая переводы в логи роутера.
- Форматирование сообщения для отдельной схемы через параметр вроде `{ error: issue => ... }` не поддерживается. Используйте `safeParse()` и форматируйте возвращённый массив `issues` в приложении или интерфейсе.

### Схемы, недоступные в ucode или адаптированные для него

- Не реализованы `z.object({}).safeExtend()`, `z.void()`, `z.string().normalize()`, `z.emoji()` и `z.templateLiteral()`. В ucode нет встроенной нормализации Unicode, движок регулярных выражений не поддерживает модификатор `u`. Хотя шаблонные строки вроде `` `str${value}` `` поддерживаются, JavaScript-теги шаблонных строк вида `` tag`str${value}` `` не поддерживаются.
- `z.bigint()` не реализован: в ucode нет целых чисел произвольной точности. Для собственных разрядностей целых используйте `z.int32()`, `z.uint32()`, `z.int64()` или `z.uint64()`. `z.infinity()` проверяет как положительную, так и отрицательную бесконечность.
- Схема `z.date()` и её методы `.min()`/`.max()` отсутствуют: этот API для ucode не имеет аналога JavaScript `Date`. Вместо неё `z.iso.date()` проверяет строку с датой в формате ISO.
- Схемы `z.map()` и `z.set()` отсутствуют, хотя [`loudash.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/loudash.ucode/README.ru.md) предоставляет полифилы `Map` и `Set`. Также отсутствуют `z.file()`, `z.promise()` и `z.instanceof()`, поскольку им нет соответствий в рантайме ucode.
- API кодеков (`z.codec()`, `z.invertCodec()`, `z.encode()` и `z.decode()`) не реализовано. `z.input<typeof Schema>` и `z.output<typeof Schema>` доступны только на **уровне типов**, как и `z.infer<typeof Schema>`.
- `z.readonly()` делает выводимые типы входных и выходных данных `readonly`, но не замораживает значения в рантайме: в ucode нет аналога `Object.freeze()`.

### Валидаторы для ucode

- `z.symbol()` проверяет символы, предоставляемые полифилом из [`loudash.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/loudash.ucode/README.ru.md); в самом ucode собственного типа символов нет.
- Для схем URL, IP, CIDR, префиксов, диапазонов и адресов сокетов используются специализированные валидаторы `address.ucode`, а не перенесённые регулярные выражения из Zod. Реализация специально адаптирована к этим форматам для более точной и быстрой проверки.

## Представление `undefined` и отсутствующих свойств

В ucode нет значения JavaScript `undefined`, есть только `null`. Для представления неопределённого или пропущенного значения Zoud экспортирует маркер `z.UNDEFINED`. Если отдельное необязательное значение отсутствует, передайте этот маркер:

```ts
const optionalName = z.string().optional()
const name = optionalName.parse(data ?? z.UNDEFINED)
```

Оператор nullish coalescing выше преобразует и `null`, и отсутствие значения в `z.UNDEFINED`. Если `null` нужно отличать от отсутствующего свойства, используйте проверку `exists()` в ucode:

```ts
const value = exists(input, 'name') ? input.name : z.UNDEFINED
const name = z.string().nullable().optional().parse(value)
```

`z.object()` и `z.tuple()` уже проверяют наличие свойства через `exists()` и подставляют маркер для отсутствующего поля, поэтому вызывающему коду обычно не нужно создавать его самостоятельно. `z.undefined()` проверяет этот маркер. Если после разбора маркер остаётся в выводимых данных, `safeParse()` возвращает `data: null`, не раскрывая внутреннее значение `z.UNDEFINED`.

## Бенчмарки

См. [README пакета `benchmarks`](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/benchmarks/README.ru.md): условия проведения и результаты.
