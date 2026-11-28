**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@ucode-ts/types/README.ru.md)

# @ucode-ts/types

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

TypeScript-only utility types designed to work in both JavaScript/TypeScript
projects and projects targeting the **[ucode](https://ucode.mein.io/) runtime**. The package re-exports
the shared definitions from `@aak-core/types` and adds ucode-oriented helpers.

## Why this package exists

General-purpose utility-type libraries such as Type-Fest are built around the
standard JavaScript type environment. Their definitions can depend on
JavaScript-specific globals and APIs — such as `Date`, `Promise` APIs, or
members like `.length` — that are unavailable or behave differently in ucode.
The effective TypeScript environment for ucode instead comes from its own
globals and modules, declared in [`@types-ucode/ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode/README.md).

Rather than make ucode code adopt JavaScript ambient types just to use common
type utilities, this package provides a set intended to work seamlessly in
both environments. It contains declarations only: it adds no runtime
functions, JavaScript polyfills, or ucode modules.

```sh
npm i -D @ucode-ts/types
```

```ts
import type { Brand, Json, Maybe, Prettify } from '@ucode-ts/types'
import type { ObjectPaths } from '@ucode-ts/types/object'
```

## Available utility types

The root entry re-exports all categories. Import from a category subpath when
you want a narrower import:

- **`/array`** — `TStrictEmptyArray`, `IsStrictEmptyArray`, `NonEmptyArray`,
  `MaybeArray`, `ArrayItem`, `IsArray`, `IsTuple`, `UnwrapArray`, `ToArray`,
  `JoinArray`, `ExtractArrayDuplicates`, `StrictArrayItems`.
- **`/base`** — `TPrimitive`, `TLiteral`, `TStringified`, `Maybe`,
  `MaybePromise`, `Satisfies`, `LiteralUnion`.
- **`/brand`** — `Brand`, `ExtractBrand`, `ExtractBrandBase`, `SplitBrand`,
  `JoinBrand`.
- **`/function`** — `TFunction`, `IsFunction`, `GuardedType`, `ParametersTail`.
- **`/is`** — `IsAny`, `IsUnknown`, `IsNever`, `AssertNever`, `IsUnion`,
  `IsNull`.
- **`/json`** — `Json`.
- **`/literals`** — `Literals`, `IsLiteral`.
- **`/object-keys`** — `KeyofUnion`, `StrictObjectKeys`, `SuggestKeys`,
  `ExplicitKeys`, `FilterImplicitKeys`, `NonNeverKeys`, `ExtraKeysAsNever`,
  `RequiredKeys`, `HasRequiredKeys`, `OptionalKeys`, `HasOptionalKeys`,
  `NullableKeys`, `HasNullableKeys`, `NonNullableKeys`,
  `HasNonNullableKeys`, `isUniqueSymbol`, `IsObjectHasUniqueSymbols`.
- **`/object`**:
  - Shape and union helpers: `PickUnion`, `OmitUnion`, `OmitUnionStrict`,
    `Prettify`, `PrettifyDeep`, `Pretty`, `PrettyDeep`, `NonEmptyObject`,
    `TObject`, `TUnknownObject`, `TStrictEmptyObject`, `TNeverObject`,
    `IsUnknownObject`, `ToUnknownObject`, `IsObjectBrandedPrimitive`,
    `IsRealObject`, `IsStrictEmptyObject`.
  - Object transformations and properties: `Assign`, `AssignDeep`, `Defaults`,
    `DefaultsDeep`, `PartialDeep`, `RequiredDeep`, `RequiredProp`,
    `OptionalProp`, `RequiredAtLeastOneProperty`,
    `ObjectValues`, `EnumValues`, `Enum2Object`, `Enum2Object_Enum`, `ValueOf`.
  - Entry and filtering helpers: `TObjectEntry`, `TObjectEntries`,
    `ObjectEntries`, `ObjectFromEntries`, `ObjectsUnion2ObjectValuesUnion`,
    `FilterObject`, `IsNullableProp`, `PartialNullable`,
    `PartialNullableDeep`, `PartialNullableDeepest`, `ObjectMethods`,
    `ObjectPaths`.
- **`/string`** — `NonEmptyString`, `ParseInt`, `UnwrapTpl`, `SplitString`,
  `StringWithWildcardVariants`, `MatchStringByWildcard`, `CombineStrings`,
  `ReplaceWideNumber`.
- **`/tests`** — `IsEqual`, `IsNotEqual`, `IsExtends`, `IsNotExtends`, `Expect`,
  `Expects`.
- **`/utils`** — `Writeable`, `InferenceSatisfies`,
  `InferenceRestoreSuggests`, `InferenceWithoutExtraProps`, `InferenceExact`,
  `UnionToIntersection`, `IntersectUnions`, `ReportError`, `UniqUnion`,
  `UnionToTuple`.

The helpers cover array and tuple inference, object/union manipulation,
required/optional/nullable-key analysis, branded types, string and literal
operations, JSON shapes, and compile-time assertions.

## Usage examples in type tests

Most utilities have compile-time tests alongside their definitions. These
assertions show representative inputs and the exact types each utility
produces, so they can also serve as examples when choosing or applying a type.
They are TypeScript type checks, not runtime tests.

- [Shared utility definitions and tests](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@aak-core/types/types)
- [`ObjectPaths` definition and tests](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/types/types/object.d.ts)

## Using with ucode

For ucode source, use this package with the ucode TypeScript configuration
and declarations for the runtime, especially `@types-ucode/ucode`. Those
declarations describe ucode's actual globals; this package does not add
JavaScript or browser libraries to the project.

You do not need to install `@ucode-ts/types` separately if your ucode
application already uses [`loudash.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/loudash.ucode):
it re-exports all utilities from this package through `loudash.ucode/types`.
Install only `loudash.ucode` and import types from that subpath:

```ts
import type { Brand, Json, Maybe, Prettify } from 'loudash.ucode/types'
```
