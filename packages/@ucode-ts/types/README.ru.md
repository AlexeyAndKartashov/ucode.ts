[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@ucode-ts/types/README.md) | **Russian**

# @ucode-ts/types

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Вспомогательные типы TypeScript, предназначенные для проектов JavaScript/TypeScript и проектов, нацеленных на рантайм **[ucode](https://ucode.mein.io/)**. Пакет повторно экспортирует общие определения из `@aak-core/types` и добавляет хэлперы для ucode.

## Зачем нужен этот пакет

Универсальные библиотеки вспомогательных типов, например Type-Fest, рассчитаны на стандартную среду типов JavaScript. Их определения могут зависеть от специфичных для JavaScript глобальных объектов и API — например, `Date`, API `Promise` или свойств вроде `.length`, — которые в ucode отсутствуют или работают иначе. Эффективная среда TypeScript для ucode определяется его собственными глобальными объектами и модулями, объявленными в [`@types-ucode/ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode/README.ru.md).

Вместо того чтобы подключать к коду ucode ambient-типы JavaScript ради обычных вспомогательных типов, этот пакет предлагает набор, работающий в обеих средах. В нём только объявления: пакет не добавляет функции времени выполнения, полифилы JavaScript или модули ucode.

```sh
npm i -D @ucode-ts/types
```

```ts
import type { Brand, Json, Maybe, Prettify } from '@ucode-ts/types'
import type { ObjectPaths } from '@ucode-ts/types/object'
```

## Доступные вспомогательные типы

Корневая точка входа повторно экспортирует все категории. Чтобы сузить импорт, используйте подмодуль нужной категории:

- **`/array`** — `TStrictEmptyArray`, `IsStrictEmptyArray`, `NonEmptyArray`, `MaybeArray`, `ArrayItem`, `IsArray`, `IsTuple`, `UnwrapArray`, `ToArray`, `JoinArray`, `ExtractArrayDuplicates`, `StrictArrayItems`.
- **`/base`** — `TPrimitive`, `TLiteral`, `TStringified`, `Maybe`, `MaybePromise`, `Satisfies`, `LiteralUnion`.
- **`/brand`** — `Brand`, `ExtractBrand`, `ExtractBrandBase`, `SplitBrand`, `JoinBrand`.
- **`/function`** — `TFunction`, `IsFunction`, `GuardedType`, `ParametersTail`.
- **`/is`** — `IsAny`, `IsUnknown`, `IsNever`, `AssertNever`, `IsUnion`, `IsNull`.
- **`/json`** — `Json`.
- **`/literals`** — `Literals`, `IsLiteral`.
- **`/object-keys`** — `KeyofUnion`, `StrictObjectKeys`, `SuggestKeys`, `ExplicitKeys`, `FilterImplicitKeys`, `NonNeverKeys`, `ExtraKeysAsNever`, `RequiredKeys`, `HasRequiredKeys`, `OptionalKeys`, `HasOptionalKeys`, `NullableKeys`, `HasNullableKeys`, `NonNullableKeys`, `HasNonNullableKeys`, `isUniqueSymbol`, `IsObjectHasUniqueSymbols`.
- **`/object`**:
  - Работа с формами объектов и объединениями: `PickUnion`, `OmitUnion`, `OmitUnionStrict`, `Prettify`, `PrettifyDeep`, `Pretty`, `PrettyDeep`, `NonEmptyObject`, `TObject`, `TUnknownObject`, `TStrictEmptyObject`, `TNeverObject`, `IsUnknownObject`, `ToUnknownObject`, `IsObjectBrandedPrimitive`, `IsRealObject`, `IsStrictEmptyObject`.
  - Преобразование объектов и работа со свойствами: `Assign`, `AssignDeep`, `Defaults`, `DefaultsDeep`, `PartialDeep`, `RequiredDeep`, `RequiredProp`, `OptionalProp`, `RequiredAtLeastOneProperty`, `ObjectValues`, `EnumValues`, `Enum2Object`, `Enum2Object_Enum`, `ValueOf`.
  - Записи объектов и фильтрация: `TObjectEntry`, `TObjectEntries`, `ObjectEntries`, `ObjectFromEntries`, `ObjectsUnion2ObjectValuesUnion`, `FilterObject`, `IsNullableProp`, `PartialNullable`, `PartialNullableDeep`, `PartialNullableDeepest`, `ObjectMethods`, `ObjectPaths`.
- **`/string`** — `NonEmptyString`, `ParseInt`, `UnwrapTpl`, `SplitString`, `StringWithWildcardVariants`, `MatchStringByWildcard`, `CombineStrings`, `ReplaceWideNumber`.
- **`/tests`** — `IsEqual`, `IsNotEqual`, `IsExtends`, `IsNotExtends`, `Expect`, `Expects`.
- **`/utils`** — `Writeable`, `InferenceSatisfies`, `InferenceRestoreSuggests`, `InferenceWithoutExtraProps`, `InferenceExact`, `UnionToIntersection`, `IntersectUnions`, `ReportError`, `UniqUnion`, `UnionToTuple`.

Хэлперы охватывают вывод типов массивов и кортежей, преобразования объектов и объединений, анализ обязательных/необязательных/nullable-ключей, брендированные типы, операции со строками и литералами, формы JSON и проверки на этапе компиляции.

## Примеры в тестах типов

Большинство утилит снабжено проверками типов рядом с определениями. В этих проверках показаны характерные входные данные и точные типы, получаемые каждой утилитой; их можно использовать как примеры при выборе и применении типа. Это проверки типов TypeScript, а не тесты времени выполнения.

- [Общие определения утилит и тесты](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@aak-core/types/types)
- [Определение и тесты `ObjectPaths`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/types/types/object.d.ts)

## Использование с ucode

В исходниках ucode используйте этот пакет вместе с конфигурацией TypeScript для ucode и объявлениями его рантайма, прежде всего `@types-ucode/ucode`. Эти объявления описывают реальные глобальные объекты ucode; данный пакет не добавляет в проект библиотеки JavaScript или браузера.

Если приложение для ucode уже использует [`loudash.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/loudash.ucode), отдельно устанавливать `@ucode-ts/types` не обязательно: `loudash.ucode` ре-экспортирует все утилиты этого пакета через `loudash.ucode/types`. Достаточно установить только `loudash.ucode` и импортировать типы из этого подмодуля:

```ts
import type { Brand, Json, Maybe, Prettify } from 'loudash.ucode/types'
```
