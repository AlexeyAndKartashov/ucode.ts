/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Brand } from './brand'
import type { IsNever } from './is'
import type { Expects, IsEqual } from './tests'

// prettier-ignore
export type Writeable<T> =
  T extends ReadonlyArray<infer I>
    ? any[] extends T
      ? { -readonly [P in keyof T]: T[P] }
      : Array<I>
    : T extends object
      ? { -readonly [P in keyof T]: T[P] }
      : T
// export type Writeable<T> =
//   T extends Readonly<infer U> ? Writeable<U>
//   : T extends object ? { -readonly [P in keyof T]: T[P] }
//   : T
// export type Writeable<T> = {
//   -readonly [P in keyof T]: T[P]
// } & {}

/**
 * `Satisfies`, но который не блокирует вывод дополнительных свойств (Excess Property Checking).
 *
 * Используется в аргументах функций, чтобы разрешить объекту иметь любые поля,
 * при этом гарантируя наличие полей из `Base`.
 *
 * @template T - Выводимый тип объекта (дженерик из функции)
 * @template Base - Базовый интерфейс, которому должен соответствовать объект
 */
export type InferenceSatisfies<T extends object, Base extends object> = (T extends Base ? unknown : Base) & {
  [K in keyof T]: K extends keyof Base ? Base[K] : T[K]
}

export type InferenceRestoreSuggests<T extends Base, Base extends object> = Base & {
  [K in keyof T]: K extends keyof Base ? Base[K] : unknown
}

export type InferenceWithoutExtraProps<T extends object, Base extends object> = T & { [K in keyof T]: K extends keyof Base ? T[K] : never }

// prettier-ignore
export type InferenceExact<T extends Base, Base extends object> =
  & T
  & Base
  & { [K in keyof T]: K extends keyof Base ? Base[K] : never }

export type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (k: infer I) => void ? I : never

export type IntersectUnions<T, U = T, S = T, I = T> = Extract<I, Extract<S, Extract<U, Extract<T, U>>>>

type IntersectUnionsTest = Expects<
  IsEqual<IntersectUnions<'a' | 'b'>, 'a' | 'b'>,
  IsEqual<IntersectUnions<'a' | 'b', 'b' | 'c'>, 'b'>,
  IsEqual<IntersectUnions<'a' | 'b', 'b' | 'c', 'b' | 'd'>, 'b'>,
  IsEqual<IntersectUnions<'a' | 'b', 'b' | 'c', 'c' | 'd'>, never>,
  IsEqual<IntersectUnions<string, number>, never>
>

export type ReportError<Msg extends string> = Brand<Msg, 'Error'>

export type UniqUnion<T> = DoUnionToTuple<T>[number]

/**
 * @see https://github.com/sindresorhus/type-fest/blob/3fe02d33596f8afa167bc465d9d9ac9ab81b497e/source/union-to-tuple.d.ts#L41
 */
export type UnionToTuple<Union> = RestoreBoolean<DoUnionToTuple<HideBoolean<Union>>>

// prettier-ignore
type UnionToTupleTest = Expects<
  IsEqual<UnionToTuple<string | null>, [null, string]>,
  IsEqual<UnionToTuple<boolean>, [boolean]>
>

// prettier-ignore
type DoUnionToTuple<Union> =
  _UnionToTuple<Union> extends infer Result extends ReadonlyArray<unknown>
    ? Result
    : never

// prettier-ignore
type DoUnionToTupleTest = Expects<
  IsEqual<DoUnionToTuple<string | null>, [null, string]>,
  IsEqual<DoUnionToTuple<boolean>, [false, true]>
>

// prettier-ignore
type _UnionToTuple<Union, Accumulator extends ReadonlyArray<unknown> = [], Member = UnionMember<Union>> =
  IsNever<Union> extends true
    ? Accumulator
    : _UnionToTuple<Exclude<Union, Member>, [Member, ...Accumulator]>

// prettier-ignore
type UnionMember<T> =
  IsNever<T> extends true
    ? never
    : UnionToIntersection<T extends any ? () => T : never> extends () => infer R
      ? R
      : never

declare const booleanMarker: unique symbol
type BooleanMarker = typeof booleanMarker

// prettier-ignore
type HideBoolean<T> =
  [boolean] extends [T]
    ? [T] extends [boolean]
      ? BooleanMarker
      : T extends any
        ? [boolean] extends [T]
          ? [T] extends [boolean]
            ? BooleanMarker
            : T
          : T
        : never
    : T

type RestoreBoolean<T extends ReadonlyArray<unknown>> = {
  [K in keyof T]: T[K] extends BooleanMarker ? boolean : T[K]
}
