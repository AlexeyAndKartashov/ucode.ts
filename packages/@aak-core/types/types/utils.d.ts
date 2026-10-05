import type { Brand } from './brand'
import type { IsNever } from './is'
import type { Expects, IsEqual } from './tests'

/**
 * `Satisfies`, но который не блокирует вывод дополнительных свойств (Excess Property Checking).
 *
 * Используется в аргументах функций, чтобы разрешить объекту иметь любые поля,
 * при этом гарантируя наличие полей из `Base`.
 *
 * @template T - Выводимый тип объекта (дженерик из функции)
 * @template Base - Базовый интерфейс, которому должен соответствовать объект
 */
export type InferenceSatisfies<T extends object, Base extends object> = { [K in keyof T]: T[K] } & (T extends Base ? unknown : Base)

export type InferenceRestoreSuggests<T, Base> = Base & {
  [K in keyof T]: K extends keyof Base ? Base[K] : never
}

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

export type UniqUnion<T> = UnionToTuple<T>[number]

/**
 * @see https://github.com/sindresorhus/type-fest/blob/3fe02d33596f8afa167bc465d9d9ac9ab81b497e/source/union-to-tuple.d.ts#L41
 */
// prettier-ignore
export type UnionToTuple<Union> =
  _UnionToTuple<Union> extends infer Result extends ReadonlyArray<unknown>
    ? Result
    : never

// prettier-ignore
type _UnionToTuple<Union, Accumulator extends ReadonlyArray<unknown> = [], Member = UnionMember<Union>> =
  IsNever<Union> extends true
    ? Accumulator
    : _UnionToTuple<Exclude<Union, Member>, [Member, ...Accumulator]>

// prettier-ignore
export type UnionMember<T> =
  IsNever<T> extends true
    ? never
    : UnionToIntersection<T extends any ? () => T : never> extends () => infer R
      ? R
      : never
