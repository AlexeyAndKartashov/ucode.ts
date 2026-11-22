/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { TPrimitive } from './base'
import type { IsNever } from './is'
import type { Pretty } from './object'
import type { Expects, IsEqual } from './tests'

declare const __brand: unique symbol
export type Brand<Base /*  extends TPrimitive | object | void */, BrandName extends string> = Base & { readonly [__brand]: BrandName }

// prettier-ignore
export type ExtractBrand<T, Base = TPrimitive> =
  T extends any
    ? Omit<T, keyof Base> extends infer Rest
      ? {} extends Rest
        ? unknown
        : Rest
      : never
    : never

export type ExtractBrandBase<T, Brand = TPrimitive> = T extends infer U & Brand ? U : T

type TestBaseNum = number
type TestSomeNum = TestBaseNum & 123
type __Brand1 = { __brand: 'brand1' }
type __Brand2 = { __brand2: 'brand2' }
type __Brand = Pretty<__Brand1 & __Brand2>

// prettier-ignore
export type SplitBrand<T, Base = TPrimitive> =
  [T] extends [Base]
    ? Base extends any
      ? T extends Base
        ? ExtractBrand<T, Base> extends infer Brand
          ? SplittedBrand<ExtractBrandBase<T, Brand>, Brand>
          : never
        : never
      : never
    : SplittedBrand<unknown, T>
// : never

// prettier-ignore
type SplittedBrand<T, B> = [
  IsNever<T> extends true ? unknown : T,
  IsNever<B> extends true ? unknown : B,
]

type SplitBrandTest = Expects<
  IsEqual<SplitBrand<TestSomeNum>, [TestSomeNum, unknown]>,
  IsEqual<SplitBrand<TestSomeNum, TestBaseNum>, [TestSomeNum, unknown]>,
  IsEqual<SplitBrand<TestSomeNum & __Brand, TestBaseNum>, [TestSomeNum, __Brand]>,
  IsEqual<SplitBrand<[123] & __Brand1, [number]>, [[123], __Brand1]>,
  IsEqual<SplitBrand<{ some: 'object' }>, [unknown, { some: 'object' }]>,
  IsEqual<SplitBrand<never>, [unknown, unknown]>,
  IsEqual<SplitBrand<never, never>, never>,
  IsEqual<SplitBrand<unknown>, [unknown, unknown]>,
  // not working with objects intersection:
  IsEqual<SplitBrand<TestSomeNum & __Brand1 & __Brand2, TestBaseNum>, [TestSomeNum & __Brand1 & __Brand2, __Brand]>
>

// prettier-ignore
export type JoinBrand<T, Base, Brand1 extends object> =
  T extends any
    ? SplitBrand<T, Base> extends [infer TBase, infer TBrand]
      ? SplitBrand<Brand1> extends [infer B1Base, infer B1Brand]
        ? TBase & B1Base & Pretty<TBrand & B1Brand>
        : never
      : never
    : never

type JoinBrandTest = Expects<
  IsEqual<JoinBrand<TestSomeNum, TestBaseNum, __Brand1>, TestSomeNum & __Brand1>,
  IsEqual<JoinBrand<TestSomeNum & __Brand1, TestBaseNum, __Brand2>, TestSomeNum & __Brand>,
  IsEqual<JoinBrand<TestBaseNum & __Brand1, TestBaseNum, TestSomeNum & __Brand2>, TestSomeNum & __Brand>,
  IsEqual<SplitBrand<JoinBrand<TestSomeNum, TestBaseNum, __Brand1>>, [TestSomeNum, __Brand1]>,
  IsEqual<SplitBrand<JoinBrand<TestSomeNum & __Brand1, TestBaseNum, __Brand2>>, [TestSomeNum, __Brand]>,
  IsEqual<SplitBrand<JoinBrand<TestBaseNum & __Brand1, TestBaseNum, TestSomeNum & __Brand2>>, [TestSomeNum, __Brand]>
>
