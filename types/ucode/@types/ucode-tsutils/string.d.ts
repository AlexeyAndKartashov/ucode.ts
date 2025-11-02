import type { Expects, IsEqual } from './tests'

export type NonEmptyString = `${any}${string}`

// prettier-ignore
export type StringWithWildcardVariants<T extends string> =
  T extends `${infer L}.${infer R}`
    ? `${L}.${StringWithWildcardVariants<R>}` | `${L}.*`
    : T

type StringWithWildcardVariantsTest = Expects<
  IsEqual<StringWithWildcardVariants<string>, string>,
  IsEqual<StringWithWildcardVariants<'a'>, 'a'>,
  IsEqual<StringWithWildcardVariants<'a.b.c.d'>, 'a.*' | 'a.b.*' | 'a.b.c.*' | 'a.b.c.d'>,
  IsEqual<StringWithWildcardVariants<`a.b.${string}.d`>, 'a.*' | 'a.b.*' | `a.b.${string}.d` | `a.b.${string}.*`>,
  IsEqual<StringWithWildcardVariants<`a.b.c.d.${string}`>, 'a.*' | 'a.b.*' | 'a.b.c.*' | `a.b.c.d.${string}`>,
  IsEqual<StringWithWildcardVariants<`a.b.c.d${string}`>, 'a.*' | 'a.b.*' | 'a.b.c.*' | `a.b.c.d${string}`>
>

// prettier-ignore
export type MatchStringByWildcard<S extends string, W extends StringWithWildcardVariants<S>> =
  S extends infer K
    ? K extends string
      ? W extends StringWithWildcardVariants<K>
        ? K
        : never
      : never
    : never

type TMatchStringByWildcardMock = 'a' | 'b.a' | 'b.b' | 'c.a' | 'c.b' | 'c.c.c' | `d.a.${string}.a` | `d.a.a.${string}` | 'e.*' | 'e.a'
type MatchStringByWildcardTest = Expects<
  IsEqual<MatchStringByWildcard<string, string>, string>,
  IsEqual<MatchStringByWildcard<string, 'str'>, string>,
  IsEqual<MatchStringByWildcard<TMatchStringByWildcardMock, 'a'>, 'a'>,
  IsEqual<MatchStringByWildcard<TMatchStringByWildcardMock, 'b.*'>, 'b.a' | 'b.b'>,
  IsEqual<MatchStringByWildcard<TMatchStringByWildcardMock, 'b.a'>, 'b.a'>,
  IsEqual<MatchStringByWildcard<TMatchStringByWildcardMock, 'c.*'>, 'c.a' | 'c.b' | 'c.c.c'>,
  IsEqual<MatchStringByWildcard<TMatchStringByWildcardMock, 'c.c.*'>, 'c.c.c'>,
  IsEqual<MatchStringByWildcard<TMatchStringByWildcardMock, 'c.c.c'>, 'c.c.c'>,
  IsEqual<MatchStringByWildcard<TMatchStringByWildcardMock, 'd.*'>, `d.a.${string}.a` | `d.a.a.${string}`>,
  IsEqual<MatchStringByWildcard<TMatchStringByWildcardMock, 'd.a.*'>, `d.a.${string}.a` | `d.a.a.${string}`>,
  IsEqual<MatchStringByWildcard<TMatchStringByWildcardMock, `d.a.${string}.a`>, `d.a.${string}.a`>,
  IsEqual<MatchStringByWildcard<TMatchStringByWildcardMock, `d.a.${string}.*`>, `d.a.${string}.a`>,
  IsEqual<MatchStringByWildcard<TMatchStringByWildcardMock, 'e.*'>, 'e.*' | 'e.a'>,
  IsEqual<MatchStringByWildcard<TMatchStringByWildcardMock, 'b.*' | 'c.c.*'>, 'b.a' | 'b.b' | 'c.c.c'>
>

// prettier-ignore
export type CombineStrings<T extends string, U extends string = T> =
  T extends any
    ? [U] extends [never]
      ? never
      : T | `${T}${CombineStrings<Exclude<U, T>, Exclude<U, T>>}`
    : never

type CombineStringsTest = Expects<
  IsEqual<CombineStrings<'a'>, 'a'>,
  IsEqual<CombineStrings<'a' | 'b'>, 'a' | 'b' | 'ab' | 'ba'>,
  IsEqual<
    CombineStrings<'a' | 'b' | 'c'>,
    'a' | 'b' | 'c' | 'bc' | 'cb' | 'ab' | 'ac' | 'abc' | 'acb' | 'ca' | 'ba' | 'bac' | 'bca' | 'cab' | 'cba'
  >
>

// prettier-ignore
export type ReplaceWideNumber<T extends string | number, R extends number> =
  T extends number
    ? number extends T
      ? R
      : T
    : T extends `${infer N extends number}`
      ? `${ReplaceWideNumber<N, R>}`
      : T extends `${infer Prefix extends string} ${infer N extends number}`
        ? `${Prefix} ${ReplaceWideNumber<N, R>}`
        : T extends `${infer N extends number} ${infer Suffix extends string}`
          ? `${ReplaceWideNumber<N, R>} ${ReplaceWideNumber<Suffix, R>}`
          : T extends `${infer Prefix extends string} ${infer N extends number} ${infer Suffix extends string}`
            ? `${Prefix} ${ReplaceWideNumber<N, R>} ${ReplaceWideNumber<Suffix, R>}`
            : T

type ReplaceWideNumberTest = Expects<
  IsEqual<ReplaceWideNumber<number, 0>, 0>,
  IsEqual<ReplaceWideNumber<`${number}`, 0>, '0'>,
  IsEqual<ReplaceWideNumber<123, 0>, 123>,
  IsEqual<ReplaceWideNumber<'123', 0>, '123'>,
  IsEqual<ReplaceWideNumber<`prefix 123 ${number}`, 0>, 'prefix 123 0'>,
  IsEqual<ReplaceWideNumber<`${number} 123 suffix`, 0>, '0 123 suffix'>,
  IsEqual<ReplaceWideNumber<`prefix 123 ${number} 123 suffix`, 0>, 'prefix 123 0 123 suffix'>
>
